import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createSignedInvite, verifySignedInvite } from './invites';

const SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

describe('signed invite capabilities', () => {
  beforeEach(() => {
    process.env.INVITE_SIGNING_SECRET = SECRET;
  });
  afterEach(() => {
    delete process.env.INVITE_SIGNING_SECRET;
  });

  it('issues and verifies a signed invite', () => {
    const invite = createSignedInvite('C'.padEnd(56, 'A'), 'G'.padEnd(56, 'B'));
    const token = Buffer.from(JSON.stringify(invite)).toString('base64url');
    expect(verifySignedInvite(token)).toMatchObject({
      circleId: 'C'.padEnd(56, 'A'),
      issuer: 'G'.padEnd(56, 'B'),
    });
  });

  it('rejects a tampered payload', () => {
    const invite = createSignedInvite('C1', 'G1');
    invite.circleId = 'C2';
    const token = Buffer.from(JSON.stringify(invite)).toString('base64url');
    expect(verifySignedInvite(token)).toBeNull();
  });

  it('rejects malformed tokens and missing secret', () => {
    expect(verifySignedInvite('not-valid')).toBeNull();
    delete process.env.INVITE_SIGNING_SECRET;
    expect(() => createSignedInvite('C1', 'G1')).toThrow(/not configured/);
  });
});
