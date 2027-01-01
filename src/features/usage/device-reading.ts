import { hasCounterDiscontinuity, type NetworkReading, type UsageWindow } from './device-usage.ts';
import { getUsageReadFreshness, type UsageReadResult, type UsageScope } from './usage-read-result.ts';

export const usageScopes = ['mobile-combined', 'wifi'] as const;
type ReadFailure = Extract<UsageReadResult, { kind: 'error' | 'unsupported' }>;
type DayResult = NetworkReading | ReadFailure;

export interface TransportReading {
  cycleId: string;
  zone: string;
  result: NetworkReading;
  days: { window: UsageWindow; result: DayResult }[];
}

export type StaleReason = 'age' | 'window-changed' | 'refresh-failed' | 'discontinuity';
export type TransportState =
  | { status: 'idle' }
  | { status: 'unavailable'; failure: ReadFailure }
  | { status: 'current'; reading: TransportReading }
  | { status: 'stale'; reading: TransportReading; reason: StaleReason; previous?: NetworkReading };

export type TransportStates = Record<UsageScope, TransportState>;
export const idleTransports: TransportStates = {
  'mobile-combined': { status: 'idle' },
  wifi: { status: 'idle' },
};

export function applyTransportRead(
  previous: TransportState,
  next: TransportReading | ReadFailure,
): TransportState {
  if ('kind' in next) {
    if (previous.status === 'stale') return previous;
    return previous.status === 'current'
      ? { status: 'stale', reading: previous.reading, reason: 'refresh-failed' }
      : { status: 'unavailable', failure: next };
  }
  if (
    (previous.status === 'current' || previous.status === 'stale') &&
    previous.reading.cycleId === next.cycleId &&
    hasCounterDiscontinuity(previous.reading.result, next.result)
  ) return { status: 'stale', reading: next, reason: 'discontinuity', previous: previous.reading.result };

  return { status: 'current', reading: next };
}

export function markTransportStale(state: TransportState, cycleId: string, now: number): TransportState {
  if (state.status !== 'current') return state;
  const reading = state.reading;
  if (reading.cycleId !== cycleId) return { status: 'stale', reading, reason: 'window-changed' };
  if (getUsageReadFreshness(reading.result, now, 15 * 60 * 1000) === 'stale') {
    return { status: 'stale', reading, reason: 'age' };
  }
  return state;
}
