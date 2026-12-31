import { NextRequest, NextResponse } from 'next/server';
import { PactFiClient, getConfig } from '@pactfi/sdk';
import { createSignedInvite, verifySignedInvite } from '@/lib/invites';

/**
 * Issues an unlisted, HMAC-signed invitation capability for a circle.
 * Authorization is checked against the on-chain circle organizer — Supabase is
 * not the source of truth for membership or organizer identity.
 */
export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== 'object' ||
      body === null ||
      !('circleId' in body) ||
      !('issuer' in body) ||
      typeof body.circleId !== 'string' ||
      typeof body.issuer !== 'string'
    ) {
      return NextResponse.json({ error: 'circleId and issuer are required' }, { status: 400 });
    }

    const config = getConfig();
    const client = new PactFiClient(config);
    const onChain = await client.getCircleConfig(body.circleId, body.issuer);
    if (!onChain) {
      return NextResponse.json({ error: 'Circle not found on Stellar testnet' }, { status: 404 });
    }
    if (onChain.organizer !== body.issuer) {
      return NextResponse.json(
        { error: 'Only the on-chain circle organizer can issue invitations' },
        { status: 403 },
      );
    }

    const invite = createSignedInvite(body.circleId, body.issuer);
    const token = Buffer.from(JSON.stringify(invite)).toString('base64url');
    return NextResponse.json({ token });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not issue invite' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');
  if (!token) return NextResponse.json({ error: 'token is required' }, { status: 400 });
  const invite = verifySignedInvite(token);
  if (!invite) {
    return NextResponse.json({ error: 'Invalid or expired invitation' }, { status: 400 });
  }
  return NextResponse.json({ valid: true, circleId: invite.circleId, issuer: invite.issuer });
}
