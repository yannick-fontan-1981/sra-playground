import test from 'node:test';
import assert from 'node:assert/strict';
import { DecisionPhases, phasePlan, type Intent } from '../src/sic/decision-phases.ts';
import { relationImpact } from '../src/sic/relation-impact.ts';
import type { NativeProposal } from '../src/logos-engine/v6-native-types.ts';
import { VoiceProofs } from '../src/sic/inner-voice-proofs.ts';
import type { ContrastTrial } from '../src/sic/contrast-trial.ts';

const who = 'composition';
const obs = (n: number, l = 1) => ({
  observation_ref: 'o' + n,
  level_epoch: l,
  levels_completed: l - 1,
  revision: n,
});
const click = (x: number) => ({ action_ref: 'ACTION6', data: { x, y: 8 } });
const walk = { action_ref: 'ACTION2', data: {} };
const matched = { matched: true, seal_prefix: false };
const purpose: Intent[] = [
  { phase: 'selection', rules: ['C24'], question: 'holder' },
  { phase: 'preparation', rules: ['C19'], question: 'approach' },
  { phase: 'intervention', rules: ['C19'], question: 'swap' },
];
function proposal(): NativeProposal {
  const actions = [click(6), walk, click(7)];
  return {
    kind: who,
    status: 'proposed',
    binding: obs(1),
    actions,
    route_refs: ['o1'],
    phasePlan: phasePlan(who, 'o1', 'o1', ['o1'], actions, purpose),
  };
}
function play(d: DecisionPhases, p: NativeProposal, i: number) {
  d.release(obs(i + 1), p, who, i, i + 1);
  d.returned(obs(i + 1), obs(i + 2), p.actions[i]!, i, matched);
}
test('P09 only counts the intervention once, with an unchanged choice attribution', () => {
  const d = new DecisionPhases(),
    p = proposal();
  play(d, p, 0);
  play(d, p, 1);
  assert.equal(relationImpact([], [], [], d.report()).executed, 0);
  play(d, p, 2);
  d.returned(obs(3), obs(4), p.actions[2]!, 2, matched);
  assert.deepEqual(
    d.report().map((t) => t.phase),
    purpose.map((t) => t.phase),
  );
  const result = relationImpact([], [], [], d.report());
  assert.equal(result.executed, 1);
  assert.equal(result.compared, 0);
  assert.equal(result.decisive, 0);
  assert.equal(result.counts.C24.executed, 0);
  assert.equal(result.counts.C19.executed, 1);
  assert.equal(result.decisions[0]?.command, 'ACTION6:7,8');
  assert.equal(result.decisions[0]?.result, 'matched');
  assert.equal(d.report().at(-1)?.credit, false);
});
test('P09 keeps a justified suffix without counting it as a second trial', () => {
  const base = proposal(),
    d = new DecisionPhases();
  const p = {
    ...base,
    phasePlan: phasePlan(who, 'o1', 'o1', ['o1'], base.actions, [purpose[0]!, purpose[2]!, null]),
  };
  for (let i = 0; i < p.actions.length; i++) play(d, p, i);
  assert.deepEqual(
    d.report().map((row) => row.phase),
    ['selection', 'intervention'],
  );
  assert.equal(phasePlan(who, 'o1', 'o1', ['o1'], p.actions, [purpose[0]!, null, purpose[2]!]), undefined);
});

test('P09 rejects a different owner, intent, source, missing proof, displaced click or excess suffix', () => {
  const p = proposal();
  for (const other of [
    { ...p, kind: 'competitor' },
    { ...p, status: 'discarded' },
    { ...p, route_refs: [] },
    { ...p, binding: obs(4) },
    { ...p, binding: obs(1, 2) },
    { ...p, actions: [click(5), walk, click(7)] },
    { ...p, route_refs: ['o1', 'o0'], phasePlan: { ...p.phasePlan!, proof: ['o1', 'o0'] } },
  ]) {
    const d = new DecisionPhases();
    play(d, other, 0);
    assert.equal(d.report().length, 0);
  }
  assert.equal(
    phasePlan(who, 'o1', 'o1', ['o1'], Array(17).fill(walk), Array(17).fill(purpose[0])),
    undefined,
  );
  const d = new DecisionPhases();
  play(d, p, 0);
  const changed = structuredClone(p);
  changed.phasePlan!.steps[2]!.question = 'new-goal';
  play(d, changed, 1);
  assert.equal(d.report().length, 1);
});
test('no jump, duplicate, fabricated response or continuation after contradiction, undo or epoch change', () => {
  for (const variant of [
    'skip',
    'delay',
    'missing',
    'wrong',
    'duplicate',
    'replayed',
    'undo',
    'contrary',
    'closed',
    'credit',
    'unknown',
    'order',
  ]) {
    const d = new DecisionPhases(),
      p = proposal();
    d.release(obs(1), p, who, 0, 1);
    if (variant !== 'missing')
      d.returned(
        obs(1),
        variant === 'delay' ? obs(3) : obs(2, variant === 'credit' ? 2 : 1),
        variant === 'wrong' ? click(8) : click(6),
        0,
        { matched: variant === 'unknown' ? null : variant !== 'contrary', seal_prefix: variant === 'closed' },
      );
    if (variant === 'undo') d.expire();
    if (variant === 'duplicate') play(d, p, 0);
    if (variant === 'replayed') d.release(obs(1), p, who, 0, 3);
    if (variant === 'order') d.release(obs(2), p, who, 1, 6);
    if (variant !== 'skip') play(d, p, 1);
    play(d, p, 2);
    const rows = d.report();
    assert.equal(rows.length, ['missing', 'delay', 'wrong'].includes(variant) ? 0 : 1, variant);
    if (variant === 'contrary') assert.equal(rows[0]?.matched, false);
    if (variant === 'credit') assert.equal(rows[0]?.credit, true);
  }
});
test('conditional tests and compositions share the receipt, without double-counting C13 or losing a withdrawal', () => {
  const cmd = 'ACTION6:7,8';
  const trial: ContrastTrial = {
    available: 2,
    action: cmd,
    selected: { rule: 'C13', action: cmd, pivot: 0, models: [1, 2], outcomes: [0, 1] },
    comparison: { policy: 'without_contrast', action: 'ACTION6:1,8' },
  };
  const d = new DecisionPhases(),
    proofs = new VoiceProofs();
  const p: NativeProposal = {
    ...proposal(),
    phasePlan: undefined,
    actions: [walk, click(7)],
    contrasts: [null, trial],
  };
  play(d, p, 0);
  play(d, p, 1);
  assert.deepEqual(
    d.report().map((t) => t.phase),
    ['preparation', 'intervention'],
  );
  proofs.release(
    { at: 'o2', order: 2, family: who, index: 1, command: cmd, level: 1, revision: 2 },
    [],
    undefined,
    trial,
  );
  proofs.settle(obs(2), obs(3), cmd, 1);
  const r = relationImpact([], [], proofs.report(), d.report());
  assert.equal(r.executed, 1);
  assert.equal(r.counts.C13.executed, 1);
  assert.equal(r.decisive, 1);
  const brief = new DecisionPhases();
  play(brief, { ...p, actions: [click(7)], contrasts: [trial] }, 0);
  assert.equal(brief.report()[0]?.phase, 'intervention');
});
