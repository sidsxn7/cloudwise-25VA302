import { ABES_CLOUD_CONFIG } from "./config";

export interface WorkloadInput {
  title: string;
  peakUsers: number;
  baseLoadPercent: number; // e.g., 25
  storageGb: number;
  hourlyPattern?: number[]; // 24 values (0-100 scale)
}

export interface HourlyPoint {
  hour: number;
  demand: number;
  provisioned: number;
  wastePercent: number;
  slaBreach: boolean;
}

export function getDefault24hPattern(baseLoadPercent: number): number[] {
  const curve = [
    0.2, 0.18, 0.15, 0.15, 0.2, 0.3, 0.45, 0.65,
    0.85, 0.95, 1.0, 0.92, 0.8, 0.88, 0.95, 0.9,
    0.82, 0.75, 0.68, 0.6, 0.5, 0.4, 0.3, 0.25,
  ];
  const base = Math.max(5, Math.min(80, baseLoadPercent)) / 100;
  return curve.map((c) => Math.round((base + (1 - base) * c) * 100));
}

export function evaluateWorkload(input: WorkloadInput) {
  const cfg = ABES_CLOUD_CONFIG;
  const pattern =
    input.hourlyPattern && input.hourlyPattern.length === 24
      ? input.hourlyPattern
      : getDefault24hPattern(input.baseLoadPercent);

  const maxDemandUnits = Math.max(1, Math.ceil(input.peakUsers / 50));
  const fixedProvisioned = Math.ceil(maxDemandUnits / cfg.targetUtilization);

  // Simulate 24h auto-scaling with 1-hour scale-up delay
  let prevProvisioned = Math.max(
    1,
    Math.ceil(((pattern[0] / 100) * maxDemandUnits) / cfg.targetUtilization)
  );
  let totalWaste = 0;
  let slaBreachHours = 0;

  const hourly: HourlyPoint[] = pattern.map((pct, hour) => {
    const demand = Number(((pct / 100) * maxDemandUnits).toFixed(2));
    const needed = Math.max(1, Math.ceil(demand / cfg.targetUtilization));

    // Scale-up delay of 1 hour: current capacity lags if jumping up
    const provisioned =
      hour === 0
        ? prevProvisioned
        : needed > prevProvisioned
        ? prevProvisioned
        : needed;

    const nextTarget = needed;
    const util = demand / Math.max(1, provisioned);
    const slaBreach = util > cfg.slaBreachThreshold;
    if (slaBreach) slaBreachHours++;

    const wastePercent =
      provisioned > demand
        ? Math.round(((provisioned - demand) / provisioned) * 100)
        : 0;
    totalWaste += wastePercent;

    prevProvisioned = nextTarget;
    return { hour, demand, provisioned, wastePercent, slaBreach };
  });

  const avgWasteElastic = Math.round(totalWaste / 24);
  const avgFixedWaste = Math.round(
    (hourly.reduce((s, h) => s + (fixedProvisioned - h.demand) / fixedProvisioned, 0) /
      24) *
      100
  );

  // Monthly Costs (INR)
  const r = cfg.rates;
  const iaasMonthly = Math.round(
    fixedProvisioned * (r.iaas.baseVmPerHour + r.iaas.perVcpuHour * 2) * cfg.hoursPerMonth +
      input.storageGb * r.iaas.storagePerGbMonth +
      r.iaas.opsOverheadMonthly
  );
  const elasticUnitsAvg =
    hourly.reduce((s, h) => s + h.provisioned, 0) / 24;
  const paasMonthly = Math.round(
    elasticUnitsAvg * r.paas.perInstanceHour * cfg.hoursPerMonth +
      input.storageGb * r.paas.storagePerGbMonth +
      r.paas.opsOverheadMonthly
  );
  const saasMonthly = Math.round(
    input.peakUsers * r.saas.perUserMonth +
      r.saas.basePlatformMonthly +
      r.saas.opsOverheadMonthly
  );

  const models = [
    { model: "IaaS (Fixed)", monthlyCost: iaasMonthly, wastePercent: avgFixedWaste, slaBreachHours: 0 },
    { model: "PaaS (Elastic)", monthlyCost: paasMonthly, wastePercent: avgWasteElastic, slaBreachHours },
    { model: "SaaS", monthlyCost: saasMonthly, wastePercent: 0, slaBreachHours: 0 },
  ];

  const recommended = [...models].sort((a, b) => a.monthlyCost - b.monthlyCost)[0];
  const savingsVsFixed = Math.max(0, iaasMonthly - recommended.monthlyCost);

  return {
    recommended: recommended.model,
    savingsVsFixed,
    slaBreachHours,
    avgWasteElastic,
    avgFixedWaste,
    models,
    hourly,
  };
}