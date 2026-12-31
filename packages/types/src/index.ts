/**
 * Shared PactFi domain types and protocol constants.
 * The blockchain (Soroban) is the authoritative source of truth for all
 * financial state; these types describe how the client reads and invokes it.
 */

export const PROTOCOL = {
  name: 'PactFi',
  tagline: 'Save Together. Grow Together.',
  /** USDC on Stellar uses 7 decimal places (stroops). */
  usdcDecimals: 7,
  minMembers: 2,
  maxMembers: 50,
  /** Default grace window after a cycle starts before a missed contribution defaults the circle. */
  defaultGracePeriodSeconds: 24 * 60 * 60,
  /** Minimum cycle length in UI presets (contract only requires > 0). */
  minCycleDays: 7,
} as const;

export const STELLAR_TESTNET_PASSPHRASE = 'Test SDF Network ; September 2015';

export type CircleStatus = 'Forming' | 'Active' | 'Completed' | 'Cancelled';

export interface CircleConfig {
  /** Soroban contract address of the circle (C...) */
  id: string;
  /** Factory contract address that deployed this circle */
  factoryId: string;
  name: string;
  /** Soroban token contract address (testnet USDC) */
  tokenId: string;
  /** Stellar public key (G...) of circle organizer */
  organizer: string;
  /** Contribution per member per cycle, in stroops (integer, 7 decimals) */
  contributionAmount: bigint;
  /** Seconds between cycle starts */
  cycleDurationSeconds: number;
  /** Unix timestamp of cycle 0 start */
  startTime: number;
  /** Unix timestamp grace after cycle start */
  gracePeriodSeconds: number;
  maxMembers: number;
}

export interface CircleState {
  status: CircleStatus;
  currentCycle: number;
  cycleStart: number;
  /** Total token units currently held by the circle contract */
  pool: bigint;
  memberCount: number;
  /** Cycle that triggered a default-cancellation, if any */
  defaultedCycle: number | null;
}

export interface CircleMember {
  address: string;
  /** Fixed payout position, 0-indexed, assigned in join order */
  position: number;
  paidTotal: bigint;
  receivedTotal: bigint;
  refundClaimed: boolean;
}

export type CircleEventType =
  | 'circle_created'
  | 'joined'
  | 'started'
  | 'contribution'
  | 'payout'
  | 'defaulted'
  | 'cancelled'
  | 'refund';

export interface CircleEvent {
  /** Stellar transaction hash */
  txHash: string;
  ledger: number;
  /** Ledger-local event sequence from Soroban RPC */
  eventIndex?: number;
  type: CircleEventType;
  circleId: string;
  member?: string;
  cycle?: number;
  amount?: bigint;
  timestamp: number;
}

export interface WalletIdentity {
  address: string;
  walletId: string;
  networkPassphrase: string;
}

export interface InvitePayload {
  /** Circle contract address */
  circleId: string;
  /** Issuer Stellar public key */
  issuer: string;
  /** Unix expiry */
  exp: number;
  /** Random 16-byte nonce, hex encoded */
  nonce: string;
}

/** On-chain error codes mirrored from contracts/shared/src/lib.rs. */
export const CONTRACT_ERRORS = {
  1: 'Already initialized',
  2: 'Unauthorized caller',
  3: 'Circle is not accepting new members',
  4: 'Already a member of this circle',
  5: 'Circle is full',
  6: 'Invalid contribution amount',
  7: 'Invalid schedule configuration',
  8: 'Invalid member limit',
  9: 'Circle is not active',
  10: 'Invalid cycle number',
  11: 'Contribution already recorded for this cycle',
  12: 'Contribution deadline has passed',
  13: 'No default is available to trigger',
  14: 'Circle is not cancelled',
  15: 'Refund already claimed',
  16: 'Insufficient contract pool for refund',
  17: 'Circle has not started yet',
  18: 'Circle was cancelled or completed',
  19: 'WASM hash not configured',
} as const;

export function formatUsdc(stroops: bigint, maximumFractionDigits = 2): string {
  const negative = stroops < 0n;
  const abs = negative ? -stroops : stroops;
  const scale = 10n ** BigInt(PROTOCOL.usdcDecimals);
  const whole = abs / scale;
  const fraction = abs % scale;
  const fractionStr = fraction
    .toString()
    .padStart(PROTOCOL.usdcDecimals, '0')
    .slice(0, maximumFractionDigits)
    .replace(/0+$/, '');
  return `${negative ? '-' : ''}${whole.toLocaleString('en-US')}${fractionStr ? `.${fractionStr}` : ''}`;
}

export function parseUsdcToStroops(amount: string): bigint | null {
  const trimmed = amount.trim();
  if (!/^\d+(\.\d{1,7})?$/.test(trimmed)) return null;
  const [whole, fraction = ''] = trimmed.split('.');
  const stroops =
    BigInt(whole ?? '0') * 10n ** BigInt(PROTOCOL.usdcDecimals) +
    BigInt(fraction.padEnd(PROTOCOL.usdcDecimals, '0'));
  return stroops > 0n ? stroops : null;
}

export function shortenAddress(address: string, start = 4, end = 4): string {
  if (address.length <= start + end + 1) return address;
  return `${address.slice(0, start)}…${address.slice(-end)}`;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): string {
  const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeInvite(payload: InvitePayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function decodeInvite(token: string): InvitePayload | null {
  try {
    const value: unknown = JSON.parse(fromBase64Url(token));
    if (
      typeof value === 'object' &&
      value !== null &&
      'circleId' in value &&
      'issuer' in value &&
      'exp' in value &&
      'nonce' in value
    ) {
      return value as InvitePayload;
    }
    return null;
  } catch {
    return null;
  }
}
