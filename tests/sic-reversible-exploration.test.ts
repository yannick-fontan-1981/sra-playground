import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewUndo, weighUndo } from '../src/sic/inner-voice-undo.ts';
import {
  assessExperiment,
  bindPreparedContrast,
  compareReturns,
  freshBelief,
  rankChoices,
  type Scene,
} from '../src/sic/conditional-choice.ts';
const option = (cost: number) => ({ wins: Number(Number.isFinite(cost)), cost });
const input = {
  available: true,
  sameEpisode: true,
  before: 'r1',
  after: 'r2',
  verdicts: { positive: 'confirmed', negative: 'contradicted' },
  keep: option(Infinity),
  restored: option(2),
  budget: 3,
};
test('undo must buy feasibility or a strict net saving after its own charge', () => {
  assert.equal(reviewUndo(input).decision, 'undo');
  assert.equal(reviewUndo({ ...input, budget: 2 }).decision, 'continue');
  assert.equal(weighUndo(option(3), option(2), 3).reason, 'tie');
  assert.equal(weighUndo(option(4), option(2), 5).reason, 'shorter');
  assert.equal(weighUndo(option(2), option(2), 5).undo, false);
  assert.equal(weighUndo(option(Infinity), option(Infinity), 5).undo, false);
});
test('a control, scope and an unambiguous observed comparison are indispensable', () => {
  for (const change of [
    { available: false },
    { sameEpisode: false },
    { after: 'r1' },
    { before: '' },
    { verdicts: { positive: 'confirmed', negative: 'confirmed' } },
    { verdicts: { positive: 'contradicted', negative: 'contradicted' } },
    { verdicts: { positive: 'confirmed', negative: 'suspended' } },
  ]) {
    const audit = reviewUndo({ ...input, ...change });
    assert.equal(audit.decision, 'continue');
    assert.equal(audit.verdicts.undo, 'suspended');
  }
});
const scene: Scene = {
  capacity: [1, 1, 1, 1],
  values: [0, 0, 0, 0],
  energy: 2,
  ink: [3, 6, 7, 8],
  offers: [
    [[0], [2, 3]],
    [[0, 1], [1]],
    [[2, 3], [2]],
    [[1], [0, 1]],
  ].map(([a, b], i) => ({
    box: [i * 3, 0, i * 3 + 2, 2],
    effects: [a!, b!],
  })),
};
test('a prepared experiment is rebound only on its measured scene and expected models', () => {
  const prior = freshBelief();
  const { chosen } = rankChoices(scene, prior, 'reversible', 4);
  const projection = chosen.projection!;
  const bind = (s: Scene) => bindPreparedContrast(s, prior, chosen.index, projection, 'now');
  assert.deepEqual(bind(scene), { ...projection, source: 'now' });
  assert.equal(bind({ ...scene, energy: 1 }), undefined);
  assert.equal(bind({ ...scene, offers: scene.offers.slice().reverse() }), undefined);
  assert.equal(bind({ ...scene, ink: scene.ink.slice().reverse() }), undefined);
  assert.equal(bind({ ...scene, values: [1, 0, 0, 0] }), undefined);
  const changed = { ...projection, readings: projection.readings!.slice().reverse() };
  assert.equal(bindPreparedContrast(scene, prior, chosen.index, changed, 'now'), undefined);
  assert.equal(bindPreparedContrast(scene, prior, chosen.index, projection, ''), undefined);
  assert.equal(bindPreparedContrast(scene, prior, chosen.index + 1, projection, 'now'), undefined);
});
test('two disjoint routes, no oracle, actual feedback is decisive and scoped', () => {
  const p = freshBelief();
  const { chosen } = rankChoices(scene, p, 'reversible', 4);
  assert.equal(chosen.wins, 2);
  assert.equal(chosen.undos, 1);
  assert.equal(rankChoices(scene, p).chosen.wins, 1);
  assert.equal(rankChoices(scene, p, 'reversible', 3).chosen.wins, 1);
  const effects = chosen.predictions.map((values) => ({
    ...scene,
    values,
    energy: 1,
    offers: scene.offers.filter((_, i) => i !== chosen.index),
  }));
  const evaluate = (next?: Scene) => assessExperiment(scene, chosen.index, p, next, 'a', 'b', 3, true, true);
  assert.deepEqual(effects.map((e) => evaluate(e).decision).sort(), ['continue', 'undo']);
  assert.equal(evaluate().decision, 'continue');
  assert.equal(evaluate({ ...effects[0]!, energy: 2 }).decision, 'continue');
  for (const [i, next] of effects.entries()) {
    const known = compareReturns(scene, chosen.index, p, next, 'a', 'b').belief!;
    assert.deepEqual(known.models, [i]);
    assert.equal(compareReturns(scene, chosen.index, known, effects[1 - i], 'c', 'd').belief, undefined);
  }
});
// Independent symbolic control. A one-way exit identifies a hidden gate.
// Distances come from traversing the graph. No cards, columns, energy cells or screen parser.
test('transfer of the arbitration to directed paths and multiple hypotheses', () => {
  const distance = (graph: Record<string, string[]>, from: string) => {
    const queue = [from],
      seen = new Set(queue);
    for (let n = 0; queue.length; n++) {
      for (const at of queue.splice(0)) {
        if (at === 'goal') return n;
        for (const neighbour of graph[at] ?? [])
          if (!seen.has(neighbour)) {
            seen.add(neighbour);
            queue.push(neighbour);
          }
      }
    }
    return Infinity;
  };
  const graph = { start: ['bridge'], bridge: ['goal'], near: ['goal'], far: ['p'], p: ['q'], q: ['bridge'] };
  for (const [signal, decision] of [
    ['near', 'continue'],
    ['far', 'undo'],
    ['trap', 'undo'],
  ] as const) {
    const verdicts = Object.fromEntries(
      ['near', 'far', 'trap'].map((id) => [id, id === signal ? 'confirmed' : 'contradicted']),
    );
    const audit = reviewUndo({
      ...input,
      budget: 6,
      verdicts,
      keep: option(distance(graph, signal)),
      restored: option(distance(graph, 'start')),
    });
    assert.equal(audit.model, signal);
    assert.equal(audit.decision, decision);
  }
});
