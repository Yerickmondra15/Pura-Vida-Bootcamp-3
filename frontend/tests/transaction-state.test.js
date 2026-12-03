import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canRetry } from '../src/transaction-state.js';
test('confirmed transactions can be reconciled', () => {
  assert.equal(canRetry('SUCCESS', 100, 1), true);
  assert.equal(canRetry('FAILED', 100, 1), true);
});
test('missing transactions stay locked until the ledger passes their deadline', () => {
  assert.equal(canRetry('NOT_FOUND', 100, 130), false);
  assert.equal(canRetry('NOT_FOUND', 100, 131), true);
  assert.equal(canRetry('NOT_FOUND', NaN, 1000), false);
});
