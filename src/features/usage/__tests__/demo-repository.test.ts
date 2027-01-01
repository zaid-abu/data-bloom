import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEMO_USAGE_SNAPSHOT, demoUsageRepository } from '../demo-repository.ts';
import { compareBytesDescending, getByteShare, remainingBytes } from '../byte-math.ts';
import { formatBytes } from '../format-bytes.ts';
import { getCivilCycleBounds } from '../civil-cycle.ts';

test('demo repository returns the shared demo source and fixture', async () => {
  const snapshot = await demoUsageRepository.getSnapshot();

  assert.deepEqual(snapshot, DEMO_USAGE_SNAPSHOT);
  assert.equal(snapshot.source, 'demo');
});

test('demo fixture is sorted and contains sane nonnegative totals', async () => {
  const snapshot = await demoUsageRepository.getSnapshot();
  const sortedApps = [...snapshot.apps].sort(
    (left, right) => compareBytesDescending(left.bytes, right.bytes) || left.id.localeCompare(right.id),
  );
  const appTotal = snapshot.apps.reduce((total, app) => total + app.bytes, 0n);
  const dayTotal = snapshot.dailyUsage.reduce((total, day) => total + day.bytes, 0n);

  assert.deepEqual(snapshot.apps, sortedApps);
  assert.equal(snapshot.usedBytes, appTotal);
  assert.equal(snapshot.usedBytes, dayTotal);
  assert.ok(snapshot.usedBytes >= 0n);
  assert.ok(snapshot.allowanceBytes >= 0n);
  assert.ok(snapshot.allowanceBytes >= snapshot.usedBytes);
  assert.ok(snapshot.resetDay >= 1 && snapshot.resetDay <= 31);
  assert.ok(snapshot.apps.every((app) => app.bytes >= 0n));
  assert.deepEqual(snapshot.dailyUsage.map((day) => day.id), [
    '2026-01-01',
    '2026-01-02',
    '2026-01-03',
    '2026-01-04',
    '2026-01-05',
    '2026-01-06',
    '2026-01-07',
  ]);
});

test('repository clones app and daily usage arrays and objects', async () => {
  const first = await demoUsageRepository.getSnapshot();
  const second = await demoUsageRepository.getSnapshot();

  assert.notEqual(first.apps, second.apps);
  assert.notEqual(first.apps[0], second.apps[0]);
  assert.notEqual(first.dailyUsage, second.dailyUsage);
  assert.notEqual(first.dailyUsage[0], second.dailyUsage[0]);
  assert.notEqual(first.sampleAsOfDate, second.sampleAsOfDate);
  assert.deepEqual(first.sampleAsOfDate, { year: 2026, month: 1, day: 7 });
  assert.deepEqual(getCivilCycleBounds(first.sampleAsOfDate, first.resetDay), {
    start: { year: 2026, month: 1, day: 1 },
    endExclusive: { year: 2026, month: 2, day: 1 },
  });
});

test('byte formatting handles decimal unit boundaries and large counters', () => {
  assert.equal(formatBytes(999n), '999 B');
  assert.equal(formatBytes(1000n), '1.0 KB');
  assert.equal(formatBytes(99_950n), '100.0 KB');
  assert.equal(formatBytes(999_450n), '999 KB');
  assert.equal(formatBytes(999_500n), '1.0 MB');
  assert.equal(formatBytes(999_950n), '1.0 MB');
  assert.equal(formatBytes(1_000_000n), '1.0 MB');
  assert.equal(formatBytes(1_234_567_890_123_456_789n), '1.2 EB');
  assert.equal(formatBytes(0n), '0 B');
});

test('byte share handles zero denominator, half-up labels and progress clamps', () => {
  assert.equal(getByteShare(1n, 0n), null);
  assert.deepEqual(getByteShare(1n, 8n), { progress: 0.125, label: '12.5%' });
  assert.deepEqual(getByteShare(101n, 100n), { progress: 1, label: '101.0%' });
  assert.deepEqual(getByteShare(1n, 6n), { progress: 0.1666, label: '16.7%' });
});

test('remaining bytes clamp at zero and negative helper inputs are rejected', () => {
  assert.equal(remainingBytes(5n, 10n), 5n);
  assert.equal(remainingBytes(11n, 10n), 0n);
  assert.throws(() => remainingBytes(-1n, 10n), RangeError);
  assert.throws(() => getByteShare(1n, -1n), RangeError);
  assert.throws(() => formatBytes(-1n), RangeError);
});
