import { describe, expect, it, vi } from 'vitest';
import { indexOnce, type IndexerDeps } from './index';

function makeDeps(
  events: {
    txHash: string;
    type: string;
    circleId: string;
    ledger: number;
    eventIndex: number;
    timestamp: number;
  }[],
) {
  const client = {
    getLatestLedger: vi.fn().mockResolvedValue(500),
    getEvents: vi
      .fn()
      .mockImplementation(async ({ contractIds }: { contractIds: string[] }) =>
        events.filter((e) => contractIds.includes(e.circleId)),
      ),
  };
  const rows: unknown[] = [];
  let checkpoint = 100;
  const supabase = {
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data: table === 'indexer_state' ? { last_ledger: checkpoint } : null,
            error: null,
          }),
        })),
      })),
      upsert: vi.fn(async (payload: unknown) => {
        if (table === 'circle_events') rows.push(...(payload as unknown[]));
        if (table === 'indexer_state') checkpoint = 500;
        return { error: null };
      }),
    })),
  };
  return {
    deps: { client, supabase, factoryId: 'CFACTORY', intervalMs: 1000 } as unknown as IndexerDeps,
    rows,
    getCheckpoint: () => checkpoint,
  };
}

describe('indexer', () => {
  it('advances checkpoint and indexes known events', async () => {
    const { deps, rows, getCheckpoint } = makeDeps([
      {
        txHash: 'tx1',
        type: 'circle_created',
        circleId: 'CFACTORY',
        ledger: 200,
        eventIndex: 0,
        timestamp: 1700000000,
      },
      {
        txHash: 'tx2',
        type: 'contribution',
        circleId: 'CCIRCLE',
        ledger: 210,
        eventIndex: 1,
        timestamp: 1700000100,
      },
      {
        txHash: 'tx3',
        type: 'unknown_event',
        circleId: 'CCIRCLE',
        ledger: 211,
        eventIndex: 0,
        timestamp: 1700000200,
      },
    ]);
    const stats = await indexOnce(deps);
    expect(stats.lastLedger).toBe(500);
    expect(rows).toHaveLength(2);
    expect(getCheckpoint()).toBe(500);
  });

  it('does nothing when checkpoint is already current', async () => {
    const { deps, rows } = makeDeps([]);
    const stats = await indexOnce(deps);
    expect(stats.eventsIndexed).toBe(0);
    expect(rows).toHaveLength(0);
  });
});
