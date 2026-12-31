'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, RefreshCw, ShieldAlert, Users, Wallet } from 'lucide-react';
import { Badge, Button, Card, Skeleton } from '@pactfi/ui';
import { formatUsdc, shortenAddress } from '@pactfi/types';
import {
  explorerContractUrl,
  explorerTxUrl,
  getConfig,
  prepareContribute,
  prepareRefund,
  prepareTriggerDefault,
} from '@pactfi/sdk';
import { useWallet } from '@/components/wallet-provider';
import { AppNav } from '@/components/app-nav';
import { TxFeedback, type TxFeedbackState } from '@/components/tx-feedback';

export default function CircleDetailPage() {
  const params = useParams<{ id: string }>();
  const circleId = params.id;
  const { identity, connect, client, signTransaction } = useWallet();
  const config = getConfig();

  const [configData, setConfigData] =
    useState<Awaited<ReturnType<typeof client.getCircleConfig>>>(null);
  const [state, setState] = useState<Awaited<ReturnType<typeof client.getCircleState>>>(null);
  const [members, setMembers] = useState<Awaited<ReturnType<typeof client.getCircleMembers>>>([]);
  const [events, setEvents] = useState<Awaited<ReturnType<typeof client.getEvents>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tx, setTx] = useState<TxFeedbackState>({ phase: 'idle' });

  const refresh = useCallback(async () => {
    if (!identity) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [cfg, st, mem] = await Promise.all([
        client.getCircleConfig(circleId, identity.address),
        client.getCircleState(circleId, identity.address),
        client.getCircleMembers(circleId, identity.address),
      ]);
      setConfigData(cfg);
      setState(st);
      setMembers(mem);
      try {
        const latest = await client.getLatestLedger();
        const evs = await client.getEvents({
          contractIds: [circleId],
          startLedger: Math.max(1, latest - 10000),
          limit: 100,
        });
        setEvents(evs.filter((e) => e.circleId === circleId));
      } catch {
        setEvents([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read circle state');
    } finally {
      setLoading(false);
    }
  }, [client, circleId, identity]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function runInvocation(prepare: () => Promise<{ xdr: string }>) {
    if (!identity) return;
    try {
      setTx({ phase: 'preparing' });
      const prepared = await prepare();
      setTx({ phase: 'awaiting-signature' });
      const signed = await signTransaction(prepared.xdr);
      setTx({ phase: 'submitting' });
      const result = await client.submitSignedTransaction(signed);
      if (result.status !== 'SUCCESS') {
        setTx({ phase: 'error', message: result.error ?? 'Transaction failed' });
      } else {
        setTx({ phase: 'success', hash: result.hash });
        await refresh();
      }
    } catch (err) {
      setTx({ phase: 'error', message: err instanceof Error ? err.message : 'Transaction failed' });
    }
  }

  const isMember = Boolean(identity && members.some((m) => m.address === identity.address));

  return (
    <>
      <AppNav />
      <div className="container-wide py-10 sm:py-14">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-brand-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-brand-700">Savings circle</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-950">
              {configData?.name ?? shortenAddress(circleId, 8, 8)}
            </h1>
            <p className="mt-2 font-mono text-xs text-ink-muted">{circleId}</p>
          </div>
          <div className="flex items-center gap-2">
            {state && (
              <Badge variant={state.status === 'Active' ? 'accent' : 'default'}>
                {state.status}
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </div>

        {!identity ? (
          <Card className="mt-8 p-10 text-center">
            <h2 className="text-xl font-bold text-brand-950">
              Connect your wallet to read this circle
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Circle state is read from Soroban RPC using your wallet address.
            </p>
            <Button variant="primary" className="mt-6" onClick={() => void connect()}>
              Connect wallet
            </Button>
          </Card>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            {error}. Verify the contract ID exists on Stellar testnet.
          </div>
        ) : loading && !configData ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : !configData || !state ? (
          <Card className="mt-8 p-10 text-center text-sm text-ink-muted">
            No on-chain configuration found for this contract ID.
          </Card>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-5">
                <p className="eyebrow text-ink-muted">Contribution</p>
                <p className="mt-2 text-2xl font-extrabold tabular text-brand-950">
                  ${formatUsdc(configData.contributionAmount)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">per member / cycle</p>
              </Card>
              <Card className="p-5">
                <p className="eyebrow text-ink-muted">Current cycle</p>
                <p className="mt-2 text-2xl font-extrabold tabular text-brand-950">
                  {state.currentCycle + 1} / {members.length || configData.maxMembers}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {new Date(state.cycleStart * 1000).toLocaleString()}
                </p>
              </Card>
              <Card className="p-5">
                <p className="eyebrow text-ink-muted">Contract pool</p>
                <p className="mt-2 text-2xl font-extrabold tabular text-brand-950">
                  ${formatUsdc(state.pool)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">held by Soroban contract</p>
              </Card>
              <Card className="p-5">
                <p className="eyebrow text-ink-muted">Members</p>
                <p className="mt-2 text-2xl font-extrabold tabular text-brand-950">
                  {state.memberCount} / {configData.maxMembers}
                </p>
                <p className="mt-1 text-xs text-ink-muted">fixed payout order</p>
              </Card>
            </div>

            <TxFeedback state={tx} />

            <div className="mt-6 flex flex-wrap gap-3">
              {isMember && state.status === 'Active' && (
                <Button
                  variant="accent"
                  onClick={() =>
                    void runInvocation(() =>
                      prepareContribute(client, circleId, identity.address, state.currentCycle),
                    )
                  }
                >
                  <Wallet className="h-4 w-4" /> Contribute $
                  {formatUsdc(configData.contributionAmount)}
                </Button>
              )}
              {isMember && state.status === 'Cancelled' && (
                <Button
                  variant="primary"
                  onClick={() =>
                    void runInvocation(() => prepareRefund(client, circleId, identity.address))
                  }
                >
                  Claim refund
                </Button>
              )}
              {isMember && state.status === 'Active' && (
                <Button
                  variant="outline"
                  onClick={() =>
                    void runInvocation(() =>
                      prepareTriggerDefault(client, circleId, identity.address, state.currentCycle),
                    )
                  }
                >
                  <ShieldAlert className="h-4 w-4" /> Trigger default
                </Button>
              )}
              <a
                href={explorerContractUrl(circleId, config)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-5 text-sm font-semibold text-brand-900 hover:bg-secondary"
              >
                View contract <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Card className="p-6">
                <h2 className="inline-flex items-center gap-2 text-lg font-bold text-brand-950">
                  <Users className="h-4 w-4 text-brand-700" /> Members &amp; payout order
                </h2>
                {members.length === 0 ? (
                  <p className="mt-4 text-sm text-ink-muted">No members have joined yet.</p>
                ) : (
                  <ol className="mt-4 divide-y divide-line">
                    {members.map((m) => (
                      <li
                        key={m.address}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-xs font-bold text-brand-900">
                            {m.position + 1}
                          </span>
                          <span className="font-mono text-xs font-medium text-brand-950">
                            {shortenAddress(m.address, 6, 4)}
                            {identity?.address === m.address && (
                              <span className="ml-2 rounded-full bg-accent px-2 py-0.5 font-sans text-[10px] font-bold text-brand-950">
                                You
                              </span>
                            )}
                          </span>
                        </div>
                        <span className="text-[11px] text-ink-muted">
                          Received ${formatUsdc(m.receivedTotal)}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>

              <Card className="p-6">
                <h2 className="text-lg font-bold text-brand-950">On-chain activity</h2>
                {events.length === 0 ? (
                  <p className="mt-4 text-sm text-ink-muted">
                    No indexed contract events found in the recent ledger window.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-line">
                    {events.map((event) => (
                      <li
                        key={`${event.txHash}-${event.ledger}-${event.type}`}
                        className="flex items-center justify-between gap-2 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-brand-900">{event.type}</span>
                        <a
                          href={explorerTxUrl(event.txHash, config)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-ink-muted hover:text-brand-900"
                        >
                          {event.txHash.slice(0, 10)}… <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}
