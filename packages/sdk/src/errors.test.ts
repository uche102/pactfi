import { describe, expect, it } from 'vitest';
import { assertTestnet, getConfig } from './config';
import { decodeContractError } from './errors';
import { Networks } from '@stellar/stellar-sdk';

describe('testnet guard', () => {
  it('accepts the testnet passphrase', () => {
    expect(() => assertTestnet(Networks.TESTNET)).not.toThrow();
  });

  it('rejects mainnet and other networks', () => {
    expect(() => assertTestnet(Networks.PUBLIC)).toThrow(/testnet only/i);
  });

  it('reads config with testnet defaults', () => {
    const config = getConfig({ NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT: 'CDEMO' });
    expect(config.factoryContractId).toBe('CDEMO');
    expect(config.networkPassphrase).toBe(Networks.TESTNET);
  });
});

describe('contract error decoding', () => {
  it('maps known Soroban error codes', () => {
    const err = decodeContractError('HostError: Error(Contract, #11)');
    expect(err.code).toBe(11);
    expect(err.message).toContain('already recorded');
  });
});
