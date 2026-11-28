import assert from 'node:assert/strict';
import test from 'node:test';
import { acquisition, composition } from '../scripts/sic-recursive-cycles.mjs';
import { pilotCases } from '../scripts/sic-recursive-pilots.mjs';

test('two independent P14 repetitions can share a matched control', () => {
  for (const seed of [1742901, 2769841]) for (let index = 0; index < 8; index++) {
    const receipt = acquisition(seed, index);
    assert.ok(receipt.pass && receipt.ablation);
    assert.equal(new Set(receipt.law.evidence).size, receipt.law.evidence.length);
    assert.ok(receipt.law.evidence.some(ref => ref.includes(':experiment-b:')));
  }
});

test('P07 and P09 reuse that acquisition and refuse a crossing starting before the known opening', () => {
  for (const seed of [1742901, 2769841]) for (let index = 0; index < 8; index++) {
    const receipt = acquisition(seed, index), conclusion = composition(seed, index, receipt);
    assert.equal(conclusion.unsafeShortcut, null);
    assert.ok(conclusion.pass && conclusion.reused && conclusion.ablation);
    assert.throws(() => composition(seed, index, { ...receipt, observedDigest: 'foreign' }), /sealed acquisition/);
  }
});

test('the pilot adapters preserve certified and distinct receipts for every selected entry', () => {
  for (const id of ['P05', 'P07', 'P14', 'P09']) {
    const receipts = [...pilotCases(id, 'development', 8, 1742901)];
    assert.equal(new Set(receipts.map(receipt => receipt.signature)).size, 8);
    assert.equal(receipts.every(receipt => receipt.primitive === id), true);
  }
});
