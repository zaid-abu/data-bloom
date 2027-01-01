import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  decodeUsageReadResult,
  getUsageReadFreshness,
  type UsageReadResult,
} from '../usage-read-result.ts';

const bucket = {
  uid: 10001,
  packageNames: ['example.app'],
  label: 'Example',
  rxBytes: '10',
  txBytes: '20',
  attribution: 'resolved',
};

const available = {
  kind: 'available',
  source: 'android-network-stats',
  scope: 'mobile-combined',
  startEpochMs: 100,
  endEpochMs: 200,
  queriedAtEpochMs: 250,
  accuracy: 'approximate',
  bytes: '30',
  attribution: 'uid',
  buckets: [bucket],
};

function decoded(value: unknown): UsageReadResult {
  const outcome = decodeUsageReadResult(value);
  assert.equal(outcome.kind, 'valid');
  if (outcome.kind !== 'valid') throw new Error('Expected valid result');
  return outcome.result;
}

test('decodes available results to bigint and clones bucket arrays', () => {
  const result = decoded(available);
  assert.equal(result.kind, 'available');
  if (result.kind !== 'available') return;
  assert.equal(result.bytes, 30n);
  assert.equal(result.buckets[0].rxBytes, 10n);
  assert.notEqual(result.buckets, available.buckets);
  assert.notEqual(result.buckets[0].packageNames, bucket.packageNames);
});

test('accepts a separate Wi-Fi usage scope', () => {
  const result = decoded({ ...available, scope: 'wifi' });
  assert.equal(result.kind, 'available');
  assert.equal(result.scope, 'wifi');
});

test('decodes each non-available result as a distinct valid outcome', () => {
  assert.deepEqual(
    decoded({
      kind: 'empty',
      scope: 'mobile-combined',
      startEpochMs: 100,
      endEpochMs: 200,
      queriedAtEpochMs: 250,
    }),
    {
      kind: 'empty',
      scope: 'mobile-combined',
      startEpochMs: 100,
      endEpochMs: 200,
      queriedAtEpochMs: 250,
    },
  );
  assert.deepEqual(decoded({ kind: 'denied', access: 'usage-access', queriedAtEpochMs: 250 }), {
    kind: 'denied',
    access: 'usage-access',
    queriedAtEpochMs: 250,
  });
  assert.deepEqual(decoded({ kind: 'unsupported', capability: 'network-stats', apiLevel: 35 }), {
    kind: 'unsupported',
    capability: 'network-stats',
    apiLevel: 35,
  });
  assert.deepEqual(decoded({ kind: 'error', code: 'query-failed2', retryable: true }), {
    kind: 'error',
    code: 'query-failed2',
    retryable: true,
  });
});

test('rejects empty results with missing or malformed scope', () => {
  const empty = {
    kind: 'empty',
    startEpochMs: 100,
    endEpochMs: 200,
    queriedAtEpochMs: 250,
  };
  assert.equal(decodeUsageReadResult(empty).kind, 'invalid');
  assert.equal(decodeUsageReadResult({ ...empty, scope: undefined }).kind, 'invalid');
  assert.equal(decodeUsageReadResult({ ...empty, scope: 'cellular' }).kind, 'invalid');
});

test('accepts byte sums larger than the JavaScript safe integer range', () => {
  const large = {
    ...available,
    bytes: '18014398509481986',
    buckets: [
      { ...bucket, rxBytes: '9007199254740993', txBytes: '9007199254740993' },
    ],
  };
  const result = decoded(large);
  assert.equal(result.kind === 'available' ? result.bytes : -1n, 18014398509481986n);
});

test('accepts the maximum permitted decimal counter string', () => {
  const result = decoded({
    ...available,
    bytes: '9223372036854775807',
    buckets: [{ ...bucket, rxBytes: '9223372036854775807', txBytes: '0' }],
  });
  assert.equal(result.kind === 'available' ? result.bytes : -1n, 9223372036854775807n);
});

test('retains unknown and shared-UID bytes in the reconciled total', () => {
  const result = decoded({
    ...available,
    bytes: '12',
    buckets: [
      { ...bucket, rxBytes: '2', txBytes: '0', attribution: 'unknown', uid: null, packageNames: [], label: null },
      { ...bucket, rxBytes: '3', txBytes: '7', attribution: 'shared-uid' },
    ],
  });
  assert.equal(result.kind === 'available' ? result.bytes : -1n, 12n);
});

test('accepts one explicit aggregate bucket and rejects duplicate or invalid aggregate breakdowns', () => {
  const aggregate = {
    ...available,
    attribution: 'aggregate',
    buckets: [
      { uid: null, packageNames: [], label: null, rxBytes: '10', txBytes: '20', attribution: 'aggregate' },
    ],
  };
  assert.equal(decoded(aggregate).kind, 'available');
  assert.equal(
    decodeUsageReadResult({ ...aggregate, buckets: [...aggregate.buckets, ...aggregate.buckets] }).kind,
    'invalid',
  );
  assert.equal(
    decodeUsageReadResult({
      ...aggregate,
      buckets: [{ ...aggregate.buckets[0], label: 'Invented label' }],
    }).kind,
    'invalid',
  );
  assert.equal(
    decodeUsageReadResult({
      ...available,
      bytes: '30',
      buckets: [
        bucket,
        { uid: null, packageNames: [], label: null, rxBytes: '0', txBytes: '0', attribution: 'aggregate' },
      ],
    }).kind,
    'invalid',
  );
  assert.equal(decodeUsageReadResult({ ...available, bytes: '31' }).kind, 'invalid');
});

test('rejects malformed counters, timestamps, and interval invariants', () => {
  for (const bytes of ['00', '01', '+1', '-1', '1.0', ' 1', '12345678901234567890', '9223372036854775808']) {
    assert.equal(decodeUsageReadResult({ ...available, bytes }).kind, 'invalid');
  }
  assert.equal(decodeUsageReadResult({ ...available, bytes: 30 }).kind, 'invalid');
  for (const startEpochMs of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Number.NaN]) {
    assert.equal(decodeUsageReadResult({ ...available, startEpochMs }).kind, 'invalid');
  }
  assert.equal(decodeUsageReadResult({ ...available, endEpochMs: 100 }).kind, 'invalid');
  assert.equal(decodeUsageReadResult({ ...available, queriedAtEpochMs: 199 }).kind, 'invalid');
  assert.equal(decodeUsageReadResult({ ...available, buckets: [{ ...bucket, txBytes: '01' }] }).kind, 'invalid');
  const sparsePackageNames = new Array(1);
  assert.equal(
    decodeUsageReadResult({
      ...available,
      buckets: [{ ...bucket, packageNames: sparsePackageNames }],
    }).kind,
    'invalid',
  );
});

test('only genuine available results can represent zero bytes', () => {
  assert.equal(
    decoded({
      ...available,
      bytes: '0',
      buckets: [{ ...bucket, rxBytes: '0', txBytes: '0' }],
    }).kind,
    'available',
  );
  for (const state of [
    { kind: 'empty', scope: 'mobile-combined', startEpochMs: 100, endEpochMs: 200, queriedAtEpochMs: 250 },
    { kind: 'denied', access: 'usage-access', queriedAtEpochMs: 250 },
    { kind: 'unsupported', capability: 'network-stats', apiLevel: 35 },
    { kind: 'error', code: 'query-failed', retryable: false },
  ]) {
    const result = decoded(state);
    assert.equal(result.kind === 'available', false);
  }
});

test('freshness uses query age, an inclusive threshold, and clock rollback is stale', () => {
  const result = decoded(available);
  assert.equal(result.kind, 'available');
  if (result.kind !== 'available') return;
  assert.equal(getUsageReadFreshness(result, 300, 50), 'current');
  assert.equal(getUsageReadFreshness(result, 301, 50), 'stale');
  assert.equal(getUsageReadFreshness(result, 249, 100), 'stale');
  assert.equal(getUsageReadFreshness(result, 250, 0), 'current');
});

test('freshness rejects invalid now and maximum ages', () => {
  const result = decoded(available);
  assert.equal(result.kind, 'available');
  if (result.kind !== 'available') return;
  for (const invalid of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Number.NaN]) {
    assert.throws(() => getUsageReadFreshness(result, invalid, 0), RangeError);
    assert.throws(() => getUsageReadFreshness(result, 0, invalid), RangeError);
  }
});
