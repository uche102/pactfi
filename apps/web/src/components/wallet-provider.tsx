'use client';

import * as React from 'react';
import { Networks } from '@stellar/stellar-sdk';
import { PactFiClient, getConfig } from '@pactfi/sdk';
import type { WalletIdentity } from '@pactfi/types';

interface WalletContextValue {
  identity: WalletIdentity | null;
  connecting: boolean;
  error: string | null;
  client: PactFiClient;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signTransaction: (xdr: string) => Promise<string>;
  clearError: () => void;
}

const WalletContext = React.createContext<WalletContextValue | null>(null);

/** Loads the wallet kit lazily so server rendering never touches browser APIs. */
async function loadKit() {
  const [kit, varial, xbull, lobstr] = await Promise.all([
    import('@creit.tech/stellar-wallets-kit'),
    import('@creit.tech/stellar-wallets-kit/modules/varial'),
    import('@creit.tech/stellar-wallets-kit/modules/xbull'),
    import('@creit.tech/stellar-wallets-kit/modules/lobstr'),
  ]);
  kit.StellarWalletsKit.init({
    modules: [new varial.VarialModule(), new xbull.xBullModule(), new lobstr.LobstrModule()],
    network: kit.Networks.TESTNET,
    authModal: { hideUnsupportedWallets: false },
  });
  return kit;
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [identity, setIdentity] = React.useState<WalletIdentity | null>(null);
  const [connecting, setConnecting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const client = React.useMemo(() => new PactFiClient(getConfig()), []);

  const connect = React.useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const kit = await loadKit();
      const { address } = await kit.StellarWalletsKit.authModal();
      const network = await kit.StellarWalletsKit.getNetwork();
      if (network.networkPassphrase !== Networks.TESTNET) {
        await kit.StellarWalletsKit.disconnect();
        throw new Error(
          'PactFi is testnet only. Please switch your wallet to Stellar Testnet and reconnect.',
        );
      }
      setIdentity({
        address,
        walletId: 'stellar-wallet',
        networkPassphrase: Networks.TESTNET,
      });
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('user')) {
        // Wallet modal dismissed: not an error worth surfacing.
      } else {
        setError(err instanceof Error ? err.message : 'Could not connect wallet');
      }
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = React.useCallback(async () => {
    try {
      const kit = await loadKit();
      await kit.StellarWalletsKit.disconnect();
    } catch {
      // Ignore cleanup errors; local state is authoritative.
    }
    setIdentity(null);
  }, []);

  const signTransaction = React.useCallback(
    async (xdr: string) => {
      if (!identity) throw new Error('Connect a wallet before signing a transaction');
      const kit = await loadKit();
      const { signedTxXdr } = await kit.StellarWalletsKit.signTransaction(xdr, {
        networkPassphrase: Networks.TESTNET,
        address: identity.address,
      });
      return signedTxXdr;
    },
    [identity],
  );

  const value = React.useMemo<WalletContextValue>(
    () => ({
      identity,
      connecting,
      error,
      client,
      connect,
      disconnect,
      signTransaction,
      clearError: () => setError(null),
    }),
    [identity, connecting, error, client, connect, disconnect, signTransaction],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = React.useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}
