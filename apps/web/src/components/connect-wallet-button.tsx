'use client';

import { Wallet, LogOut, AlertCircle } from 'lucide-react';
import { Button, Badge } from '@pactfi/ui';
import { shortenAddress } from '@pactfi/types';
import { useWallet } from './wallet-provider';

export function ConnectWalletButton({ className }: { className?: string }) {
  const { identity, connecting, connect, disconnect, error, clearError } = useWallet();

  if (identity) {
    return (
      <div className={`flex items-center gap-2 ${className ?? ''}`}>
        <Badge variant="outline" className="hidden font-mono text-[11px] sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-dark" />
          {shortenAddress(identity.address, 6, 4)}
        </Badge>
        <Button variant="outline" size="sm" onClick={disconnect} title="Disconnect wallet">
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Disconnect</span>
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-end gap-1 ${className ?? ''}`}>
      <Button variant="primary" size="sm" onClick={connect} disabled={connecting}>
        <Wallet className="h-4 w-4" />
        {connecting ? 'Connecting…' : 'Connect wallet'}
      </Button>
      {error && (
        <div className="flex max-w-xs items-start gap-1.5 text-right text-[11px] text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span onClick={clearError}>{error}</span>
        </div>
      )}
    </div>
  );
}
