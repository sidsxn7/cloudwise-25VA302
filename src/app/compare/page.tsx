import { Suspense } from "react";
import Link from "next/link";
import { getDb } from "@/lib/db";

async function ScenariosTable() {
  const sql = getDb();
  const rows = await sql`
    SELECT id, title, workload_json, result_json, created_at
    FROM scenarios
    ORDER BY created_at DESC
    LIMIT 12
  `;

  if (rows.length === 0) {
    return (
      <p className="text-slate-400">
        No saved scenarios yet. Save one from the home calculator.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
          <tr>
            <th className="p-3">Scenario</th>
            <th className="p-3">Peak Users</th>
            <th className="p-3">Recommended</th>
            <th className="p-3">Savings vs Fixed</th>
            <th className="p-3">SLA Breaches</th>
            <th className="p-3">Link</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-slate-800/40">
              <td className="p-3 font-medium">{r.title}</td>
              <td className="p-3">{r.workload_json.peakUsers}</td>
              <td className="p-3 text-emerald-400">{r.result_json.recommended}</td>
              <td className="p-3 text-sky-400">
                ₹{Number(r.result_json.savingsVsFixed).toLocaleString("en-IN")}
              </td>
              <td className="p-3 text-rose-400">{r.result_json.slaBreachHours} hrs</td>
              <td className="p-3">
                <Link href={`/scenario/${r.id}`} className="text-sky-400 hover:underline">
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ComparePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex justify-between items-center border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-sky-400">Compare Saved Scenarios</h1>
          <Link href="/" className="text-sm text-sky-400 hover:underline">
            ← Back to Calculator
          </Link>
        </header>

        <Suspense fallback={<p className="text-slate-400">Loading saved scenarios...</p>}>
          <ScenariosTable />
        </Suspense>
      </div>
    </main>
  );
}