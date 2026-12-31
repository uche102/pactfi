'use client';

import { AlertCircle, CheckCircle2, ExternalLink, Loader2 } from 'lucide-react';
import { explorerTxUrl } from '@pactfi/sdk';
import { Badge } from '@pactfi/ui';

export interface TxFeedbackState {
  phase: 'idle' | 'preparing' | 'awaiting-signature' | 'submitting' | 'success' | 'error';
  message?: string;
  hash?: string;
}

export function TxFeedback({ state }: { state: TxFeedbackState }) {
  if (state.phase === 'idle') return null;

  if (['preparing', 'awaiting-signature', 'submitting'].includes(state.phase)) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-line bg-secondary/60 px-4 py-3 text-sm text-brand-900">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>
          {state.phase === 'preparing' && 'Simulating transaction on Stellar testnet…'}
          {state.phase === 'awaiting-signature' && 'Approve the transaction in your wallet…'}
          {state.phase === 'submitting' && 'Waiting for Soroban ledger confirmation…'}
        </span>
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{state.message ?? 'Transaction failed. Check your wallet and try again.'}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-900/20 bg-accent/25 px-4 py-3 text-sm text-brand-950">
      <span className="inline-flex items-center gap-2 font-medium">
        <CheckCircle2 className="h-4 w-4 text-brand-700" />
        Confirmed on Stellar testnet
      </span>
      {state.hash && (
        <a
          href={explorerTxUrl(state.hash)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-brand-800 underline underline-offset-2"
        >
          {state.hash.slice(0, 10)}… <ExternalLink className="h-3 w-3" />
        </a>
      )}
      <Badge variant="outline" className="text-[10px]">
        TESTNET
      </Badge>
    </div>
  );
}

export function UndeployedNotice({ what }: { what: string }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-sm text-amber-950">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold">Testnet contracts not configured yet</p>
          <p className="mt-1 leading-relaxed">
            {what} requires the deployed PactFi contract IDs in{' '}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
              NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT
            </code>
            . PactFi never displays simulated balances or transactions — set the deployment IDs to
            enable live testnet operations. See{' '}
            <a
              href="https://github.com/uche102/pactfi/blob/main/docs/IMPLEMENTATION_PLAN.md"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline underline-offset-2"
            >
              Milestone 5
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
