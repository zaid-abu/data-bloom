import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeLocalPlan, parseAllowance } from '../local-plan.ts';

test('parses decimal MB and GB allowances into exact bytes', () => {
  assert.equal(parseAllowance('1.5', 'MB'), 1_500_000n);
  assert.equal(parseAllowance('2.25', 'GB'), 2_250_000_000n);
  assert.equal(parseAllowance('0', 'GB'), null);
  assert.equal(parseAllowance('1.1234567', 'MB'), null);
});

test('decodes versioned plans and rejects invalid reset days', () => {
  assert.deepEqual(
    decodeLocalPlan({ version: 1, allowance: '4.5', unit: 'GB', resetDay: 31 }),
    { version: 1, allowance: '4.5', unit: 'GB', resetDay: 31 },
  );
  assert.equal(decodeLocalPlan({ version: 1, allowance: '4', unit: 'GB', resetDay: 0 }), null);
  assert.deepEqual(
    decodeLocalPlan({ allowanceGb: '3', resetDay: 1 }),
    { version: 1, allowance: '3', unit: 'GB', resetDay: 1 },
  );
});
