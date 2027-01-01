import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEMO_USAGE_SNAPSHOT, demoUsageRepository } from '../demo-repository.ts';

test('demo repository returns the shared demo source and fixture', async () => {
  const snapshot = await demoUsageRepository.getSnapshot();

  assert.deepEqual(snapshot, DEMO_USAGE_SNAPSHOT);
  assert.equal(snapshot.source, 'demo');
});

test('demo fixture is sorted and contains sane nonnegative totals', async () => {
  const snapshot = await demoUsageRepository.getSnapshot();
  const sortedApps = [...snapshot.apps].sort(
    (left, right) => right.bytes - left.bytes || left.id.localeCompare(right.id),
  );
  const appTotal = snapshot.apps.reduce((total, app) => total + app.bytes, 0);

  assert.deepEqual(snapshot.apps, sortedApps);
  assert.equal(snapshot.usedBytes, appTotal);
  assert.ok(Number.isSafeInteger(snapshot.usedBytes) && snapshot.usedBytes >= 0);
  assert.ok(Number.isSafeInteger(snapshot.allowanceBytes) && snapshot.allowanceBytes >= 0);
  assert.ok(snapshot.allowanceBytes >= snapshot.usedBytes);
  assert.ok(snapshot.resetDay >= 1 && snapshot.resetDay <= 31);
  assert.ok(snapshot.apps.every((app) => Number.isSafeInteger(app.bytes) && app.bytes >= 0));
});
