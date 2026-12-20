import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";

async function ScenarioDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sql = getDb();
  const rows = await sql`
    SELECT id, title, workload_json, result_json, created_at
    FROM scenarios
    WHERE id = ${id}
    LIMIT 1
  `;

  if (rows.length === 0) notFound();

  const row = rows[0];
  const workload = row.workload_json;
  const result = row.result_json;

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <p className="text-xs text-sky-400 uppercase tracking-wider">
            Saved Scenario · #{row.id}
          </p>
          <h1 className="text-2xl font-bold">{row.title}</h1>
        </div>
        <Link href="/" className="text-sm text-sky-400 hover:underline">
          ← New Estimate
        </Link>
      </header>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Recommended</p>
          <p className="text-xl font-bold text-emerald-400">{result.recommended}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">Monthly Savings vs Fixed</p>
          <p className="text-xl font-bold text-sky-400">
            ₹{Number(result.savingsVsFixed).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400">SLA Breach Hours</p>
          <p className="text-xl font-bold text-rose-400">{result.slaBreachHours} hrs</p>
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="font-semibold mb-3">Model Breakdown</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {result.models.map(
            (m: {
              model: string;
              monthlyCost: number;
              wastePercent: number;
              slaBreachHours: number;
            }) => (
              <div
                key={m.model}
                className="bg-slate-950 border border-slate-800 rounded-lg p-4"
              >
                <p className="text-sm text-slate-400">{m.model}</p>
                <p className="text-xl font-bold mt-1">
                  ₹{Number(m.monthlyCost).toLocaleString("en-IN")}/mo
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Waste: {m.wastePercent}% · SLA Breaches: {m.slaBreachHours}h
                </p>
              </div>
            )
          )}
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-sm text-slate-300">
        <p>
          <strong>Inputs:</strong> {workload.peakUsers} peak users ·{" "}
          {workload.baseLoadPercent}% base load · {workload.storageGb} GB storage
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Saved on {new Date(row.created_at).toLocaleString("en-IN")}
        </p>
      </section>
    </div>
  );
}

export default function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        <Suspense fallback={<p className="text-slate-400">Loading scenario...</p>}>
          <ScenarioDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}