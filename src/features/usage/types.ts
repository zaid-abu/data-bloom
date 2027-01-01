export type UsageSource = 'demo' | 'android';

export interface UsageApp {
  id: string;
  label: string;
  bytes: number;
}

export interface UsageSnapshot {
  source: UsageSource;
  usedBytes: number;
  allowanceBytes: number;
  resetDay: number;
  apps: UsageApp[];
}

export interface UsageRepository {
  getSnapshot(): Promise<UsageSnapshot>;
}
