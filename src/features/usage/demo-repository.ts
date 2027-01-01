import type { UsageRepository, UsageSnapshot } from './types';

export const DEMO_USAGE_SNAPSHOT = {
  source: 'demo',
  usedBytes: 5_100_000_000,
  allowanceBytes: 10_000_000_000,
  resetDay: 1,
  apps: [
    { id: 'orbit-notes', label: 'Orbit Notes', bytes: 2_250_000_000 },
    { id: 'clover-radio', label: 'Clover Radio', bytes: 1_680_000_000 },
    { id: 'maple-arcade', label: 'Maple Arcade', bytes: 1_170_000_000 },
  ],
} as const satisfies UsageSnapshot;

export const demoUsageRepository: UsageRepository = {
  async getSnapshot(): Promise<UsageSnapshot> {
    return {
      ...DEMO_USAGE_SNAPSHOT,
      apps: DEMO_USAGE_SNAPSHOT.apps.map((app) => ({ ...app })),
    };
  },
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1000)), units.length - 1);
  const value = bytes / 1000 ** unitIndex;
  const precision = value >= 100 || unitIndex === 0 ? 0 : 1;

  return `${value.toFixed(precision)} ${units[unitIndex]}`;
}
