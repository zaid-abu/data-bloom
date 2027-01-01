import { compareBytesDescending } from './byte-math.ts';
import { getCivilCycleBounds, type CivilDate } from './civil-cycle.ts';
import { parseAllowance } from './local-plan.ts';
import type { UsageReadResult } from './usage-read-result.ts';
export { decodeLocalPlan } from './local-plan.ts';
export type { LocalPlan } from './local-plan.ts';

export interface UsageWindow {
  startEpochMs: number;
  endEpochMs: number;
}

export type AvailableUsage = Extract<UsageReadResult, { kind: 'available' }>;
export type NetworkReading = Extract<UsageReadResult, { kind: 'available' | 'empty' }>;
export function parseAllowanceGb(value: string) { return parseAllowance(value, 'GB'); }

function localDate(date: Date): CivilDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

function shiftDate(date: CivilDate, days: number): CivilDate {
  // UTC is only a carrier for Gregorian date fields here.
  const civil = new Date(0);
  civil.setUTCFullYear(date.year, date.month - 1, date.day + days);
  return { year: civil.getUTCFullYear(), month: civil.getUTCMonth() + 1, day: civil.getUTCDate() };
}

function dateKey({ year, month, day }: CivilDate) {
  return year * 10_000 + month * 100 + day;
}

function startOfDay(date: CivilDate): number {
  const midnight = new Date(2000, date.month - 1, 1);
  midnight.setFullYear(date.year, date.month - 1, date.day);
  midnight.setHours(0, 0, 0, 0);
  // Date picks the earlier offset for overlaps. For gaps it advances by the gap
  // length; a gap spanning midnight may start the day before, so find the first
  // valid instant of the requested date (or the following day if it was skipped).
  let end = midnight.getTime();
  const key = dateKey(date);
  if (dateKey(localDate(new Date(end - 1))) < key) return end;
  let before = end - 48 * 60 * 60 * 1000;
  while (end - before > 1) {
    const middle = before + Math.floor((end - before) / 2);
    if (dateKey(localDate(new Date(middle))) < key) before = middle;
    else end = middle;
  }
  return end;
}

export function getDeviceCycle(now: Date, resetDay: number) {
  const date = localDate(now);
  const bounds = getCivilCycleBounds(date, resetDay);
  const startEpochMs = startOfDay(bounds.start);
  const nextResetEpochMs = startOfDay(bounds.endExclusive);
  const zone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  return { startEpochMs, nextResetEpochMs, zone, id: `${zone}:${resetDay}:${startEpochMs}:${nextResetEpochMs}` };
}

export function getDeviceUsageWindows(now: Date, resetDay: number) {
  const boundary = getDeviceCycle(now, resetDay);
  const endEpochMs = now.getTime();
  const date = localDate(now);
  const days: UsageWindow[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const start = Math.max(boundary.startEpochMs, startOfDay(shiftDate(date, offset)));
    const end = Math.min(endEpochMs, startOfDay(shiftDate(date, offset + 1)));
    if (start < end) days.push({ startEpochMs: start, endEpochMs: end });
  }
  return { boundary, cycle: { startEpochMs: boundary.startEpochMs, endEpochMs }, days };
}

export function hasCounterDiscontinuity(previous: NetworkReading, next: NetworkReading) {
  if (previous.scope !== next.scope || previous.startEpochMs !== next.startEpochMs) return false;
  if (next.endEpochMs < previous.endEpochMs || next.queriedAtEpochMs < previous.queriedAtEpochMs) return true;
  return previous.kind === 'available' &&
    (next.kind === 'empty' ? previous.bytes > 0n : next.bytes < previous.bytes);
}

export function buildAppBreakdown(result: AvailableUsage) {
  if (result.attribution === 'aggregate') return null;
  const rows = new Map<string, { id: string; label: string; bytes: bigint; identified: boolean }>();
  for (const bucket of result.buckets) {
    const identity =
      bucket.attribution === 'resolved' && bucket.label && bucket.uid !== null
        ? { id: `app-${bucket.uid}`, label: bucket.label, identified: true }
        : bucket.attribution === 'shared-uid' && bucket.uid !== null
          ? { id: `shared-${bucket.uid}`, label: `Shared Android UID ${bucket.uid}`, identified: false }
          : { id: 'unknown', label: 'Unattributed usage', identified: false };
    const bytes = (rows.get(identity.id)?.bytes ?? 0n) + bucket.rxBytes + bucket.txBytes;
    if (bytes > 0n) rows.set(identity.id, { ...identity, bytes });
  }
  const ranked = [...rows.values()].sort((left, right) =>
    compareBytesDescending(left.bytes, right.bytes) || left.id.localeCompare(right.id, 'en'),
  );
  const identified = ranked.reduce((sum, row) => row.identified ? sum + row.bytes : sum, 0n);
  return { ranked, identified, unresolved: result.bytes - identified };
}

export function buildAppRows(result: AvailableUsage) {
  return buildAppBreakdown(result)?.ranked.map(({ id, label, bytes }) => ({ id, label, bytes })) ?? [];
}
