import test from 'node:test';
import assert from 'node:assert/strict';
import {
  change,
  sample,
  reuseTransaction,
  sealTransaction,
  settleTransaction,
} from '../src/sic/inner-voice-transactions.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const at = (i: number, epoch = 1, session = 's') => ({
  observation_ref: session + ':epoch:' + epoch + ':revision:' + i + ':frame:db',
  level_epoch: epoch,
  revision: i,
  levels_completed: epoch - 1,
});
const command = { action_ref: 'ACTION6', data: { x: 3, y: 1 } };
const checks = [change('debit', 'stock', 2, 1), change('receipt', 'east', null, [3, 2])];
const direct = sealTransaction(at(1), 0, command, 'put', 'transaction', checks);
const first = [sample('stock', 2), sample('east', null)];
const last = [sample('stock', 1), sample('east', [3, 2])];
test('P09 prevents a debit when selecting and separates a score from physical evidence', () => {
  assert.throws(() => sealTransaction(at(1), 0, command, 'pick', 'selection', checks));
  const p = sealTransaction(at(1), 0, command, 'select', 'selection', [
    change('control', 'cue', null, 3),
    change('debit', 'stock', 2, 2),
  ]);
  const r = settleTransaction(p, at(1), at(2), 0, command, {
    first: [...first, sample('cue', null)],
    last: [sample('cue', 3), sample('stock', 2)],
  })!;
  assert.ok(r.complete);
  assert.deepEqual(r.links, ['control']);
  assert.equal(r.credit, false);
  assert.equal(reuseTransaction(r, at(2), 'select'), at(2).observation_ref);
  assert.equal(reuseTransaction(r, at(2), 'put'), undefined);
  const scored = settleTransaction(direct, at(1), at(2, 2), 0, command, { first, last })!;
  assert.equal(scored.credit, true);
  assert.equal(scored.verdicts.receipt, 'unknown');
  assert.equal(scored.verdicts.debit, 'unknown');
  assert.equal(scored.complete, false);
});
test('P19 preserves a readable endpoint when the other is missing, moved, ambiguous or contradicted', () => {
  const result = (end: typeof last) =>
    settleTransaction(direct, at(1), at(2), 0, command, { first, last: end })!;
  const debit = last[0]!,
    receipt = last[1]!;
  for (const obs of [[debit], [debit, sample('west', [3, 2])], [...last, receipt]]) {
    const r = result(obs);
    assert.equal(r.verdicts.debit, 'confirmed');
    assert.equal(r.verdicts.receipt, 'unknown');
    assert.equal(reuseTransaction(r, at(2), 'put'), undefined);
  }
  const moved = result([debit, sample('east', [2, 3]), sample('west', [3, 2])]);
  assert.equal(moved.verdicts.receipt, 'contradicted');
  assert.equal(moved.verdicts.debit, 'confirmed');
  assert.equal(moved.refuted, true);
  const missing = result([receipt]);
  assert.equal(missing.verdicts.debit, 'unknown');
  assert.equal(missing.verdicts.receipt, 'confirmed');
  assert.equal(missing.complete, false);
});
test('The animation may witness receipt independently of the final grid but must be dated', () => {
  const t = sealTransaction(at(1), 1, command, 'receive', 'transaction', checks, 'placement');
  const r = settleTransaction(t, at(2), at(3, 2), 1, command, { first, last, frame: 4 })!;
  assert.equal(r.credit, true);
  assert.equal(r.complete, true);
  assert.equal(reuseTransaction(r, at(3, 2), 'receive'), undefined);
  assert.equal(settleTransaction(t, at(2), at(3), 1, command, { first, last })?.verdicts.receipt, 'unknown');
  assert.equal(settleTransaction(t, at(2), at(3), 0, command, { first, last, frame: 4 }), undefined);
});
test('C11 and C24 link a repeated action to the originating test and the visible change', () => {
  const r = settleTransaction(direct, at(1), at(2), 0, command, { first, last })!;
  assert.equal(reuseTransaction(r, at(2), 'put'), at(2).observation_ref);
  assert.doesNotThrow(() => splitNativeState(r, 'effect'));
  for (const s of [at(2, 2), at(1), at(4, 1, 'foreign')])
    assert.equal(reuseTransaction(r, s, 'put'), undefined);
  assert.equal(reuseTransaction({ ...r, links: ['debit'] }, at(2), 'put'), undefined);
  assert.equal(reuseTransaction({ ...r, source: 'foreign' }, at(2), 'put'), undefined);
  assert.equal(settleTransaction(direct, at(1), at(2, 1, 'foreign'), 0, command, { first, last }), undefined);
  assert.equal(settleTransaction(direct, at(1), at(3), 0, command, { first, last }), undefined);
  assert.equal(
    settleTransaction(direct, at(1), at(2), 0, { ...command, data: { x: 4, y: 1 } }, { first, last }),
    undefined,
  );
});
