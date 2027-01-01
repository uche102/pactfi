#![cfg(test)]

extern crate std;

use crate::{FactoryContractClient, FactoryContract};
use soroban_sdk::{testutils::Address as _, Address, BytesN, Env, String};

fn setup() -> (Env, Address, FactoryContractClient<'static>) {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let hash = BytesN::from_array(&env, &[7u8; 32]);
    let factory = env.register(FactoryContract, ());
    let client = FactoryContractClient::new(&env, &factory);
    client.initialize(&admin, &hash);
    (env, admin, client)
}

#[test]
fn initializes_with_admin_and_wasm_hash() {
    let (env, admin, client) = setup();
    assert_eq!(client.get_admin(), admin);
    assert_eq!(client.get_circle_wasm_hash(), BytesN::from_array(&env, &[7u8; 32]));
    assert_eq!(client.get_circle_count(), 0);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn cannot_initialize_twice() {
    let (env, admin, client) = setup();
    client.initialize(&admin, &BytesN::from_array(&env, &[9u8; 32]));
}

#[test]
#[should_panic(expected = "Error(Contract, #2)")]
fn only_admin_can_upgrade_wasm_hash() {
    let (env, _admin, client) = setup();
    let outsider = Address::generate(&env);
    client.set_circle_wasm_hash(&outsider, &BytesN::from_array(&env, &[1u8; 32]));
}

#[test]
fn admin_can_upgrade_wasm_hash() {
    let (env, admin, client) = setup();
    let next = BytesN::from_array(&env, &[3u8; 32]);
    client.set_circle_wasm_hash(&admin, &next);
    assert_eq!(client.get_circle_wasm_hash(), next);
}

#[test]
#[should_panic(expected = "Error(Contract, #6)")]
fn rejects_invalid_contribution() {
    let (env, _admin, client) = setup();
    let organizer = Address::generate(&env);
    let token = Address::generate(&env);
    client.create_circle(
        &organizer,
        &token,
        &String::from_str(&env, "Bad"),
        &0,
        &86_400,
        &1_000,
        &3,
        &3_600,
    );
}

/// Integration test: uploads the compiled circle WASM and verifies that the
/// factory deploys and initializes a real circle contract.
/// Run via `pnpm contracts:test`, which builds WASM before running cargo test.
#[test]
fn deploys_and_registers_circle_when_wasm_is_available() {
    let wasm_path = std::env::var("PACTFI_CIRCLE_WASM_PATH")
        .unwrap_or_else(|_| "target/wasm32v1-none/release/pactfi_savings_circle.wasm".into());
    let wasm = match std::fs::read(&wasm_path) {
        Ok(bytes) => bytes,
        Err(_) => {
            std::eprintln!(
                "skipping factory deploy integration test: circle WASM not found at {} (run scripts/build-contracts.sh first)",
                wasm_path
            );
            return;
        }
    };

    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let token = env.register_stellar_asset_contract_v2(admin.clone()).address();
    let hash = env.deployer().upload_contract_wasm(wasm.as_slice());
    let factory = env.register(FactoryContract, ());
    let client = FactoryContractClient::new(&env, &factory);
    client.initialize(&admin, &hash);

    let organizer = Address::generate(&env);
    let circle = client.create_circle(
        &organizer,
        &token,
        &String::from_str(&env, "Integration Circle"),
        &10_0000000,
        &86_400,
        &1_000,
        &3,
        &3_600,
    );
    assert_eq!(client.get_circle_count(), 1);
    assert_eq!(client.get_circles().get(0), Some(circle.clone()));
    let circle_client = pactfi_savings_circle::SavingsCircleClient::new(&env, &circle);
    assert_eq!(circle_client.get_config().contribution_amount, 10_0000000);
    assert_eq!(circle_client.get_state().status, pactfi_savings_circle::CircleStatus::Forming);
}
