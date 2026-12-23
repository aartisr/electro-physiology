import assert from 'node:assert/strict';
import test from 'node:test';
import { comparePairedActivation } from '../src/ep/pairedActivation';

test('paired activation does not mistake lost capture for faster propagation', () => {
  const result = comparePairedActivation(
    ['HEALTHY', 'HEALTHY', 'HEALTHY', 'SCAR'],
    ['HEALTHY', 'HEALTHY', 'HEALTHY', 'SCAR'],
    Float32Array.from([1, 4, 100, 0]),
    Float32Array.from([1, 5, -1, 0]),
  );
  assert.equal(result.referenceCells, 3);
  assert.equal(result.jointlyReachedCells, 2);
  assert.equal(result.controlOnlyReachedCells, 1);
  assert.equal(result.maxActivationDeltaMs, 1);
  assert.equal(result.earlierInInterventionCells, 0);
});

test('paired activation exposes missing joint capture and inconsistent arrays', () => {
  const result = comparePairedActivation(['HEALTHY'], ['HEALTHY'], [2], [-1]);
  assert.equal(result.maxActivationDeltaMs, null);
  assert.equal(result.controlOnlyReachedCells, 1);
  assert.throws(() => comparePairedActivation(['HEALTHY'], [], [2], [3]), /same length/);
});
