export type UsageSource = 'demo' | 'android';

export interface UsageApp {
  id: string;
  label: string;
  bytes: bigint;
}

export interface UsageSnapshot {
  source: UsageSource;
  usedBytes: bigint;
  allowanceBytes: bigint;
  resetDay: number;
  apps: UsageApp[];
  periodLabel: string;
  dailyUsage: UsageDay[];
}

export interface UsageDay {
  id: string;
  label: string;
  bytes: bigint;
}

export interface UsageRepository {
  getSnapshot(): Promise<UsageSnapshot>;
}
