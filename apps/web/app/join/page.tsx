'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Info, Ticket, XCircle } from 'lucide-react';
import { Badge, Button, Card, Input } from '@pactfi/ui';
import { shortenAddress } from '@pactfi/types';
import { prepareJoinCircle } from '@pactfi/sdk';
import { useWallet } from '@/components/wallet-provider';
import { AppNav } from '@/components/app-nav';
import { TxFeedback, type TxFeedbackState } from '@/components/tx-feedback';

function JoinContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get('invite') ?? '';
  const { identity, connect, client, signTransaction } = useWallet();

  const [token, setToken] = useState(initialToken);
  const [validation, setValidation] = useState<{
    valid: boolean;
    circleId?: string;
    issuer?: string;
    error?: string;
  } | null>(null);
  const [validating, setValidating] = useState(false);
  const [tx, setTx] = useState<TxFeedbackState>({ phase: 'idle' });

  async function validate(value: string) {
    if (!value.trim()) {
      setValidation(null);
      return;
    }
    setValidating(true);
    try {
      const res = await fetch(`/api/invites?token=${encodeURIComponent(value.trim())}`);
      const data: { valid?: boolean; circleId?: string; issuer?: string; error?: string } =
        await res.json();
      setValidation(
        res.ok && data.valid
          ? { valid: true, circleId: data.circleId, issuer: data.issuer }
          : { valid: false, error: data.error ?? 'Invalid invitation' },
      );
    } catch {
      setValidation({ valid: false, error: 'Could not verify invitation' });
    } finally {
      setValidating(false);
    }
  }

  useEffect(() => {
    if (initialToken) void validate(initialToken);
  }, [initialToken]);

  async function handleJoin() {
    if (!identity || !validation?.valid || !validation.circleId) return;
    try {
      setTx({ phase: 'preparing' });
      const prepared = await prepareJoinCircle(client, validation.circleId, identity.address);
      setTx({ phase: 'awaiting-signature' });
      const signed = await signTransaction(prepared.xdr);
      setTx({ phase: 'submitting' });
      const result = await client.submitSignedTransaction(signed);
      if (result.status === 'SUCCESS') setTx({ phase: 'success', hash: result.hash });
      else setTx({ phase: 'error', message: result.error ?? 'Join transaction failed' });
    } catch (err) {
      setTx({
        phase: 'error',
        message: err instanceof Error ? err.message : 'Join transaction failed',
      });
    }
  }

  return (
    <div className="container-wide max-w-2xl py-10 sm:py-16">
      <div className="text-center">
        <Badge variant="accent">
          <Ticket className="h-3.5 w-3.5" /> Private invitation
        </Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
          Join a savings circle
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Paste the unlisted invite link or token from the circle organizer. Joining is a real
          Soroban transaction signed by your wallet.
        </p>
      </div>

      <Card className="mt-8 p-6 sm:p-8">
        <label
          htmlFor="invite-token"
          className="text-xs font-semibold uppercase tracking-wider text-brand-900"
        >
          Invitation token or link
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <Input
            id="invite-token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste invite link or token"
            className="font-mono text-xs"
          />
          <Button variant="primary" onClick={() => void validate(token)} disabled={validating}>
            {validating ? 'Checking…' : 'Verify'}
          </Button>
        </div>

        {validation && (
          <div className="mt-5">
            {validation.valid ? (
              <div className="rounded-xl border border-brand-900/20 bg-accent/20 p-4 text-sm text-brand-950">
                <p className="inline-flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-brand-700" /> Invitation verified
                </p>
                <p className="mt-2 font-mono text-xs">
                  Circle: {validation.circleId && shortenAddress(validation.circleId, 8, 6)}
                </p>
                <p className="mt-1 font-mono text-xs text-ink-muted">
                  Issuer: {validation.issuer && shortenAddress(validation.issuer, 8, 6)}
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{validation.error}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-secondary/60 p-4 text-xs leading-relaxed text-ink-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
          <p>
            Invitation links are unlisted capabilities that gate this join flow. Stellar is a public
            ledger, so circle membership and transfers are visible to anyone — never treat on-chain
            circles as privately confidential.
          </p>
        </div>

        <div className="mt-6">
          {!identity ? (
            <Button variant="accent" size="lg" onClick={() => void connect()}>
              Connect wallet to join
            </Button>
          ) : (
            <Button
              variant="accent"
              size="lg"
              disabled={
                !validation?.valid ||
                ['preparing', 'awaiting-signature', 'submitting'].includes(tx.phase)
              }
              onClick={() => void handleJoin()}
            >
              Join circle <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        <TxFeedback state={tx} />

        {tx.phase === 'success' && validation?.circleId && (
          <div className="mt-4">
            <Button asChild variant="outline" size="sm">
              <Link href={`/circles/${validation.circleId}`}>View circle</Link>
            </Button>
          </div>
        )}
      </Card>

      <p className="mt-6 text-center text-xs text-ink-muted">
        Joining records your fixed payout position in join order. Contribution amounts, cycle
        deadlines and the contract pool are read live from on-chain state on the circle page.
      </p>
    </div>
  );
}

export default function JoinPage() {
  return (
    <>
      <AppNav />
      <Suspense
        fallback={
          <div className="container-wide py-20 text-center text-sm text-ink-muted">
            Loading invitation…
          </div>
        }
      >
        <JoinContent />
      </Suspense>
    </>
  );
}
