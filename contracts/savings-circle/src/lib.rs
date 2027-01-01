#![no_std]

use pactfi_shared::{PactFiError, MAX_MEMBERS, MIN_MEMBERS};
use soroban_sdk::{
    contract, contractclient, contractimpl, contracttype, panic_with_error, token, Address, Env,
    String, Symbol, Vec,
};

/// Storage keys for instance and persistent entries.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Config,
    State,
    Members,
    /// (cycle, member) -> paid flag
    CyclePaid(u32, Address),
    /// member -> contribution / payout / refund ledger
    Member(Address),
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum CircleStatus {
    Forming = 0,
    Active = 1,
    Completed = 2,
    Cancelled = 3,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Config {
    pub token: Address,
    pub organizer: Address,
    pub name: String,
    pub contribution_amount: i128,
    pub cycle_duration_secs: u64,
    pub start_time: u64,
    pub grace_period_secs: u64,
    pub max_members: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct State {
    pub status: CircleStatus,
    pub current_cycle: u32,
    pub cycle_start: u64,
    pub pool: i128,
    pub cycle_paid_count: u32,
    pub defaulted_cycle: Option<u32>,
}

#[contracttype]
#[derive(Clone, Debug, Default, Eq, PartialEq)]
pub struct MemberRecord {
    pub paid_total: i128,
    pub received_total: i128,
    pub refund_claimed: bool,
}

#[contract]
pub struct SavingsCircleContract;

#[contractclient(name = "SavingsCircleClient")]
pub trait SavingsCircleTrait {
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
    ) -> Result<(), PactFiError>;

    fn join(env: Env, member: Address) -> Result<u32, PactFiError>;
    fn start(env: Env, caller: Address) -> Result<(), PactFiError>;
    fn contribute(env: Env, member: Address, cycle: u32) -> Result<(), PactFiError>;
    fn trigger_default(env: Env, caller: Address, cycle: u32) -> Result<(), PactFiError>;
    fn refund(env: Env, member: Address) -> Result<i128, PactFiError>;
    fn cancel(env: Env, caller: Address) -> Result<(), PactFiError>;

    fn get_config(env: Env) -> Config;
    fn get_state(env: Env) -> State;
    fn get_members(env: Env) -> Vec<Address>;
    fn get_member(env: Env, member: Address) -> Option<MemberRecord>;
}

fn read_config(env: &Env) -> Config {
    env.storage()
        .instance()
        .get(&DataKey::Config)
        .unwrap_or_else(|| panic_with_error!(env, PactFiError::AlreadyInitialized))
}

fn read_state(env: &Env) -> State {
    env.storage()
        .instance()
        .get(&DataKey::State)
        .unwrap_or_else(|| panic_with_error!(env, PactFiError::AlreadyInitialized))
}

fn write_state(env: &Env, state: &State) {
    env.storage().instance().set(&DataKey::State, state);
    env.storage().instance().extend_ttl(100_000, 500_000);
}

fn read_members(env: &Env) -> Vec<Address> {
    env.storage()
        .instance()
        .get(&DataKey::Members)
        .unwrap_or_else(|| Vec::new(env))
}

fn write_members(env: &Env, members: &Vec<Address>) {
    env.storage().instance().set(&DataKey::Members, members);
    env.storage().instance().extend_ttl(100_000, 500_000);
}

fn member_key(member: &Address) -> DataKey {
    DataKey::Member(member.clone())
}

fn read_member(env: &Env, member: &Address) -> MemberRecord {
    let key = member_key(member);
    let record = env
        .storage()
        .persistent()
        .get(&key)
        .unwrap_or_else(|| MemberRecord::default());
    env.storage().persistent().extend_ttl(&key, 100_000, 500_000);
    record
}

fn write_member(env: &Env, member: &Address, record: &MemberRecord) {
    let key = member_key(member);
    env.storage().persistent().set(&key, record);
    env.storage().persistent().extend_ttl(&key, 100_000, 500_000);
}

fn activate(env: &Env, config: &Config, state: &mut State) {
    let members = read_members(env);
    if members.len() < MIN_MEMBERS {
        panic_with_error!(env, PactFiError::InvalidMemberLimit);
    }
    state.status = CircleStatus::Active;
    state.current_cycle = 0;
    state.cycle_start = config.start_time;
    state.cycle_paid_count = 0;
    write_state(env, state);
    env.events()
        .publish((Symbol::new(env, "started"),), ());
}

#[contractimpl]
impl SavingsCircleTrait for SavingsCircleContract {
    /// One-time initialization. All financial parameters are immutable afterwards.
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
    ) -> Result<(), PactFiError> {
        if env.storage().instance().has(&DataKey::Config) {
            return Err(PactFiError::AlreadyInitialized);
        }
        if contribution_amount <= 0 {
            return Err(PactFiError::InvalidAmount);
        }
        if cycle_duration_secs == 0 || grace_period_secs == 0 {
            return Err(PactFiError::InvalidSchedule);
        }
        if max_members < MIN_MEMBERS || max_members > MAX_MEMBERS {
            return Err(PactFiError::InvalidMemberLimit);
        }
        if start_time < env.ledger().timestamp() {
            return Err(PactFiError::InvalidSchedule);
        }

        let config = Config {
            token,
            organizer,
            name,
            contribution_amount,
            cycle_duration_secs,
            start_time,
            grace_period_secs,
            max_members,
        };
        let state = State {
            status: CircleStatus::Forming,
            current_cycle: 0,
            cycle_start: start_time,
            pool: 0,
            cycle_paid_count: 0,
            defaulted_cycle: None,
        };
        env.storage().instance().set(&DataKey::Config, &config);
        write_state(&env, &state);
        write_members(&env, &Vec::new(&env));
        Ok(())
    }

    /// Locks in a member's fixed payout position. Only allowed while Forming.
    fn join(env: Env, member: Address) -> Result<u32, PactFiError> {
        member.require_auth();
        let config = read_config(&env);
        let state = read_state(&env);
        if state.status != CircleStatus::Forming || env.ledger().timestamp() >= config.start_time {
            return Err(PactFiError::CircleNotForming);
        }
        let mut members = read_members(&env);
        if members.contains(&member) {
            return Err(PactFiError::AlreadyMember);
        }
        if members.len() >= config.max_members {
            return Err(PactFiError::CircleFull);
        }
        members.push_back(member.clone());
        let position = members.len() - 1;
        write_members(&env, &members);
        write_member(&env, &member, &MemberRecord::default());
        env.events()
            .publish((Symbol::new(&env, "joined"), member), position);
        Ok(position)
    }

    /// Transitions a Forming circle to Active once its start time is reached.
    fn start(env: Env, caller: Address) -> Result<(), PactFiError> {
        caller.require_auth();
        let config = read_config(&env);
        let mut state = read_state(&env);
        if state.status != CircleStatus::Forming {
            return Err(PactFiError::CircleNotForming);
        }
        if env.ledger().timestamp() < config.start_time {
            return Err(PactFiError::CircleNotStarted);
        }
        activate(&env, &config, &mut state);
        Ok(())
    }

    /// Contributes the fixed amount for the current cycle. When the final member
    /// pays, the full pot is transferred in the same invocation to members[cycle].
    fn contribute(env: Env, member: Address, cycle: u32) -> Result<(), PactFiError> {
        member.require_auth();
        let config = read_config(&env);
        let mut state = read_state(&env);
        let now = env.ledger().timestamp();

        if state.status == CircleStatus::Forming && now >= config.start_time {
            activate(&env, &config, &mut state);
        }
        if state.status != CircleStatus::Active {
            return Err(PactFiError::CircleNotActive);
        }
        if cycle != state.current_cycle {
            return Err(PactFiError::InvalidCycle);
        }
        let members = read_members(&env);
        if cycle >= members.len() {
            return Err(PactFiError::InvalidCycle);
        }
        if !members.contains(&member) {
            return Err(PactFiError::Unauthorized);
        }
        let paid_key = DataKey::CyclePaid(cycle, member.clone());
        if env.storage().persistent().has(&paid_key) {
            return Err(PactFiError::AlreadyPaid);
        }
        if now > state.cycle_start.saturating_add(config.grace_period_secs) {
            return Err(PactFiError::DeadlinePassed);
        }

        let token_client = token::TokenClient::new(&env, &config.token);
        token_client.transfer(
            &member,
            &env.current_contract_address(),
            &config.contribution_amount,
        );
        env.storage().persistent().set(&paid_key, &true);
        env.storage()
            .persistent()
            .extend_ttl(&paid_key, 100_000, 500_000);

        let mut record = read_member(&env, &member);
        record.paid_total = record
            .paid_total
            .checked_add(config.contribution_amount)
            .ok_or(PactFiError::InvalidAmount)?;
        write_member(&env, &member, &record);

        state.pool = state
            .pool
            .checked_add(config.contribution_amount)
            .ok_or(PactFiError::InvalidAmount)?;
        state.cycle_paid_count += 1;
        env.events().publish(
            (Symbol::new(&env, "contribution"), member, cycle),
            config.contribution_amount,
        );

        // Full cycle funded: deterministic payout, no keeper or admin involvement.
        if state.cycle_paid_count == members.len() {
            let recipient = members.get(cycle).ok_or(PactFiError::InvalidCycle)?;
            let payout = config
                .contribution_amount
                .checked_mul(members.len() as i128)
                .ok_or(PactFiError::InvalidAmount)?;
            token_client.transfer(&env.current_contract_address(), &recipient, &payout);
            state.pool -= payout;

            let mut recipient_record = read_member(&env, &recipient);
            recipient_record.received_total = recipient_record
                .received_total
                .checked_add(payout)
                .ok_or(PactFiError::InvalidAmount)?;
            write_member(&env, &recipient, &recipient_record);

            env.events().publish(
                (Symbol::new(&env, "payout"), recipient, cycle),
                payout,
            );

            state.current_cycle += 1;
            state.cycle_paid_count = 0;
            state.cycle_start = state.cycle_start.saturating_add(config.cycle_duration_secs);
            if state.current_cycle >= members.len() {
                state.status = CircleStatus::Completed;
                env.events().publish((Symbol::new(&env, "completed"),), ());
            }
        }
        write_state(&env, &state);
        Ok(())
    }

    /// Any member may cancel a circle whose current cycle missed its grace deadline.
    fn trigger_default(env: Env, caller: Address, cycle: u32) -> Result<(), PactFiError> {
        caller.require_auth();
        let members = read_members(&env);
        if !members.contains(&caller) {
            return Err(PactFiError::Unauthorized);
        }
        let config = read_config(&env);
        let mut state = read_state(&env);
        let now = env.ledger().timestamp();
        if state.status == CircleStatus::Forming && now >= config.start_time {
            activate(&env, &config, &mut state);
        }
        if state.status != CircleStatus::Active {
            return Err(PactFiError::CircleNotActive);
        }
        if cycle != state.current_cycle {
            return Err(PactFiError::InvalidCycle);
        }
        if now <= state.cycle_start.saturating_add(config.grace_period_secs) {
            return Err(PactFiError::NoDefault);
        }
        state.status = CircleStatus::Cancelled;
        state.defaulted_cycle = Some(cycle);
        write_state(&env, &state);
        env.events()
            .publish((Symbol::new(&env, "defaulted"), caller, cycle), ());
        Ok(())
    }

    /// Single claim of `max(paid_total - received_total, 0)` after cancellation.
    fn refund(env: Env, member: Address) -> Result<i128, PactFiError> {
        member.require_auth();
        let members = read_members(&env);
        if !members.contains(&member) {
            return Err(PactFiError::Unauthorized);
        }
        let mut state = read_state(&env);
        if state.status != CircleStatus::Cancelled {
            return Err(PactFiError::NotCancelled);
        }
        let mut record = read_member(&env, &member);
        if record.refund_claimed {
            return Err(PactFiError::RefundAlreadyClaimed);
        }
        let net = record.paid_total.saturating_sub(record.received_total).max(0);
        if net > 0 {
            if state.pool < net {
                return Err(PactFiError::InsufficientPool);
            }
            let config = read_config(&env);
            token::TokenClient::new(&env, &config.token)
                .transfer(&env.current_contract_address(), &member, &net);
            state.pool -= net;
            write_state(&env, &state);
            env.events()
                .publish((Symbol::new(&env, "refund"), member.clone()), net);
        }
        record.refund_claimed = true;
        write_member(&env, &member, &record);
        Ok(net)
    }

    /// Organizer may cancel only before the circle starts (no funds collected).
    fn cancel(env: Env, caller: Address) -> Result<(), PactFiError> {
        caller.require_auth();
        let config = read_config(&env);
        if caller != config.organizer {
            return Err(PactFiError::Unauthorized);
        }
        let mut state = read_state(&env);
        if state.status != CircleStatus::Forming {
            return Err(PactFiError::CircleNotForming);
        }
        state.status = CircleStatus::Cancelled;
        write_state(&env, &state);
        env.events().publish((Symbol::new(&env, "cancelled"), caller), ());
        Ok(())
    }

    fn get_config(env: Env) -> Config {
        read_config(&env)
    }

    fn get_state(env: Env) -> State {
        read_state(&env)
    }

    fn get_members(env: Env) -> Vec<Address> {
        read_members(&env)
    }

    fn get_member(env: Env, member: Address) -> Option<MemberRecord> {
        let key = member_key(&member);
        env.storage().persistent().get(&key)
    }
}

#[cfg(test)]
mod test;
