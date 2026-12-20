export const ABES_CLOUD_CONFIG = {
  targetUtilization: 0.7, // 70% target CPU/capacity utilization
  scaleUpDelayHours: 1, // 1-hour lag when scaling up
  hoursPerMonth: 730,
  slaBreachThreshold: 0.95, // Utilization above 95% counts as SLA breach hour

  // ABES Cloud Rate Card (INR per unit per hour) - adjust if your PDF lists exact numbers
  rates: {
    iaas: {
      baseVmPerHour: 12,
      perVcpuHour: 4,
      perGbRamHour: 1.5,
      storagePerGbMonth: 6,
      opsOverheadMonthly: 18000, // Self-managed patching/admin cost
    },
    paas: {
      perInstanceHour: 18,
      perGbRamHour: 2.5,
      storagePerGbMonth: 10,
      opsOverheadMonthly: 6000,
    },
    saas: {
      perUserMonth: 250,
      basePlatformMonthly: 8000,
      opsOverheadMonthly: 1000,
    },
  },
};