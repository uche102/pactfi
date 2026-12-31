import { describe, expect, it } from 'vitest';
import {
  decodeInvite,
  encodeInvite,
  formatUsdc,
  parseUsdcToStroops,
  shortenAddress,
} from './index';

describe('USDC formatting', () => {
  it('formats whole and fractional stroops', () => {
    expect(formatUsdc(25_0000000n)).toBe('25');
    expect(formatUsdc(1_5000000n)).toBe('1.5');
    expect(formatUsdc(0n)).toBe('0');
    expect(formatUsdc(-2_2500000n)).toBe('-2.25');
  });

  it('parses decimal USDC to stroops and rejects invalid input', () => {
    expect(parseUsdcToStroops('25')).toBe(25_0000000n);
    expect(parseUsdcToStroops('12.345')).toBe(12_3450000n);
    expect(parseUsdcToStroops('0')).toBeNull();
    expect(parseUsdcToStroops('-5')).toBeNull();
    expect(parseUsdcToStroops('1.12345678')).toBeNull();
    expect(parseUsdcToStroops('abc')).toBeNull();
  });
});

describe('invites', () => {
  it('round-trips a capability payload', () => {
    const payload = {
      circleId: 'CABC...',
      issuer: 'GDEF...',
      exp: 1893456000,
      nonce: 'deadbeef',
    };
    expect(decodeInvite(encodeInvite(payload))).toEqual(payload);
  });

  it('returns null for malformed tokens', () => {
    expect(decodeInvite('not-a-token')).toBeNull();
  });
});

describe('shortenAddress', () => {
  it('shortens long Stellar addresses', () => {
    expect(shortenAddress('GCV3TJZQ6X5K7X6V5QGJZ2P5H7VZ7Q6V5QGJZ2P5H7VZ7Q6V5QGJZ2P')).toContain(
      '…',
    );
  });
});
