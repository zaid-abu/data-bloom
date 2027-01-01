import { getCivilCycleBounds, type CivilDate } from './civil-cycle.ts';
import type { UsageReadResult } from './usage-read-result.ts';

export interface LocalPlan {
  allowanceGb: string;
  resetDay: number;
}

export interface UsageWindow {
  startEpochMs: number;
  endEpochMs: number;
}

export type AvailableUsage = Extract<UsageReadResult, { kind: 'available' }>;

export function parseAllowanceGb(value: string): bigint | null {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d{1,9}(?:\.\d{1,9})?$/.test(normalized)) return null;
  const [whole, fraction = ''] = normalized.split('.');
  const bytes = BigInt(whole) * 1_000_000_000n + BigInt(fraction.padEnd(9, '0'));
  return bytes > 0n ? bytes : null;
}

export function decodeLocalPlan(value: unknown): LocalPlan | null {
  if (typeof value !== 'object' || value === null) return null;
  const plan = value as Record<string, unknown>;
  if (
    typeof plan.allowanceGb !== 'string' ||
    parseAllowanceGb(plan.allowanceGb) === null ||
    typeof plan.resetDay !== 'number' ||
    !Number.isInteger(plan.resetDay) ||
    plan.resetDay < 1 || plan.resetDay > 31
  ) return null;

  return { allowanceGb: plan.allowanceGb.trim().replace(',', '.'), resetDay: plan.resetDay };
}

function localMidnight({ year, month, day }: CivilDate): number {
  return new Date(year, month - 1, day).getTime();
}

export function getDeviceUsageWindows(now: Date, resetDay: number) {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const bounds = getCivilCycleBounds({ year, month, day }, resetDay);
  const startEpochMs = localMidnight(bounds.start);
  const endEpochMs = now.getTime();
  const days: UsageWindow[] = [];

  for (let offset = -6; offset <= 0; offset++) {
    const start = Math.max(startEpochMs, localMidnight({ year, month, day: day + offset }));
    const end = Math.min(endEpochMs, localMidnight({ year, month, day: day + offset + 1 }));
    if (start < end) days.push({ startEpochMs: start, endEpochMs: end });
  }

  return { cycle: { startEpochMs, endEpochMs }, nextResetEpochMs: localMidnight(bounds.endExclusive), days };
}

export function buildAppRows(result: AvailableUsage) {
  const rows = new Map<string, { id: string; label: string; bytes: bigint }>();
  for (const bucket of result.buckets) {
    const identity =
      bucket.attribution === 'resolved' && bucket.label && bucket.uid !== null
        ? { id: `app-${bucket.uid}`, label: bucket.label }
        : bucket.attribution === 'shared-uid' && bucket.uid !== null
          ? { id: `shared-${bucket.uid}`, label: `Shared Android UID ${bucket.uid}` }
          : { id: 'unknown', label: 'Unattributed usage' };
    const bytes = (rows.get(identity.id)?.bytes ?? 0n) + bucket.rxBytes + bucket.txBytes;
    if (bytes > 0n) rows.set(identity.id, { ...identity, bytes });
  }
  return [...rows.values()].sort((left, right) => {
    if (left.bytes !== right.bytes) return left.bytes > right.bytes ? -1 : 1;
    return left.id.localeCompare(right.id);
  });
}
