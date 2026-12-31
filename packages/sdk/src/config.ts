import { Networks } from '@stellar/stellar-sdk';

export interface PactFiConfig {
  networkPassphrase: string;
  sorobanRpcUrl: string;
  explorerUrl: string;
  factoryContractId: string | null;
  usdcContractId: string | null;
}

/**
 * PactFi is testnet-only. This guard prevents an accidental mainnet configuration
 * from ever being loaded by the web application.
 */
export function assertTestnet(networkPassphrase: string): void {
  if (networkPassphrase !== Networks.TESTNET) {
    throw new Error(
      'PactFi operates on Stellar testnet only. Refusing to initialize with another network.',
    );
  }
}

export function getConfig(env: Record<string, string | undefined> = process.env): PactFiConfig {
  const networkPassphrase = env.NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE ?? Networks.TESTNET;
  assertTestnet(networkPassphrase);

  return {
    networkPassphrase,
    sorobanRpcUrl: env.NEXT_PUBLIC_SOROBAN_RPC_URL ?? 'https://soroban-testnet.stellar.org',
    explorerUrl: env.NEXT_PUBLIC_STELLAR_EXPLORER_URL ?? 'https://stellar.expert/explorer/testnet',
    factoryContractId: env.NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT || null,
    usdcContractId: env.NEXT_PUBLIC_USDC_CONTRACT || null,
  };
}

export function explorerTxUrl(hash: string, config: PactFiConfig = getConfig()): string {
  return `${config.explorerUrl}/tx/${encodeURIComponent(hash)}`;
}

export function explorerContractUrl(id: string, config: PactFiConfig = getConfig()): string {
  return `${config.explorerUrl}/contract/${encodeURIComponent(id)}`;
}
