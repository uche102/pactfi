import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PactFiClient, getConfig } from '@pactfi/sdk';
import type { CircleEventType } from '@pactfi/types';

export interface IndexerDeps {
  client: PactFiClient;
  supabase: SupabaseClient;
  factoryId: string;
  intervalMs: number;
}

export interface IndexerStats {
  lastLedger: number;
  eventsIndexed: number;
}

const KNOWN_EVENTS = new Set<CircleEventType>([
  'circle_created',
  'joined',
  'started',
  'contribution',
  'payout',
  'defaulted',
  'cancelled',
  'refund',
]);

async function readCheckpoint(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase
    .from('indexer_state')
    .select('last_ledger')
    .eq('id', 'soroban-testnet')
    .maybeSingle();
  if (error) throw error;
  return Number(data?.last_ledger ?? 0);
}

async function writeCheckpoint(supabase: SupabaseClient, ledger: number): Promise<void> {
  const { error } = await supabase.from('indexer_state').upsert({
    id: 'soroban-testnet',
    last_ledger: ledger,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

/** One idempotent indexing pass. Exported for tests and manual runs. */
export async function indexOnce(deps: IndexerDeps): Promise<IndexerStats> {
  const { client, supabase, factoryId } = deps;
  const latest = await client.getLatestLedger();
  const checkpoint = await readCheckpoint(supabase);
  const startLedger = checkpoint > 0 ? checkpoint + 1 : Math.max(1, latest - 1000);

  if (startLedger > latest) return { lastLedger: checkpoint, eventsIndexed: 0 };

  // Read factory events to discover circle contract IDs, then circle events.
  const factoryEvents = await client.getEvents({
    contractIds: [factoryId],
    startLedger,
    endLedger: latest,
    limit: 200,
  });
  const circleIds = new Set<string>();
  for (const event of factoryEvents) {
    if (event.type === 'circle_created') circleIds.add(event.circleId);
  }
  const { data: knownCircles } = await supabase.from('circles').select('circle_id');
  for (const row of knownCircles ?? []) circleIds.add(row.circle_id);

  const allEvents = [
    ...factoryEvents,
    ...(circleIds.size > 0
      ? await client.getEvents({
          contractIds: Array.from(circleIds),
          startLedger,
          endLedger: latest,
          limit: 500,
        })
      : []),
  ];

  const rows = allEvents
    .filter((event) => KNOWN_EVENTS.has(event.type))
    .map((event, index) => ({
      tx_hash: event.txHash,
      event_index: event.eventIndex ?? index,
      ledger: event.ledger,
      circle_id: event.circleId,
      event_type: event.type,
      wallet_address: event.member ?? null,
      cycle: event.cycle ?? null,
      amount: event.amount !== undefined ? event.amount.toString() : null,
      occurred_at: new Date(event.timestamp * 1000).toISOString(),
    }));

  if (rows.length > 0) {
    const { error } = await supabase.from('circle_events').upsert(rows, {
      onConflict: 'tx_hash,event_index',
      ignoreDuplicates: true,
    });
    if (error) throw error;
  }

  await writeCheckpoint(supabase, latest);
  return { lastLedger: latest, eventsIndexed: rows.length };
}

export function createIndexer(deps: IndexerDeps) {
  let running = true;
  return {
    async run() {
      while (running) {
        try {
          const stats = await indexOnce(deps);
          console.log(`[indexer] ledger=${stats.lastLedger} events=${stats.eventsIndexed}`);
        } catch (err) {
          console.error('[indexer] pass failed:', err);
        }
        await new Promise((resolve) => setTimeout(resolve, deps.intervalMs));
      }
    },
    stop() {
      running = false;
    },
  };
}

// Only auto-start when executed directly, never when imported in tests.
const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url.endsWith((process.argv[1] ?? '').replace(/^.*\//, ''));
if (isMain) {
  const config = getConfig();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config.factoryContractId || !url || !key) {
    console.error(
      '[indexer] Set NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT, NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before starting.',
    );
    process.exit(1);
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  createIndexer({
    client: new PactFiClient(config),
    supabase,
    factoryId: config.factoryContractId,
    intervalMs: Number(process.env.INDEXER_POLL_INTERVAL_MS ?? 15000),
  }).run();
}
