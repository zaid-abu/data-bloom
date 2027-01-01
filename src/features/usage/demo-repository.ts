import type { UsageRepository, UsageSnapshot } from './types';
export { formatBytes } from './format-bytes.ts';

export const DEMO_USAGE_SNAPSHOT = {
  source: 'demo',
  usedBytes: 5_100_000_000n,
  allowanceBytes: 10_000_000_000n,
  resetDay: 1,
  sampleAsOfDate: { year: 2026, month: 1, day: 7 },
  periodLabel: 'Jan 1 - Jan 7, 2026',
  apps: [
    { id: 'orbit-notes', label: 'Orbit Notes', bytes: 2_250_000_000n },
    { id: 'clover-radio', label: 'Clover Radio', bytes: 1_680_000_000n },
    { id: 'maple-arcade', label: 'Maple Arcade', bytes: 1_170_000_000n },
  ],
  dailyUsage: [
    { id: '2026-01-01', label: 'Jan 1', bytes: 450_000_000n },
    { id: '2026-01-02', label: 'Jan 2', bytes: 700_000_000n },
    { id: '2026-01-03', label: 'Jan 3', bytes: 600_000_000n },
    { id: '2026-01-04', label: 'Jan 4', bytes: 850_000_000n },
    { id: '2026-01-05', label: 'Jan 5', bytes: 950_000_000n },
    { id: '2026-01-06', label: 'Jan 6', bytes: 800_000_000n },
    { id: '2026-01-07', label: 'Jan 7', bytes: 750_000_000n },
  ],
} as const satisfies UsageSnapshot;

export const demoUsageRepository: UsageRepository = {
  async getSnapshot(): Promise<UsageSnapshot> {
    return {
      ...DEMO_USAGE_SNAPSHOT,
      sampleAsOfDate: { ...DEMO_USAGE_SNAPSHOT.sampleAsOfDate },
      apps: DEMO_USAGE_SNAPSHOT.apps.map((app) => ({ ...app })),
      dailyUsage: DEMO_USAGE_SNAPSHOT.dailyUsage.map((day) => ({ ...day })),
    };
  },
};
