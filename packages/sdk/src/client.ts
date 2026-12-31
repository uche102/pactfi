import {
  Account,
  Address,
  Contract,
  Keypair,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
  BASE_FEE,
  Networks,
} from '@stellar/stellar-sdk';
import type {
  CircleConfig,
  CircleEvent,
  CircleEventType,
  CircleMember,
  CircleState,
  CircleStatus,
} from '@pactfi/types';
import { assertTestnet, getConfig, type PactFiConfig } from './config';
import { PactFiError, decodeContractError } from './errors';

export interface PreparedInvocation {
  /** Unsigned transaction XDR to hand to the connected Stellar wallet */
  xdr: string;
  /** Expected ledger footprint / auth assembled by simulation */
  simulated: boolean;
}

export interface SubmittedTransaction {
  hash: string;
  status: 'SUCCESS' | 'FAILED';
  ledger?: number;
  resultValue?: xdr.ScVal;
  error?: string;
}

export interface InvocationParams {
  source: string;
  contractId: string;
  method: string;
  args?: xdr.ScVal[];
}

const STATUS_MAP: Record<number, CircleStatus> = {
  0: 'Forming',
  1: 'Active',
  2: 'Completed',
  3: 'Cancelled',
};

export function scvAddress(address: string): xdr.ScVal {
  return nativeToScVal(Address.fromString(address), { type: 'address' });
}
export function scvString(value: string): xdr.ScVal {
  return nativeToScVal(value, { type: 'string' });
}
export function scvSymbol(value: string): xdr.ScVal {
  return nativeToScVal(value, { type: 'symbol' });
}
export function scvI128(value: bigint): xdr.ScVal {
  return nativeToScVal(value, { type: 'i128' });
}
export function scvU64(value: number | bigint): xdr.ScVal {
  return nativeToScVal(BigInt(value), { type: 'u64' });
}
export function scvU32(value: number): xdr.ScVal {
  return nativeToScVal(value, { type: 'u32' });
}

/**
 * Client for real Soroban RPC interactions on Stellar testnet.
 * Every method performs a network call; the SDK never fabricates chain state.
 */
export class PactFiClient {
  readonly config: PactFiConfig;
  readonly server: rpc.Server;

  constructor(config: PactFiConfig = getConfig()) {
    assertTestnet(config.networkPassphrase);
    this.config = config;
    this.server = new rpc.Server(config.sorobanRpcUrl);
  }

  async getLatestLedger(): Promise<number> {
    const { sequence } = await this.server.getLatestLedger();
    return sequence;
  }

  /** Simulates a contract read and decodes the ScVal return value. */
  async read<T = unknown>(
    contractId: string,
    method: string,
    args: xdr.ScVal[] = [],
    viewer?: string,
  ): Promise<T | null> {
    const source = viewer ?? Keypair.random().publicKey();
    let account: Account;
    try {
      account = await this.server.getAccount(source);
    } catch {
      return null;
    }

    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.config.networkPassphrase,
    })
      .addOperation(new Contract(contractId).call(method, ...args))
      .setTimeout(30)
      .build();

    const sim = await this.server.simulateTransaction(tx);
    if (!rpc.Api.isSimulationSuccess(sim)) {
      if ('error' in sim && sim.error) throw decodeContractError(sim.error);
      return null;
    }
    if (!sim.result) return null;
    return scValToNative(sim.result.retval) as T;
  }

  /** Builds, simulates and assembles a transaction ready for wallet signing. */
  async prepareInvocation({
    source,
    contractId,
    method,
    args = [],
  }: InvocationParams): Promise<PreparedInvocation> {
    const account = await this.server.getAccount(source);
    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(new Contract(contractId).call(method, ...args))
      .setTimeout(120)
      .build();

    const prepared = await this.server.prepareTransaction(tx);
    return { xdr: prepared.toXdr(), simulated: true };
  }

  /** Submits a wallet-signed transaction XDR and polls for the on-chain result. */
  async submitSignedTransaction(signedXdr: string): Promise<SubmittedTransaction> {
    const tx = TransactionBuilder.fromXDR(signedXdr, this.config.networkPassphrase);
    const hash = Array.from(tx.hash(), (b) => b.toString(16).padStart(2, '0')).join('');
    const response = await this.server.sendTransaction(tx);

    if (response.status === 'ERROR') {
      throw new PactFiError('Transaction rejected by Soroban RPC');
    }

    for (let attempt = 0; attempt < 40; attempt++) {
      const result = await this.server.getTransaction(hash);
      if (result.status === 'SUCCESS') {
        return {
          hash,
          status: 'SUCCESS',
          ledger: result.ledger,
          resultValue: result.returnValue,
        };
      }
      if (result.status === 'FAILED') {
        return {
          hash,
          status: 'FAILED',
          ledger: result.ledger,
          error: result.resultXdr?.toXdr('base64'),
        };
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new PactFiError(`Transaction ${hash} was submitted but did not finalize in time`, 0);
  }

  /** Reads a Soroban token balance (in stroops) for an address. */
  async getTokenBalance(tokenId: string, address: string): Promise<bigint | null> {
    const raw = await this.read<string | number | bigint>(
      tokenId,
      'balance',
      [scvAddress(address)],
      address,
    );
    if (raw === null) return null;
    return BigInt(raw);
  }

  async getFactoryCircles(factoryId: string, viewer: string): Promise<string[]> {
    const raw = await this.read<unknown[]>(factoryId, 'get_circles', [], viewer);
    return Array.isArray(raw) ? raw.map(String) : [];
  }

  async getCircleConfig(contractId: string, viewer: string): Promise<CircleConfig | null> {
    const raw = await this.read<Record<string, unknown>>(contractId, 'get_config', [], viewer);
    if (!raw) return null;
    return {
      id: contractId,
      factoryId: '',
      name: String(raw.name ?? ''),
      tokenId: String(raw.token ?? ''),
      organizer: String(raw.organizer ?? ''),
      contributionAmount: BigInt(raw.contribution_amount?.toString() ?? '0'),
      cycleDurationSeconds: Number(raw.cycle_duration_secs ?? 0),
      startTime: Number(raw.start_time ?? 0),
      gracePeriodSeconds: Number(raw.grace_period_secs ?? 0),
      maxMembers: Number(raw.max_members ?? 0),
    };
  }

  async getCircleState(contractId: string, viewer: string): Promise<CircleState | null> {
    const raw = await this.read<Record<string, unknown>>(contractId, 'get_state', [], viewer);
    if (!raw) return null;
    return {
      status: STATUS_MAP[Number(raw.status ?? 0)] ?? 'Forming',
      currentCycle: Number(raw.current_cycle ?? 0),
      cycleStart: Number(raw.cycle_start ?? 0),
      pool: BigInt(raw.pool?.toString() ?? '0'),
      memberCount: Number(raw.member_count ?? 0),
      defaultedCycle:
        raw.defaulted_cycle === undefined || raw.defaulted_cycle === null
          ? null
          : Number(raw.defaulted_cycle),
    };
  }

  async getCircleMembers(contractId: string, viewer: string): Promise<CircleMember[]> {
    const raw = await this.read<unknown[]>(contractId, 'get_members', [], viewer);
    if (!Array.isArray(raw)) return [];
    const members: CircleMember[] = [];
    for (const [index, address] of raw.entries()) {
      const record = await this.read<Record<string, unknown>>(
        contractId,
        'get_member',
        [scvAddress(String(address))],
        viewer,
      );
      members.push({
        address: String(address),
        position: index,
        paidTotal: BigInt(record?.paid_total?.toString() ?? '0'),
        receivedTotal: BigInt(record?.received_total?.toString() ?? '0'),
        refundClaimed: Boolean(record?.refund_claimed ?? false),
      });
    }
    return members;
  }

  /** Reads real contract events from Soroban RPC for indexing/detail views. */
  async getEvents(options: {
    contractIds: string[];
    startLedger: number;
    endLedger?: number;
    limit?: number;
  }): Promise<CircleEvent[]> {
    if (options.contractIds.length === 0) return [];
    const response = await this.server.getEvents({
      startLedger: options.startLedger,
      endLedger: options.endLedger,
      filters: [{ contractIds: options.contractIds, type: 'contract' }],
      limit: options.limit ?? 100,
    });
    return response.events.map((event) => {
      const topic = event.topic.map((val) => scValToNative(val));
      const data = scValToNative(event.value);
      const type = String(topic[0] ?? 'unknown') as CircleEventType;
      return {
        txHash: event.txHash,
        ledger: event.ledger,
        eventIndex: Number(event.id?.split('-').pop() ?? 0),
        type,
        circleId: event.contractId?.toString() ?? '',
        member: typeof topic[1] === 'string' ? topic[1] : undefined,
        cycle: typeof topic[2] === 'number' ? topic[2] : undefined,
        amount:
          typeof data === 'object' && data !== null && 'amount' in data
            ? BigInt(String((data as Record<string, unknown>).amount))
            : undefined,
        timestamp: Number(event.ledgerClosedAt ? Date.parse(event.ledgerClosedAt) / 1000 : 0),
      };
    });
  }
}
