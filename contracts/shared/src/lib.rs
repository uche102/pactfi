#![no_std]

use soroban_sdk::contracterror;

/// USDC on Stellar uses 7 decimal places.
pub const USDC_DECIMALS: u32 = 7;
pub const MIN_MEMBERS: u32 = 2;
pub const MAX_MEMBERS: u32 = 50;

/// Append-only error codes, mirrored in `packages/types/src/index.ts`.
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum PactFiError {
    AlreadyInitialized = 1,
    Unauthorized = 2,
    CircleNotForming = 3,
    AlreadyMember = 4,
    CircleFull = 5,
    InvalidAmount = 6,
    InvalidSchedule = 7,
    InvalidMemberLimit = 8,
    CircleNotActive = 9,
    InvalidCycle = 10,
    AlreadyPaid = 11,
    DeadlinePassed = 12,
    NoDefault = 13,
    NotCancelled = 14,
    RefundAlreadyClaimed = 15,
    InsufficientPool = 16,
    CircleNotStarted = 17,
    CircleEnded = 18,
    MissingWasmHash = 19,
}
