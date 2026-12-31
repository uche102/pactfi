import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { InvitePayload } from '@pactfi/types';

export interface SignedInvite extends InvitePayload {
  /** HMAC-SHA256 over the canonical payload, base64url */
  sig: string;
}

function secret(): string | null {
  return process.env.INVITE_SIGNING_SECRET || null;
}

function canonical(payload: InvitePayload): string {
  return [payload.circleId, payload.issuer, payload.exp, payload.nonce].join('|');
}

export function createSignedInvite(
  circleId: string,
  issuer: string,
  ttlSeconds = 7 * 24 * 3600,
): SignedInvite {
  const key = secret();
  if (!key) throw new Error('INVITE_SIGNING_SECRET is not configured');
  const payload: InvitePayload = {
    circleId,
    issuer,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    nonce: randomBytes(12).toString('hex'),
  };
  const sig = createHmac('sha256', key).update(canonical(payload)).digest('base64url');
  return { ...payload, sig };
}

export function verifySignedInvite(token: string): SignedInvite | null {
  const key = secret();
  if (!key) return null;
  try {
    const json = Buffer.from(token, 'base64url').toString('utf8');
    const parsed: unknown = JSON.parse(json);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('circleId' in parsed) ||
      !('issuer' in parsed) ||
      !('exp' in parsed) ||
      !('nonce' in parsed) ||
      !('sig' in parsed)
    ) {
      return null;
    }
    const invite = parsed as SignedInvite;
    if (
      typeof invite.circleId !== 'string' ||
      typeof invite.issuer !== 'string' ||
      typeof invite.exp !== 'number' ||
      typeof invite.nonce !== 'string' ||
      typeof invite.sig !== 'string'
    ) {
      return null;
    }
    if (invite.exp < Math.floor(Date.now() / 1000)) return null;
    const expected = createHmac('sha256', key).update(canonical(invite)).digest();
    const actual = Buffer.from(invite.sig, 'base64url');
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
    return invite;
  } catch {
    return null;
  }
}
