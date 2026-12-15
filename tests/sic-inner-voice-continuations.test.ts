import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareContinuations,
  issuedConsensus,
  type SupportedAdvice,
} from '../src/sic/inner-voice-continuations.ts';
import { rankChoices, freshBelief, type Scene } from '../src/sic/conditional-choice.ts';
import { VoiceProofs } from '../src/sic/inner-voice-proofs.ts';
import { relationImpact } from '../src/sic/relation-impact.ts';

const history = 'old',
  x = 'ACTION6:3,7',
  y = 'ACTION6:2,7';
function view(model: string, allowed: string[], grounds?: string[]): SupportedAdvice {
  return { history, model, allowed, grounds: new Map(allowed.map((command) => [command, grounds ?? []])) };
}
const a = view('one', [x, y], ['path1']),
  b = view('two', [x], ['path2']);
const together = (...views: SupportedAdvice[]) =>
  compareContinuations(history, ['one', 'two'], [x, y], views);
test('P02 can work on coincident or unknown premises. A C15 witness needs two separately derived recommendations', () => {
  for (const other of [view('two', [x]), view('two', [x], ['path1']), view('two', [x], ['path2', 'path1'])]) {
    const result = together(a, other)!;
    assert.deepEqual(result.common, [x]);
    assert.equal(result.rows[0]!.question, undefined);
  }
  const r = together(b, a)!;
  assert.deepEqual(r.common, [x]);
  assert.equal(r.rows[0]!.question?.id, 'C15');
  assert.equal(issuedConsensus(r, history, x), true);
  assert.equal(issuedConsensus(r, history, y), false);
  assert.equal(issuedConsensus(r, 'other', x), false);
  const copy = structuredClone(r);
  copy.rows[0]!.grounds![1]!.push('path2');
  assert.equal(issuedConsensus(copy, history, x), false);
});
test('Two plausible positions do not overrule a third missing path. Reuse neither an old answer nor partial coverage', () => {
  const result = compareContinuations(
    history,
    ['one', 'two', 'three'],
    [x, y],
    [a, b, view('three', [y], ['path3'])],
  )!;
  assert.deepEqual(result.common, []);
  assert.deepEqual(result.rows[0]!.veto, ['three']);
  assert.equal(result.rows[0]!.question?.id, 'C15');
  assert.equal(issuedConsensus(result, history, x), false);
  for (const r of [
    together(a),
    together(a, a),
    together(a, { ...b, history: 'another' }),
    together(a, view('two', ['else'])),
    compareContinuations(history, ['one', 'two'], [x, x], [a, b]),
    compareContinuations(history, ['one', 'two'], [x, y], [a, b], ['absent']),
  ])
    assert.equal(r, undefined);
  assert.deepEqual(together(a, view('two', []))?.common, []);
});
test('A first move can leave a solution on both sides but hide which continuation is required', () => {
  const effects: Scene['offers'][number]['effects'][] = [
    [[0], [0]],
    [[1], [0]],
    [[0], [1]],
  ];
  const scene: Scene = {
    ink: [2, 7],
    capacity: [1, 1],
    values: [0, 0],
    energy: 2,
    offers: effects.map((effects, i) => ({ effects, box: [i * 2, 0, i * 2 + 1, 1] })),
  };
  const { viability, chosen } = rankChoices(scene, freshBelief(), 'adaptive', 2, 'real');
  assert.ok(viability);
  assert.deepEqual(viability.rows[0]!.support, ['0', '1']);
  assert.equal(viability.rows[0]!.question?.id, 'C15');
  assert.equal(viability.rows[0]!.policy, false);
  assert.equal(viability.rows[0]!.admitted, false);
  assert.equal(chosen.wins, 2);
  assert.ok(chosen.informative);
  assert.ok(viability.rows[chosen.index]!.admitted);
  assert.equal(viability.history, 'real');
  const tied = {
    ...scene,
    offers: scene.offers.map((t) => ({ ...t, effects: [t.effects[0], t.effects[0]] as typeof t.effects })),
  };
  const same = rankChoices(tied, freshBelief(), 'adaptive', 2, 'tied');
  assert.ok(same.viability?.common.length);
  assert.ok(same.viability?.rows.every((r) => !r.question));
});
test('C15 is attributed to an actual issued command, never a projected suffix or a control targeting a different cell', () => {
  const at = (n: number) => ({
    level_epoch: 1,
    levels_completed: 0,
    observation_ref: n === 1 ? history : 'after',
    revision: n,
  });
  for (const [command, index, actual, count] of [
    [x, 0, x, 1],
    [y, 0, y, 0],
    [x, 1, x, 0],
    [x, 0, y, 0],
  ] as const) {
    const proofs = new VoiceProofs();
    proofs.release(
      { order: 1, level: 1, index, revision: 1, at: history, family: 'positions', command },
      [],
      undefined,
      undefined,
      together(a, b),
    );
    assert.equal(proofs.report().length, 0);
    proofs.settle(at(1), at(2), actual, index);
    const { counts, executed, decisive } = relationImpact([], [], proofs.report());
    assert.equal(counts.C15.executed, count);
    assert.equal(executed, count);
    assert.equal(decisive, 0);
  }
});
