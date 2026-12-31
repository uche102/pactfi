'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Button, Card, Badge } from '@pactfi/ui';
import { formatUsdc, parseUsdcToStroops, PROTOCOL } from '@pactfi/types';
import { CalendarDays, Users, Wallet, RotateCw } from 'lucide-react';

const Chart = dynamic(
  () =>
    import('recharts').then((m) => ({
      default: ({ data }: { data: { cycle: string; payout: number; position: string }[] }) => (
        <m.ResponsiveContainer width="100%" height={210}>
          <m.BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
            <m.CartesianGrid strokeDasharray="3 3" stroke="#E4EEE7" vertical={false} />
            <m.XAxis
              dataKey="cycle"
              tick={{ fill: '#54615B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <m.YAxis tick={{ fill: '#54615B', fontSize: 11 }} axisLine={false} tickLine={false} />
            <m.Tooltip
              formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Payout to member']}
              contentStyle={{ borderRadius: 12, border: '1px solid #D8E3DC', fontSize: 12 }}
            />
            <m.Bar dataKey="payout" radius={[8, 8, 0, 0]} maxBarSize={42}>
              {data.map((entry) => (
                <m.Cell key={entry.cycle} fill={entry.position === 'You' ? '#C6F36A' : '#103E32'} />
              ))}
            </m.Bar>
          </m.BarChart>
        </m.ResponsiveContainer>
      ),
    })),
  {
    ssr: false,
    loading: () => <div className="h-[210px] animate-pulse rounded-xl bg-secondary/60" />,
  },
);

/**
 * Educational planner: visualizes the deterministic rotation formula before a
 * circle exists. It does NOT create circles, balances or transactions.
 */
export function CirclePlanner() {
  const [members, setMembers] = useState(5);
  const [amount, setAmount] = useState('25');
  const [cycleDays, setCycleDays] = useState(7);
  const [myPosition, setMyPosition] = useState(1);

  const stroops = parseUsdcToStroops(amount) ?? 0n;
  const poolDollars = Number(formatUsdc(stroops * BigInt(members)));
  const payoutCycle = Math.min(myPosition, members);

  const data = useMemo(
    () =>
      Array.from({ length: members }, (_, index) => ({
        cycle: `C${index + 1}`,
        payout: poolDollars,
        position: index + 1 === myPosition ? 'You' : 'Member',
      })),
    [members, poolDollars, myPosition],
  );

  return (
    <Card className="overflow-hidden border-brand-900/10 bg-white shadow-[0_24px_60px_-32px_rgba(16,62,50,0.22)]">
      <div className="grid lg:grid-cols-[1fr_1.2fr]">
        <div className="border-b border-line p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent">Interactive planner</Badge>
            <span className="text-[11px] text-ink-muted">Educational preview only</span>
          </div>
          <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-950">
            Design your circle
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Adjust the parameters to see how fixed rotating payouts work. No transactions are
            created here — every real circle runs on Soroban contracts.
          </p>

          <div className="mt-7 space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-brand-900">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Members
                </span>
                <span className="tabular text-sm">{members}</span>
              </div>
              <input
                type="range"
                min={PROTOCOL.minMembers}
                max={12}
                value={members}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setMembers(next);
                  setMyPosition((p) => Math.min(p, next));
                }}
                aria-label="Number of members"
                className="mt-3 w-full accent-brand-900"
              />
            </div>

            <div>
              <label
                htmlFor="planner-amount"
                className="flex items-center gap-1.5 text-xs font-semibold text-brand-900"
              >
                <Wallet className="h-3.5 w-3.5" /> Contribution per cycle (USDC)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {['10', '25', '50', '100'].map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={amount === preset ? 'primary' : 'outline'}
                    onClick={() => setAmount(preset)}
                  >
                    ${preset}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-brand-900">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" /> Cycle length
                </span>
                <span className="tabular text-sm">{cycleDays} days</span>
              </div>
              <input
                type="range"
                min={7}
                max={30}
                step={1}
                value={cycleDays}
                onChange={(e) => setCycleDays(Number(e.target.value))}
                aria-label="Cycle length in days"
                className="mt-3 w-full accent-brand-900"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-brand-900">
                <span className="inline-flex items-center gap-1.5">
                  <RotateCw className="h-3.5 w-3.5" /> Your payout position
                </span>
                <span className="tabular text-sm">#{myPosition}</span>
              </div>
              <input
                type="range"
                min={1}
                max={members}
                value={myPosition}
                onChange={(e) => setMyPosition(Number(e.target.value))}
                aria-label="Your payout position"
                className="mt-3 w-full accent-brand-900"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-canvas/70 p-6 sm:p-8">
          <div>
            <p className="eyebrow text-brand-700">Fixed rotation schedule</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-xs text-ink-muted">Every cycle</p>
                <p className="mt-1 text-xl font-extrabold tabular text-brand-950">
                  ${formatUsdc(stroops)}
                </p>
                <p className="text-[11px] text-ink-muted">per member</p>
              </div>
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-xs text-ink-muted">Payout pot</p>
                <p className="mt-1 text-xl font-extrabold tabular text-brand-950">
                  ${poolDollars.toLocaleString()}
                </p>
                <p className="text-[11px] text-ink-muted">every {cycleDays} days</p>
              </div>
              <div className="rounded-xl border border-brand-900/15 bg-brand-900 p-4 text-canvas">
                <p className="text-xs text-canvas/70">Your payout</p>
                <p className="mt-1 text-xl font-extrabold tabular text-accent">
                  Cycle #{payoutCycle}
                </p>
                <p className="text-[11px] text-canvas/70">fixed in join order</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-line bg-white p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-ink-muted">
                <span>Amount released by the contract each cycle</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-accent-dark" /> You
                  <span className="ml-2 h-2 w-2 rounded-full bg-brand-900" /> Other member
                </span>
              </div>
              <Chart data={data} />
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-ink-muted">
            In a real PactFi circle, payout executes automatically inside the Soroban contract the
            moment every member has contributed for that cycle — no organizer custody, no manual
            transfers.
          </p>
        </div>
      </div>
    </Card>
  );
}
