import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getCivilCycleBounds } from '../civil-cycle.ts';

test('clamps reset day independently for leap and non-leap February', () => {
  assert.deepEqual(getCivilCycleBounds({ year: 2024, month: 2, day: 29 }, 31), {
    start: { year: 2024, month: 2, day: 29 },
    endExclusive: { year: 2024, month: 3, day: 31 },
  });
  assert.deepEqual(getCivilCycleBounds({ year: 2023, month: 2, day: 28 }, 31), {
    start: { year: 2023, month: 2, day: 28 },
    endExclusive: { year: 2023, month: 3, day: 31 },
  });
});

test('uses the Gregorian century leap-year rule', () => {
  assert.deepEqual(getCivilCycleBounds({ year: 2000, month: 2, day: 29 }, 29), {
    start: { year: 2000, month: 2, day: 29 },
    endExclusive: { year: 2000, month: 3, day: 29 },
  });
  assert.deepEqual(getCivilCycleBounds({ year: 1900, month: 2, day: 28 }, 31), {
    start: { year: 1900, month: 2, day: 28 },
    endExclusive: { year: 1900, month: 3, day: 31 },
  });
});

test('clamps reset day to April 30', () => {
  assert.deepEqual(getCivilCycleBounds({ year: 2025, month: 4, day: 15 }, 31), {
    start: { year: 2025, month: 3, day: 31 },
    endExclusive: { year: 2025, month: 4, day: 30 },
  });
});

test('treats the reset boundary as the start of a new cycle', () => {
  assert.deepEqual(getCivilCycleBounds({ year: 2025, month: 5, day: 14 }, 15), {
    start: { year: 2025, month: 4, day: 15 },
    endExclusive: { year: 2025, month: 5, day: 15 },
  });
  assert.deepEqual(getCivilCycleBounds({ year: 2025, month: 5, day: 15 }, 15), {
    start: { year: 2025, month: 5, day: 15 },
    endExclusive: { year: 2025, month: 6, day: 15 },
  });
});

test('handles January and December year rollover', () => {
  assert.deepEqual(getCivilCycleBounds({ year: 2025, month: 1, day: 2 }, 5), {
    start: { year: 2024, month: 12, day: 5 },
    endExclusive: { year: 2025, month: 1, day: 5 },
  });
  assert.deepEqual(getCivilCycleBounds({ year: 2025, month: 12, day: 31 }, 31), {
    start: { year: 2025, month: 12, day: 31 },
    endExclusive: { year: 2026, month: 1, day: 31 },
  });
});

test('rejects invalid dates, reset days, and anchor years', () => {
  for (const date of [
    { year: 2023, month: 2, day: 29 },
    { year: 2025, month: 4, day: 31 },
    { year: 2025, month: 13, day: 1 },
    { year: 2025, month: 1, day: 0 },
    { year: 1, month: 1, day: 1 },
    { year: 9999, month: 12, day: 31 },
  ]) {
    assert.throws(() => getCivilCycleBounds(date, 1), RangeError);
  }
  for (const resetDay of [0, 32, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => getCivilCycleBounds({ year: 2025, month: 1, day: 1 }, resetDay), RangeError);
  }
  assert.throws(
    () => getCivilCycleBounds({ year: 2025.5, month: 1, day: 1 }, 1),
    RangeError,
  );
});
