import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildAppBreakdown, hasCounterDiscontinuity } from '../device-usage.ts';
import { getCivilCycleBounds } from '../civil-cycle.ts';

const available = (bytes: bigint, endEpochMs = 200) => ({
  kind: 'available' as const,
  source: 'android-network-stats' as const,
  scope: 'mobile-combined' as const,
  startEpochMs: 100,
  endEpochMs,
  queriedAtEpochMs: 300,
  accuracy: 'approximate' as const,
  bytes,
  attribution: 'uid' as const,
  buckets: [
    { uid: 1, packageNames: ['one'], label: 'One', rxBytes: bytes, txBytes: 0n, attribution: 'resolved' as const },
  ],
});

test('clamps civil reset day and identifies counter rollback', () => {
  assert.deepEqual(getCivilCycleBounds({ year: 2025, month: 2, day: 28 }, 31), {
    start: { year: 2025, month: 2, day: 28 },
    endExclusive: { year: 2025, month: 3, day: 31 },
  });
  assert.equal(hasCounterDiscontinuity(available(100n), available(90n)), true);
  assert.equal(hasCounterDiscontinuity(available(100n), available(110n)), false);
});

test('reconciles unresolved and shared attribution without dropping bytes', () => {
  const result = {
    ...available(30n),
    buckets: [
      { uid: 1, packageNames: ['one'], label: 'One', rxBytes: 10n, txBytes: 0n, attribution: 'resolved' as const },
      { uid: 2, packageNames: [], label: null, rxBytes: 5n, txBytes: 5n, attribution: 'shared-uid' as const },
      { uid: null, packageNames: [], label: null, rxBytes: 10n, txBytes: 0n, attribution: 'unknown' as const },
    ],
  };
  const breakdown = buildAppBreakdown(result);
  assert.ok(breakdown);
  assert.equal(breakdown.unresolved, 20n);
  assert.equal(breakdown.ranked.length, 3);
});
