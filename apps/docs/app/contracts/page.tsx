export default function ContractsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-950">Contract reference</h1>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-secondary/50 text-xs uppercase tracking-wider text-brand-900">
            <tr>
              <th className="p-4">Contract</th>
              <th className="p-4">Responsibility</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-ink-muted">
            <tr>
              <td className="p-4 font-mono text-xs text-brand-950">contracts/factory</td>
              <td className="p-4">Deterministic deployment and registry of circle contracts.</td>
            </tr>
            <tr>
              <td className="p-4 font-mono text-xs text-brand-950">contracts/savings-circle</td>
              <td className="p-4">
                USDC custody, membership, schedule, payouts, default and refunds.
              </td>
            </tr>
            <tr>
              <td className="p-4 font-mono text-xs text-brand-950">contracts/shared</td>
              <td className="p-4">Shared constants, status and error codes.</td>
            </tr>
            <tr>
              <td className="p-4 font-mono text-xs text-brand-950">packages/sdk</td>
              <td className="p-4">Typed Soroban RPC invocation and event decoding.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
