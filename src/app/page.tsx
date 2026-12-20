"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface HourlyPoint {
  hour: number;
  demand: number;
  provisioned: number;
  wastePercent: number;
  slaBreach: boolean;
}

interface EstimateResult {
  recommended: string;
  savingsVsFixed: number;
  slaBreachHours: number;
  avgWasteElastic: number;
  avgFixedWaste: number;
  models: { model: string; monthlyCost: number; wastePercent: number; slaBreachHours: number }[];
  hourly: HourlyPoint[];
}

export default function HomePage() {
  const router = useRouter();
  const [title, setTitle] = useState("Campus LMS Portal");
  const [peakUsers, setPeakUsers] = useState(500);
  const [baseLoadPercent, setBaseLoadPercent] = useState(25);
  const [storageGb, setStorageGb] = useState(100);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [error, setError] = useState("");

  async function runEstimate(save: boolean) {
    setError("");
    save ? setSaving(true) : setLoading(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          peakUsers: Number(peakUsers),
          baseLoadPercent: Number(baseLoadPercent),
          storageGb: Number(storageGb),
          save,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError("Failed to calculate estimate. Check your inputs.");
        return;
      }
      setResult(data.result);
      if (save && data.id) {
        router.push(`/scenario/${data.id}`);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
      setSaving(false);
    }
  }

  const maxCap = result ? Math.max(...result.hourly.map((h) => Math.max(h.provisioned, h.demand)), 1) : 1;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-sky-400">CloudWise</h1>
            <p className="text-slate-400 text-sm">ABES Cloud Service Model & Elasticity Cost Advisor</p>
          </div>
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/compare" className="text-slate-300 hover:text-sky-400 transition">Compare Scenarios</Link>
            <Link href="/how-we-decide" className="text-slate-300 hover:text-sky-400 transition">How We Decide</Link>
          </nav>
        </header>

        <section className="grid md:grid-cols-2 gap-6 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Workload Profile</h2>
            <label className="block text-sm">
              <span className="text-slate-400">Scenario Title</span>
              <input
                className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 focus:border-sky-500 outline-none"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-sm">
                <span className="text-slate-400">Peak Users</span>
                <input
                  type="number"
                  min={10}
                  max={500000}
                  className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
                  value={peakUsers}
                  onChange={(e) => setPeakUsers(Number(e.target.value))}
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-400">Base Load (%)</span>
                <input
                  type="number"
                  min={5}
                  max={95}
                  className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
                  value={baseLoadPercent}
                  onChange={(e) => setBaseLoadPercent(Number(e.target.value))}
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-400">Storage (GB)</span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
                  value={storageGb}
                  onChange={(e) => setStorageGb(Number(e.target.value))}
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => runEstimate(false)}
                disabled={loading || saving}
                className="rounded-lg bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50"
              >
                {loading ? "Calculating..." : "Calculate Estimate"}
              </button>
              <button
                onClick={() => runEstimate(true)}
                disabled={loading || saving}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save & Get Shareable Link"}
              </button>
            </div>
            {error && <p className="text-rose-400 text-sm">{error}</p>}
          </div>

          <div className="flex flex-col justify-center bg-slate-950 border border-slate-800 rounded-xl p-5">
            {!result ? (
              <p className="text-slate-400 text-sm text-center">
                Enter your workload parameters and click <strong>Calculate Estimate</strong> to view the recommended cloud model, monthly INR cost, and 24-hour elasticity chart.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Recommended Model</p>
                  <p className="text-2xl font-bold text-emerald-400">{result.recommended}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-900 rounded-lg p-3">
                    <p className="text-xs text-slate-400">Savings vs Fixed</p>
                    <p className="text-lg font-bold text-sky-400">₹{result.savingsVsFixed.toLocaleString("en-IN")}</p>
                  </div>
                  <div className="bg-slate-900 rounded-lg p-3">
                    <p className="text-xs text-slate-400">Elastic Waste</p>
                    <p className="text-lg font-bold text-amber-400">{result.avgWasteElastic}%</p>
                  </div>
                  <div className="bg-slate-900 rounded-lg p-3">
                    <p className="text-xs text-slate-400">SLA Breaches</p>
                    <p className="text-lg font-bold text-rose-400">{result.slaBreachHours} hrs</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {result && (
          <>
            <section className="grid md:grid-cols-3 gap-4">
              {result.models.map((m) => (
                <div
                  key={m.model}
                  className={`rounded-xl border p-5 ${
                    m.model === result.recommended
                      ? "bg-emerald-950/30 border-emerald-600"
                      : "bg-slate-900 border-slate-800"
                  }`}
                >
                  <p className="text-sm text-slate-400">{m.model}</p>
                  <p className="text-2xl font-bold mt-1">₹{m.monthlyCost.toLocaleString("en-IN")}<span className="text-xs font-normal text-slate-400">/mo</span></p>
                  <p className="text-xs text-slate-400 mt-2">Avg Waste: {m.wastePercent}% · SLA Breaches: {m.slaBreachHours}h</p>
                </div>
              ))}
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-lg font-semibold">24-Hour Elasticity Simulation (1h Scale-Up Delay)</h2>
                <div className="flex gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-sky-500 inline-block" /> Provisioned</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-400 inline-block" /> Demand</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-500 inline-block" /> SLA Breach</span>
                </div>
              </div>
              <div className="grid grid-cols-24 gap-1 items-end h-48 pt-4 border-b border-slate-800" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                {result.hourly.map((h) => (
                  <div key={h.hour} className="relative h-full flex flex-col justify-end items-center group" title={`Hr ${h.hour}: Demand ${h.demand}, Provisioned ${h.provisioned}, Waste ${h.wastePercent}%${h.slaBreach ? " (SLA BREACH)" : ""}`}>
                    <div
                      className={`w-full rounded-t-sm ${h.slaBreach ? "bg-rose-500/80" : "bg-sky-500/50"}`}
                      style={{ height: `${Math.max(4, (h.provisioned / maxCap) * 100)}%` }}
                    />
                    <div
                      className="w-2/3 bg-emerald-400 rounded-t-sm absolute bottom-0"
                      style={{ height: `${Math.max(2, (h.demand / maxCap) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}