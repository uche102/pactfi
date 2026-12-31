#![cfg(test)]

extern crate std;

use crate::{CircleStatus, SavingsCircleClient, SavingsCircleContract};
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    token, Address, Env, String,
};

const CONTRIBUTION: i128 = 10_0000000; // 10 USDC (7 decimals)
const START_TIME: u64 = 1_000;
const CYCLE_DURATION: u64 = 86_400;
const GRACE: u64 = 3_600;

struct Fixture {
    env: Env,
    token: Address,
    circle: Address,
    organizer: Address,
    members: soroban_sdk::Vec<Address>,
}

impl Fixture {
    fn client(&self) -> SavingsCircleClient<'_> {
        SavingsCircleClient::new(&self.env, &self.circle)
    }

    fn asset(&self) -> token::StellarAssetClient<'_> {
        token::StellarAssetClient::new(&self.env, &self.token)
    }
}

fn setup(max_members: u32) -> Fixture {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let token = env.register_stellar_asset_contract_v2(admin).address();
    let asset = token::StellarAssetClient::new(&env, &token);

    let organizer = Address::generate(&env);
    let members = soroban_sdk::vec![
        &env,
        Address::generate(&env),
        Address::generate(&env),
        Address::generate(&env),
    ];
    for member in members.iter() {
        asset.mint(&member, &(CONTRIBUTION * 10));
    }

    let circle = env.register(SavingsCircleContract, ());
    SavingsCircleClient::new(&env, &circle).initialize(
        &token,
        &organizer,
        &String::from_str(&env, "Test Circle"),
        &CONTRIBUTION,
        &CYCLE_DURATION,
        &START_TIME,
        &max_members,
        &GRACE,
    );
    Fixture { env, token, circle, organizer, members }
}

fn set_time(env: &Env, timestamp: u64) {
    env.ledger().with_mut(|li| li.timestamp = timestamp);
}

fn join_all(f: &Fixture) {
    for member in f.members.iter() {
        f.client().join(&member);
    }
}

fn token_balance(f: &Fixture, who: &Address) -> i128 {
    token::TokenClient::new(&f.env, &f.token).balance(who)
}

#[test]
fn full_rotation_pays_each_member_once_in_join_order() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME);
    f.client().start(&f.organizer);

    for cycle in 0..3u32 {
        let cycle_start = START_TIME + u64::from(cycle) * CYCLE_DURATION;
        set_time(&f.env, cycle_start);
        for member in f.members.iter() {
            f.client().contribute(&member, &cycle);
        }
    }

    assert_eq!(f.client().get_state().status, CircleStatus::Completed);
    assert_eq!(f.client().get_state().current_cycle, 3);
    assert_eq!(f.client().get_state().pool, 0);

    let expected_payout = CONTRIBUTION * 3;
    for member in f.members.iter() {
        let record = f.client().get_member(&member).unwrap();
        assert_eq!(record.paid_total, CONTRIBUTION * 3);
        assert_eq!(record.received_total, expected_payout);
        assert_eq!(
            token_balance(&f, &member),
            CONTRIBUTION * 10 - CONTRIBUTION * 3 + expected_payout
        );
    }
}

#[test]
fn payout_happens_immediately_when_cycle_is_fully_funded() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME);

    let first = f.members.get(0).unwrap();
    f.client().contribute(&first, &0);
    assert_eq!(f.client().get_state().pool, CONTRIBUTION);
    assert_eq!(token_balance(&f, &first), CONTRIBUTION * 9);

    let second = f.members.get(1).unwrap();
    f.client().contribute(&second, &0);
    assert_eq!(f.client().get_state().pool, CONTRIBUTION * 2);

    let third = f.members.get(2).unwrap();
    f.client().contribute(&third, &0);
    assert_eq!(f.client().get_state().pool, 0);
    assert_eq!(f.client().get_state().current_cycle, 1);
    assert_eq!(token_balance(&f, &first), CONTRIBUTION * 10 + CONTRIBUTION * 2);
}

#[test]
#[should_panic(expected = "Error(Contract, #4)")]
fn duplicate_join_is_rejected() {
    let f = setup(3);
    let first = f.members.get(0).unwrap();
    f.client().join(&first);
    f.client().join(&first);
}

#[test]
#[should_panic(expected = "Error(Contract, #3)")]
fn joining_after_start_is_rejected() {
    let f = setup(3);
    set_time(&f.env, START_TIME);
    let first = f.members.get(0).unwrap();
    f.client().join(&first);
}

#[test]
#[should_panic(expected = "Error(Contract, #5)")]
fn joining_a_full_circle_is_rejected() {
    let f = setup(2);
    // setup() mints for three prospective members; only two may join a
    // circle capped at two, so join them explicitly instead of join_all().
    f.client().join(&f.members.get(0).unwrap());
    f.client().join(&f.members.get(1).unwrap());
    let extra = Address::generate(&f.env);
    f.asset().mint(&extra, &CONTRIBUTION);
    f.client().join(&extra);
}

#[test]
#[should_panic(expected = "Error(Contract, #11)")]
fn duplicate_contribution_for_same_cycle_is_rejected() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME);
    let first = f.members.get(0).unwrap();
    f.client().contribute(&first, &0);
    f.client().contribute(&first, &0);
}

#[test]
#[should_panic(expected = "Error(Contract, #10)")]
fn contribution_for_wrong_cycle_is_rejected() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME);
    let first = f.members.get(0).unwrap();
    f.client().contribute(&first, &1);
}

#[test]
fn default_cancels_circle_and_refunds_are_net_of_payouts() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME);

    let first = f.members.get(0).unwrap();
    let second = f.members.get(1).unwrap();
    let third = f.members.get(2).unwrap();
    f.client().contribute(&first, &0);
    f.client().contribute(&second, &0);
    // Third member never pays; grace window expires.
    set_time(&f.env, START_TIME + GRACE + 1);
    f.client().trigger_default(&first, &0);
    assert_eq!(f.client().get_state().status, CircleStatus::Cancelled);
    assert_eq!(f.client().get_state().defaulted_cycle, Some(0));

    assert_eq!(f.client().refund(&first), CONTRIBUTION);
    assert_eq!(f.client().refund(&second), CONTRIBUTION);
    // Third member never contributed, so their net refund is zero.
    assert_eq!(f.client().refund(&third), 0);
    assert_eq!(f.client().get_state().pool, 0);
    assert_eq!(token_balance(&f, &first), CONTRIBUTION * 10);
    assert_eq!(token_balance(&f, &second), CONTRIBUTION * 10);
    assert_eq!(token_balance(&f, &third), CONTRIBUTION * 10);
}

#[test]
#[should_panic(expected = "Error(Contract, #15)")]
fn refund_can_only_be_claimed_once() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME);
    let first = f.members.get(0).unwrap();
    f.client().contribute(&first, &0);
    set_time(&f.env, START_TIME + GRACE + 1);
    f.client().trigger_default(&first, &0);
    assert_eq!(f.client().refund(&first), CONTRIBUTION);
    f.client().refund(&first);
}

#[test]
#[should_panic(expected = "Error(Contract, #13)")]
fn default_before_deadline_is_rejected() {
    let f = setup(3);
    join_all(&f);
    set_time(&f.env, START_TIME + GRACE);
    let first = f.members.get(0).unwrap();
    f.client().trigger_default(&first, &0);
}

#[test]
fn organizer_can_cancel_before_start_only() {
    let f = setup(3);
    join_all(&f);
    f.client().cancel(&f.organizer);
    assert_eq!(f.client().get_state().status, CircleStatus::Cancelled);
}

#[test]
#[should_panic(expected = "Error(Contract, #2)")]
fn non_organizer_cannot_cancel() {
    let f = setup(3);
    let first = f.members.get(0).unwrap();
    f.client().cancel(&first);
}

#[test]
#[should_panic(expected = "Error(Contract, #6)")]
fn zero_contribution_is_rejected() {
    let f = setup(3);
    let circle = f.env.register(SavingsCircleContract, ());
    SavingsCircleClient::new(&f.env, &circle).initialize(
        &f.token,
        &f.organizer,
        &String::from_str(&f.env, "Bad"),
        &0,
        &CYCLE_DURATION,
        &START_TIME,
        &3,
        &GRACE,
    );
}

#[test]
#[should_panic(expected = "Error(Contract, #8)")]
fn member_limit_below_minimum_is_rejected() {
    let f = setup(3);
    let circle = f.env.register(SavingsCircleContract, ());
    SavingsCircleClient::new(&f.env, &circle).initialize(
        &f.token,
        &f.organizer,
        &String::from_str(&f.env, "Bad"),
        &CONTRIBUTION,
        &CYCLE_DURATION,
        &START_TIME,
        &1,
        &GRACE,
    );
}
