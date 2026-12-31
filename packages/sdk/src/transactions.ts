import type { PactFiClient, PreparedInvocation } from './client';
import { scvAddress, scvI128, scvString, scvU32, scvU64 } from './client';

export interface CircleParameters {
  organizer: string;
  tokenId: string;
  name: string;
  /** Amount in stroops (7 decimals for USDC) */
  contributionAmount: bigint;
  cycleDurationSeconds: number;
  /** Unix timestamp for cycle 0 */
  startTime: number;
  maxMembers: number;
  gracePeriodSeconds: number;
}

/** Builds a real `create_circle` invocation against the deployed factory contract. */
export async function prepareCreateCircle(
  client: PactFiClient,
  factoryId: string,
  source: string,
  params: CircleParameters,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source,
    contractId: factoryId,
    method: 'create_circle',
    args: [
      scvAddress(params.organizer),
      scvAddress(params.tokenId),
      scvString(params.name),
      scvI128(params.contributionAmount),
      scvU64(params.cycleDurationSeconds),
      scvU64(params.startTime),
      scvU32(params.maxMembers),
      scvU64(params.gracePeriodSeconds),
    ],
  });
}

export async function prepareJoinCircle(
  client: PactFiClient,
  circleId: string,
  member: string,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source: member,
    contractId: circleId,
    method: 'join',
    args: [scvAddress(member)],
  });
}

export async function prepareStartCircle(
  client: PactFiClient,
  circleId: string,
  caller: string,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source: caller,
    contractId: circleId,
    method: 'start',
    args: [scvAddress(caller)],
  });
}

export async function prepareContribute(
  client: PactFiClient,
  circleId: string,
  member: string,
  cycle: number,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source: member,
    contractId: circleId,
    method: 'contribute',
    args: [scvAddress(member), scvU32(cycle)],
  });
}

export async function prepareTriggerDefault(
  client: PactFiClient,
  circleId: string,
  caller: string,
  cycle: number,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source: caller,
    contractId: circleId,
    method: 'trigger_default',
    args: [scvAddress(caller), scvU32(cycle)],
  });
}

export async function prepareRefund(
  client: PactFiClient,
  circleId: string,
  member: string,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source: member,
    contractId: circleId,
    method: 'refund',
    args: [scvAddress(member)],
  });
}

export async function prepareCancelCircle(
  client: PactFiClient,
  circleId: string,
  organizer: string,
): Promise<PreparedInvocation> {
  return client.prepareInvocation({
    source: organizer,
    contractId: circleId,
    method: 'cancel',
    args: [scvAddress(organizer)],
  });
}
