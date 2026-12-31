'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Copy, ExternalLink, Link2, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input, Label } from '@pactfi/ui';
import { PROTOCOL, formatUsdc, parseUsdcToStroops } from '@pactfi/types';
import { explorerTxUrl, getConfig, prepareCreateCircle } from '@pactfi/sdk';
import { useWallet } from '@/components/wallet-provider';
import { AppNav } from '@/components/app-nav';
import { TxFeedback, UndeployedNotice, type TxFeedbackState } from '@/components/tx-feedback';

function defaultStartTime(): string {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);
  return date.toISOString().slice(0, 16);
}

export default function NewCirclePage() {
  const router = useRouter();
  const { identity, connect, client, signTransaction } = useWallet();
  const config = getConfig();
  const factoryId = config.factoryContractId;
  const usdcId = config.usdcContractId;

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('25');
  const [maxMembers, setMaxMembers] = useState(5);
  const [cycleDays, setCycleDays] = useState(7);
  const [startLocal, setStartLocal] = useState(defaultStartTime);
  const [graceHours, setGraceHours] = useState(24);
  const [tx, setTx] = useState<TxFeedbackState>({ phase: 'idle' });
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const contributionAmount = parseUsdcToStroops(amount);
  const startTime = Math.floor(new Date(startLocal).getTime() / 1000);
  const valid =
    name.trim().length >= 2 &&
    name.trim().length <= 60 &&
    contributionAmount !== null &&
    maxMembers >= PROTOCOL.minMembers &&
    maxMembers <= PROTOCOL.maxMembers &&
    cycleDays >= 1 &&
    cycleDays <= 365 &&
    startTime > Math.floor(Date.now() / 1000) &&
    graceHours >= 1 &&
    graceHours <= 168;

  async function issueInvite(circleId: string, issuer: string) {
    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ circleId, issuer }),
      });
      if (!res.ok) return;
      const data: { token?: string } = await res.json();
      if (data.token) {
        setInviteLink(`${window.location.origin}/join?invite=${data.token}`);
      }
    } catch {
      // Invite issuance is optional; the circle itself is already on-chain.
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!identity || !factoryId || !usdcId || !contributionAmount || !valid) return;

    try {
      setTx({ phase: 'preparing' });
      const prepared = await prepareCreateCircle(client, factoryId, identity.address, {
        organizer: identity.address,
        tokenId: usdcId,
        name: name.trim(),
        contributionAmount,
        cycleDurationSeconds: cycleDays * 24 * 3600,
        startTime,
        maxMembers,
        gracePeriodSeconds: graceHours * 3600,
      });

      setTx({ phase: 'awaiting-signature' });
      const signed = await signTransaction(prepared.xdr);

      setTx({ phase: 'submitting' });
      const result = await client.submitSignedTransaction(signed);
      if (result.status !== 'SUCCESS') {
        setTx({ phase: 'error', message: result.error ?? 'Transaction failed on testnet' });
        return;
      }
      setTx({ phase: 'success', hash: result.hash });

      // The factory emits the new circle address in its `circle_created` event.
      const events = await client.getEvents({
        contractIds: [factoryId],
        startLedger: Math.max(1, (result.ledger ?? 1) - 2),
        endLedger: result.ledger,
        limit: 20,
      });
      const created = events.find((e) => e.txHash === result.hash && e.type === 'circle_created');
      if (created) {
        void issueInvite(created.circleId, identity.address);
      }
    } catch (err) {
      setTx({ phase: 'error', message: err instanceof Error ? err.message : 'Transaction failed' });
    }
  }

  return (
    <>
      <AppNav />
      <div className="container-wide max-w-4xl py-10 sm:py-14">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-brand-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-brand-700">New circle</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
              Create a savings circle
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Every rule below is encoded immutably in the Soroban contract at creation.
            </p>
          </div>
          <Badge variant="accent">TESTNET USDC</Badge>
        </div>

        <div className="mt-8 space-y-6">
          <UndeployedNotice what="Creating a circle" />
          {!identity && (
            <Card className="flex flex-wrap items-center justify-between gap-4 border-brand-900/15 bg-brand-900 p-6 text-canvas">
              <p className="text-sm">
                Connect a Stellar testnet wallet to sign the creation transaction.
              </p>
              <Button variant="accent" size="sm" onClick={() => void connect()}>
                Connect wallet
              </Button>
            </Card>
          )}

          <form onSubmit={handleSubmit}>
            <Card className="p-6 sm:p-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="circle-name">Circle name</Label>
                  <Input
                    id="circle-name"
                    placeholder="e.g. Lagos Market Women Circle"
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="circle-amount">Contribution per cycle (USDC)</Label>
                  <Input
                    id="circle-amount"
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-2 tabular"
                    required
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    {contributionAmount !== null
                      ? `${formatUsdc(contributionAmount)} USDC × ${maxMembers} = $${formatUsdc(contributionAmount * BigInt(maxMembers))} payout pot`
                      : 'Enter a positive amount with up to 7 decimals'}
                  </p>
                </div>

                <div>
                  <Label htmlFor="circle-members">Maximum members</Label>
                  <Input
                    id="circle-members"
                    type="number"
                    min={PROTOCOL.minMembers}
                    max={PROTOCOL.maxMembers}
                    value={maxMembers}
                    onChange={(e) => setMaxMembers(Number(e.target.value))}
                    className="mt-2 tabular"
                    required
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Between {PROTOCOL.minMembers} and {PROTOCOL.maxMembers}. Payout order follows
                    join order.
                  </p>
                </div>

                <div>
                  <Label htmlFor="circle-cycle">Cycle length (days)</Label>
                  <Input
                    id="circle-cycle"
                    type="number"
                    min={1}
                    max={365}
                    value={cycleDays}
                    onChange={(e) => setCycleDays(Number(e.target.value))}
                    className="mt-2 tabular"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="circle-grace">Contribution grace window (hours)</Label>
                  <Input
                    id="circle-grace"
                    type="number"
                    min={1}
                    max={168}
                    value={graceHours}
                    onChange={(e) => setGraceHours(Number(e.target.value))}
                    className="mt-2 tabular"
                    required
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    After this window, any member may trigger default &amp; refunds.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="circle-start">Start time (UTC)</Label>
                  <Input
                    id="circle-start"
                    type="datetime-local"
                    value={startLocal}
                    onChange={(e) => setStartLocal(e.target.value)}
                    className="mt-2 tabular"
                    required
                  />
                </div>
              </div>

              <div className="mt-7 rounded-2xl bg-secondary/60 p-5 text-xs leading-relaxed text-brand-950">
                <p className="inline-flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-4 w-4 text-brand-700" /> Rules enforced by the contract
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">
                  <li>
                    No organizer withdrawal: payouts happen automatically when a cycle is fully
                    funded.
                  </li>
                  <li>
                    Missed contribution past the grace window cancels the circle and unlocks
                    refunds.
                  </li>
                  <li>Payout order is fixed at join time and cannot be changed after creation.</li>
                  <li>
                    Invitation links are unlisted capabilities; on-chain membership is public.
                  </li>
                </ul>
              </div>

              <div className="mt-7">
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  disabled={
                    !identity ||
                    !factoryId ||
                    !usdcId ||
                    !valid ||
                    ['preparing', 'awaiting-signature', 'submitting'].includes(tx.phase)
                  }
                >
                  Create circle on Stellar testnet
                </Button>
              </div>
            </Card>
          </form>

          <TxFeedback state={tx} />

          {tx.phase === 'success' && (
            <Card className="border-brand-900/20 bg-accent/15 p-6">
              <h2 className="text-base font-bold text-brand-950">Circle created</h2>
              <p className="mt-1 text-sm text-ink-muted">
                This transaction is confirmed on Stellar testnet. Verify it in the explorer:
              </p>
              {tx.hash && (
                <a
                  href={explorerTxUrl(tx.hash, config)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-brand-800 underline underline-offset-2"
                >
                  {tx.hash.slice(0, 18)}… <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {inviteLink && (
                <div className="mt-5 rounded-xl border border-line bg-white p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-900">
                    <Link2 className="h-3.5 w-3.5" /> Private invitation link
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Input value={inviteLink} readOnly className="font-mono text-xs" />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Copy invite link"
                      onClick={() => {
                        void navigator.clipboard.writeText(inviteLink);
                        setCopied(true);
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  {copied && <p className="mt-1 text-xs text-brand-700">Copied to clipboard</p>}
                </div>
              )}
              <div className="mt-4">
                <Button
                  asChild
                  variant="primary"
                  size="sm"
                  onClick={() => router.push('/dashboard')}
                >
                  Go to dashboard
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
