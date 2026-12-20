import Link from "next/link";
import { ABES_CLOUD_CONFIG } from "@/lib/config";

export default function HowWeDecidePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex justify-between items-center border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-sky-400">How CloudWise Decides</h1>
          <Link href="/" className="text-sm text-sky-400 hover:underline">← Back to Calculator</Link>
        </header>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3 text-sm text-slate-300">
          <h2 className="text-lg font-semibold text-white">Single Config Parameters (ABES Cloud)</h2>
          <p>All pricing and elasticity rules are loaded from <code>src/lib/config.ts</code>:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Target utilization: <strong>{ABES_CLOUD_CONFIG.targetUtilization * 100}%</strong></li>
            <li>Scale-up delay: <strong>{ABES_CLOUD_CONFIG.scaleUpDelayHours} hour</strong></li>
            <li>SLA breach threshold: <strong>{ABES_CLOUD_CONFIG.slaBreachThreshold * 100}% utilization</strong></li>
            <li>Billing hours per month: <strong>{ABES_CLOUD_CONFIG.hoursPerMonth}</strong></li>
          </ul>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2 text-sm text-slate-300">
          <h2 className="text-lg font-semibold text-white">Elasticity Simulation Logic</h2>
          <p>
            CloudWise models a 24-hour traffic curve from your base load to peak users. Fixed IaaS provisions for peak capacity all day (high idle waste, zero SLA breaches). Elastic PaaS scales toward the 70% target utilization with a 1-hour lag when scaling up, highlighting exact SLA breach hours and average idle waste percentage.
          </p>
        </section>
      </div>
    </main>
  );
}