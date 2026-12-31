import { CONTRACT_ERRORS } from '@pactfi/types';

export class PactFiError extends Error {
  constructor(
    message: string,
    public readonly code?: number,
  ) {
    super(message);
    this.name = 'PactFiError';
  }
}

/** Extracts a Soroban contract error code from an RPC simulation/result message. */
export function decodeContractError(raw: string): PactFiError {
  const match = raw.match(/(?:Error\(Contract,\s*#|contract error|error code[:s ]+)([0-9]+)/i);
  const code = match?.[1] ? Number(match[1]) : undefined;
  const known =
    code !== undefined ? CONTRACT_ERRORS[code as keyof typeof CONTRACT_ERRORS] : undefined;
  return new PactFiError(known ? `${known} (contract error #${code})` : raw, code);
}
