'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CircleDollarSign,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Badge, Button, Card, Skeleton, PactFiMark } from '@pactfi/ui';
import { formatUsdc, shortenAddress } from '@pactfi/types';
import { explorerContractUrl, getConfig } from '@pactfi/sdk';
import { useWallet } from '@/components/wallet-provider';
import { AppNav } from '@/components/app-nav';
import { UndeployedNotice } from '@/components/tx-feedback';
import { ConnectWalletButton } from '@/components/connect-wallet-button';

export default function DashboardPage() {
  const { identity, client } = useWallet();
  const config = getConfig();
  const factoryId = config.factoryContractId;
  const usdcId = config.usdcContractId;

  const [balance, setBalance] = useState<bigint | null>(null);
  const [circleIds, setCircleIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!identity) return;
    setLoading(true);
    setError(null);
    try {
      const [bal, circles] = await Promise.all([
        usdcId ? client.getTokenBalance(usdcId, identity.address) : Promise.resolve(null),
        factoryId ? client.getFactoryCircles(factoryId, identity.address) : Promise.resolve([]),
      ]);
      setBalance(bal);
      setCircleIds(circles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read Stellar testnet state');
    } finally {
      setLoading(false);
    }
  }, [identity, client, usdcId, factoryId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <>
      <AppNav />
      <div className="container-wide py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-brand-700">Your dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
              Cooperative finance, on-chain.
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Live Stellar testnet state for your connected wallet. No simulated balances or
              transactions.
            </p>
          </div>
          {identity && (
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          )}
        </div>

        <div className="mt-8">
          <UndeployedNotice what="Reading live circles and USDC balances" />
        </div>

        {!identity ? (
          <Card className="mt-8 flex flex-col items-center p-10 text-center sm:p-16">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-secondary text-brand-900">
              <PactFiMark size={40} />
            </span>
            <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-brand-950">
              Connect your Stellar testnet wallet
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              PactFi reads balances and circle membership directly from Soroban RPC. Your keys never
              leave your wallet, and every financial action requires your explicit signature.
            </p>
            <div className="mt-7">
              <ConnectWalletButton />
            </div>
            <p className="mt-5 text-xs text-ink-muted">
              Need testnet USDC? Fund your Stellar testnet account via Friendbot, then swap or use
              the testnet USDC asset issued by the configured token contract.
            </p>
          </Card>
        ) : (
          <>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-ink-muted">Connected wallet</p>
                  <Wallet className="h-4 w-4 text-brand-700" />
                </div>
                <p className="mt-3 font-mono text-sm font-bold text-brand-950">
                  {shortenAddress(identity.address, 8, 6)}
                </p>
                <Badge variant="accent" className="mt-4">
                  TESTNET
                </Badge>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-ink-muted">Testnet USDC balance</p>
                  <CircleDollarSign className="h-4 w-4 text-brand-700" />
                </div>
                {loading && !balance ? (
                  <Skeleton className="mt-3 h-8 w-28" />
                ) : (
                  <p className="mt-3 text-2xl font-extrabold tabular text-brand-950">
                    {balance === null ? '—' : `$${formatUsdc(balance)}`}
                  </p>
                )}
                <p className="mt-4 text-xs text-ink-muted">
                  {usdcId
                    ? 'Read live from Soroban token contract'
                    : 'USDC contract not configured'}
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-ink-muted">Circles in factory</p>
                  <ShieldCheck className="h-4 w-4 text-brand-700" />
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular text-brand-950">
                  {loading && circleIds.length === 0 ? '…' : circleIds.length}
                </p>
                <p className="mt-4 text-xs text-ink-muted">
                  {factoryId ? 'Deployed via PactFi factory' : 'Factory contract not configured'}
                </p>
              </Card>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                Could not read on-chain state: {error}
              </div>
            )}

            <Card className="mt-8 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-brand-950">Your circles</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Membership and payout history are read from on-chain contract state and events.
                  </p>
                </div>
                <Button asChild variant="accent" size="sm">
                  <Link href="/circles/new">
                    <Plus className="h-4 w-4" /> Create circle
                  </Link>
                </Button>
              </div>

              {circleIds.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-line bg-canvas/60 p-8 text-center">
                  <p className="text-sm font-semibold text-brand-950">No circles found yet</p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
                    {factoryId
                      ? 'The factory has not emitted any circles yet. Create one, or join via a private invitation link.'
                      : 'Once the factory contract is deployed to testnet, circles created through it will appear here — with real transaction hashes.'}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Button asChild variant="primary" size="sm">
                      <Link href="/circles/new">
                        Create a circle <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href="/join">Redeem an invite</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
                  {circleIds.map((id) => (
                    <li key={id} className="flex items-center justify-between gap-4 p-4">
                      <div className="min-w-0">
                        <Link
                          href={`/circles/${id}`}
                          className="font-mono text-sm font-semibold text-brand-900 hover:underline"
                        >
                          {shortenAddress(id, 10, 8)}
                        </Link>
                        <p className="text-xs text-ink-muted">Soroban savings circle</p>
                      </div>
                      <a
                        href={explorerContractUrl(id, config)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-800 hover:underline"
                      >
                        Explorer <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </>
        )}
      </div>
    </>
  );
}
