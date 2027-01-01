#![no_std]

use pactfi_shared::{PactFiError, MAX_MEMBERS, MIN_MEMBERS};
use soroban_sdk::{
    contract, contractclient, contractimpl, contracttype, panic_with_error, Address, Bytes,
    BytesN, Env, String, Symbol, Vec,
};
use soroban_sdk::xdr::ToXdr;

/// Client for the savings-circle contract deployed by this factory.
///
/// Declared locally instead of depending on the `pactfi-savings-circle`
/// crate: the circle crate's exported guest symbols (e.g. `initialize`)
/// collide with this factory's own exports at WASM link time, which
/// corrupts the factory's `initialize` export. Only the functions the
/// factory actually calls are mirrored here.
#[contractclient(name = "SavingsCircleClient")]
pub trait SavingsCircleInterface {
    fn initialize(
        env: Env,
        token: Address,
        organizer: Address,
        name: String,
        contribution_amount: i128,
        cycle_duration_secs: u64,
        start_time: u64,
        max_members: u32,
        grace_period_secs: u64,
    );
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Admin,
    CircleWasmHash,
    Circles,
    Nonce,
}

#[contract]
pub struct FactoryContract;

fn read_admin(env: &Env) -> Address {
    env.storage()
        .instance()
        .get(&DataKey::Admin)
        .unwrap_or_else(|| panic_with_error!(env, PactFiError::AlreadyInitialized))
}

fn read_wasm_hash(env: &Env) -> BytesN<32> {
    env.storage()
        .instance()
        .get(&DataKey::CircleWasmHash)
        .unwrap_or_else(|| panic_with_error!(env, PactFiError::MissingWasmHash))
}

fn read_circles(env: &Env) -> Vec<Address> {
    env.storage()
        .instance()
        .get(&DataKey::Circles)
        .unwrap_or_else(|| Vec::new(env))
}

#[contractimpl]
impl FactoryContract {
    pub fn initialize(
        env: Env,
        admin: Address,
        circle_wasm_hash: BytesN<32>,
    ) -> Result<(), PactFiError> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(PactFiError::AlreadyInitialized);
        }
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage()
            .instance()
            .set(&DataKey::CircleWasmHash, &circle_wasm_hash);
        env.storage().instance().set(&DataKey::Circles, &Vec::<Address>::new(&env));
        env.storage().instance().set(&DataKey::Nonce, &0u32);
        env.storage().instance().extend_ttl(100_000, 500_000);
        Ok(())
    }

    /// Allows the admin to upgrade the circle WASM used for future deployments.
    pub fn set_circle_wasm_hash(
        env: Env,
        admin: Address,
        circle_wasm_hash: BytesN<32>,
    ) -> Result<(), PactFiError> {
        admin.require_auth();
        if admin != read_admin(&env) {
            return Err(PactFiError::Unauthorized);
        }
        env.storage()
            .instance()
            .set(&DataKey::CircleWasmHash, &circle_wasm_hash);
        Ok(())
    }

    /// Deterministically deploys and initializes a new savings circle.
    pub fn create_circle(
        env: Env,
        organizer: Address,
        token: Address,
        name: String,
        contribution_amount: i128,
        cycle_duration_secs: u64,
        start_time: u64,
        max_members: u32,
        grace_period_secs: u64,
    ) -> Result<Address, PactFiError> {
        organizer.require_auth();
        if contribution_amount <= 0 {
            return Err(PactFiError::InvalidAmount);
        }
        if cycle_duration_secs == 0
            || grace_period_secs == 0
            || start_time < env.ledger().timestamp()
        {
            return Err(PactFiError::InvalidSchedule);
        }
        if max_members < MIN_MEMBERS || max_members > MAX_MEMBERS {
            return Err(PactFiError::InvalidMemberLimit);
        }

        let wasm_hash = read_wasm_hash(&env);
        let nonce: u32 = env.storage().instance().get(&DataKey::Nonce).unwrap_or(0) + 1;
        env.storage().instance().set(&DataKey::Nonce, &nonce);

        // Deterministic salt derived from organizer + monotone nonce.
        let mut seed = Bytes::new(&env);
        seed.append(&organizer.clone().to_xdr(&env));
        seed.append(&Bytes::from_array(&env, &nonce.to_be_bytes()));
        let salt: BytesN<32> = env.crypto().sha256(&seed).into();

        let circle = env.deployer().with_current_contract(salt).deploy_v2(wasm_hash, ());
        SavingsCircleClient::new(&env, &circle).initialize(
            &token,
            &organizer,
            &name,
            &contribution_amount,
            &cycle_duration_secs,
            &start_time,
            &max_members,
            &grace_period_secs,
        );

        let mut circles = read_circles(&env);
        circles.push_back(circle.clone());
        env.storage().instance().set(&DataKey::Circles, &circles);
        env.storage().instance().extend_ttl(100_000, 500_000);

        env.events()
            .publish((Symbol::new(&env, "circle_created"), organizer, circle.clone()), name);
        Ok(circle)
    }

    pub fn get_circles(env: Env) -> Vec<Address> {
        read_circles(&env)
    }

    pub fn get_circle_count(env: Env) -> u32 {
        read_circles(&env).len()
    }

    pub fn get_admin(env: Env) -> Address {
        read_admin(&env)
    }

    pub fn get_circle_wasm_hash(env: Env) -> BytesN<32> {
        read_wasm_hash(&env)
    }
}
