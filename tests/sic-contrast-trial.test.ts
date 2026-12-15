import test from 'node:test';
import assert from 'node:assert/strict';
import { validContrast, type ContrastTrial } from '../src/sic/contrast-trial.ts';
import { VoiceProofs } from '../src/sic/inner-voice-proofs.ts';
import { relationImpact } from '../src/sic/relation-impact.ts';

const cmd = 'ACTION6:7,8';
const ticket = { order: 6, at: 'o6', index: 1, family: 'trial', command: cmd, level: 1, revision: 6 };
const o = (n: number, l = 1) => ({
  observation_ref: 'o' + n,
  level_epoch: l,
  levels_completed: l - 1,
  revision: n,
});
const choice: ContrastTrial = {
  available: 3,
  action: cmd,
  selected: { rule: 'C13', action: cmd, pivot: 0, models: [2, 4], outcomes: [0, 1] },
  comparison: { policy: 'without_contrast', action: 'ACTION6:2,2' },
};
test('only a matching return at the issued position can close a contrast', () => {
  const p = new VoiceProofs();
  p.release(ticket, [], undefined, choice);
  const answer = { at: 'o6', after: 'o7', outcome: 0 };
  p.answer(cmd, 1, answer);
  assert.equal(p.report().length, 0);
  p.settle(o(6), o(7), cmd, 1);
  for (const bad of [
    { ...answer, at: 'wrong' },
    { ...answer, after: 'wrong' },
    { ...answer, outcome: NaN },
  ])
    p.answer(cmd, 1, bad);
  p.answer('mismatch', 1, answer);
  p.answer(cmd, 0, answer);
  assert.equal(p.report()[0]?.answer, undefined);
  p.answer(cmd, 1, answer);
  p.answer(cmd, 1, { ...answer, outcome: 1 });
  assert.deepEqual(p.report()[0]?.answer, answer);
  const report = relationImpact([], [], p.report());
  assert.equal(report.contrasts.readable, 1);
  assert.equal(report.counts.C13.decisive, 1);
});
test('a fixed plan is a separate comparison even when it chooses a different control', () => {
  const p = new VoiceProofs();
  p.release(ticket, [], undefined, { ...choice, comparison: { policy: 'fixed', action: 'ACTION6:1,1' } });
  p.settle(o(6), o(7, 2), cmd, 1);
  const report = relationImpact([], [], p.report());
  assert.deepEqual(report.contrasts, {
    available: 1,
    selected: 1,
    readable: 0,
    fixed: 1,
    differsFromFixed: 1,
  });
  assert.equal(report.compared, 0);
  assert.equal(report.decisive, 0);
  assert.equal(report.decisions[0]?.result, 'credit');
});
test('reading a possible separation does not mean that the selected action uses it', () => {
  const p = new VoiceProofs();
  p.release(ticket, [], undefined, { action: cmd, available: 1 });
  p.settle(o(6), o(7), cmd, 1);
  const report = relationImpact([], [], p.report());
  assert.deepEqual(report.counts.C13, { read: 1, proposed: 0, executed: 0, compared: 0, decisive: 0 });
  assert.equal(report.contrasts.available, 1);
});
test('identical forecasts, missing alternatives or a stale action are ineligible', () => {
  assert.equal(validContrast(choice, 'other'), false);
  for (const changes of [
    { models: [2, 2] as [number, number] },
    { outcomes: [0, 0] as [number, number] },
    { action: 'stale' },
    { pivot: -1 },
  ]) {
    const p = new VoiceProofs();
    p.release(ticket, [], undefined, { ...choice, selected: { ...choice.selected!, ...changes } });
    assert.equal(p.draft, undefined);
  }
});
