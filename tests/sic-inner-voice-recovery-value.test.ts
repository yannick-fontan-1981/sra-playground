import test from 'node:test';
import assert from 'node:assert/strict';
import { compareRecovery, examineRecovery } from '../src/sic/inner-voice-recovery-value.ts';
import { reviewUndo } from '../src/sic/inner-voice-undo.ts';
const detour = {
  before: 'b',
  after: 'a',
  priorImage: 'before-board',
  returnedImage: 'after-board',
  executed: 'lift',
  uses: [
    { claim: 'prior', source: 'x' },
    { claim: 'prior', source: 'y' },
    { claim: 'observed', source: 'a' },
  ],
};
test('C17 needs a changed observation and an available reverse. C24 is independent of the reverse', () => {
  const seen = examineRecovery(detour, true);
  assert.ok(seen.opposite && seen.transferable);
  const unavailable = examineRecovery(detour, false);
  assert.ok(!unavailable.opposite && unavailable.transferable);
  for (const change of [
    { priorImage: '' },
    { executed: '' },
    { returnedImage: 'before-board' },
    { executed: 'UNDO' },
  ]) {
    const check = examineRecovery({ ...detour, ...change }, true);
    assert.ok(!check.opposite && check.transferable);
  }
  const conflict = examineRecovery(
    { ...detour, uses: [...detour.uses, { claim: 'condition', source: null }] },
    true,
  );
  assert.ok(conflict.opposite && !conflict.transferable);
  const sameClaim = detour.uses.map((t) => ({ ...t, claim: 'same' }));
  assert.equal(examineRecovery({ ...detour, uses: sameClaim }, true).transferable, false);
  assert.equal(examineRecovery({ ...detour, uses: detour.uses.slice(1) }, true).transferable, true);
});
test('a rescue conditional on the wrong experiment never requests recovery', () => {
  const q = {
    available: true,
    sameEpisode: true,
    before: 'b',
    after: 'a',
    detour,
    verdicts: { x: 'confirmed', y: 'contradicted' },
    keep: { wins: 0, cost: 0 },
    restored: { wins: 1, cost: 4 },
    budget: 5,
  };
  assert.equal(reviewUndo(q).decision, 'undo');
  for (const change of [{ after: 'old' }, { before: 'old' }, { executed: '' }, { uses: [] }])
    assert.equal(reviewUndo({ ...q, detour: { ...detour, ...change } }).decision, 'continue');
});
test('compare every possible outcome of recovery with an independent budget enumeration', () => {
  const possibilities = [0, 1, 2, 3, 4, null];
  const alternatives = [...possibilities, undefined];
  for (const keep of possibilities)
    for (const undo of possibilities)
      for (const f of alternatives)
        for (const lost of alternatives)
          for (let budget = 0; budget <= 6; budget++) {
            const trial = compareRecovery(keep, undo, budget, {
              ...(f !== undefined ? { afterFailedControl: f } : {}),
              ...(lost !== undefined ? { afterLostEvidence: lost } : {}),
            });
            const possible = [undo, f, lost].filter((v) => v !== undefined);
            const targets = Array.from({ length: budget + 1 }, (_, i) => i);
            const direct = targets.find((t) => keep !== null && t >= keep) ?? null;
            const returning = targets.find((t) => possible.every((v) => v !== null && t > v)) ?? null;
            assert.equal(trial.keepCost, direct);
            assert.equal(trial.undoCost, returning);
            assert.equal(trial.undo, returning !== null && (direct === null || returning < direct));
          }
});
test('the price of the control is paid even if the restoration fails', () => {
  assert.equal(compareRecovery(6, 1, 9, { afterFailedControl: 5 }).reason, 'tie');
  assert.equal(compareRecovery(6, 1, 9, { afterFailedControl: 4 }).undoCost, 5);
  assert.equal(compareRecovery(6, 1, 9, { afterLostEvidence: null }).undoCost, null);
  for (const bad of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])
    assert.equal(compareRecovery(2, bad, Infinity).undoCost, null);
  assert.equal(compareRecovery(6, 1, NaN).undo, false);
});
