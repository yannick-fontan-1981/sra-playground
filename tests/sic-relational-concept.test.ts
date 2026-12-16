import test from 'node:test';
import assert from 'node:assert/strict';
import { agrees, inventRelation, relations } from '../src/sic/algebra/relational-concept.ts';
import { recoverSurfaces, type SurfaceProof } from '../src/sic/motion-surface.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import type { MotionScene } from '../src/sic/visible-motion-experiments.ts';
import type { RelayModel, RelayState } from '../src/sic/observed-relay-plan.ts';

const parts = { center: [1], outline: [0, 2] };
const example = (source: string, patch: number[], outcome: boolean, ref = [3, 4, 3]) => ({
  source,
  facts: relations(patch, ref, parts),
  outcome,
});
const observed = [
  example('liquid', [7, 7, 7], false),
  example('cargo', [3, 4, 3], false),
  example('converted', [3, 7, 3], true),
];

test('a conjunction separates three observations and transfers to new tokens', () => {
  const models = inventRelation(observed)!;
  assert.ok(models.length > 1 && models.every((m) => m.keys.length === 2));
  for (const e of observed) assert.ok(agrees(models, e));
  assert.ok(agrees(models, example('new', [8, 2, 8], true, [8, 5, 8])));
  assert.ok(!agrees(models, example('partial', [8, 2, 0], true, [8, 5, 8])));
  assert.ok(!agrees(models, example('missing', [], true)));
  assert.equal(inventRelation([...observed, example('refuted', [3, 2, 3], false)]), undefined);
  assert.equal(inventRelation(observed.slice(0, 2)), undefined);
});

test('an extra example distinguishes two previously equivalent definitions', () => {
  const partial = example('partial', [3, 7, 2], false);
  const refined = inventRelation([...observed, partial])!;
  assert.ok(agrees(refined, partial));
  assert.ok(agrees(refined, example('other', [3, 0, 3], true)));
  assert.ok(!agrees(refined, example('other', [3, 4, 3], true)));
});

test('a transferred surface needs corroboration, the right medium and an unambiguous drawing', () => {
  const motif = [3, 3, 3, 3, 4, 3, 3, 3, 3],
    mask = [1, 3, 4, 5, 7],
    patch = [7, 3, 7, 3, 7, 3, 7, 3, 7];
  const facts = (v: number[]) =>
    relations(v, motif, { center: [4], outline: [1, 3, 5, 7], background: [0, 2, 6, 8] });
  const models = inventRelation(
    [patch, motif, Array(9).fill(7)].map((p, i) => ({
      facts: facts(p),
      source: 'obs' + i,
      outcome: i === 0,
    })),
  )!;
  const proof: SurfaceProof = {
    appearance: JSON.stringify(patch.map(String)),
    medium: '7',
    input: 'shift',
    before: 'a',
    after: 'b',
    concept: { models, confirmations: ['c', 'd'] },
  };
  const o = { available_action_refs: ['shift'], observation_ref: 'current' } as NativeObservation;
  function read(pixels: number[], medium = 7, confirmed = true) {
    const scene = {
      tiles: new Map([
        ['4,4', { pixels }],
        ['5,4', { uniform: true, pixels: Array(9).fill(medium) }],
      ]),
    } as unknown as MotionScene;
    const model = { floor: new Set(), water: new Set([261]) } as RelayModel;
    const state: RelayState = { supports: [], actors: [], loads: [], reflectors: [] };
    const result = recoverSurfaces(
      { ...proof, concept: { models, confirmations: confirmed ? ['c', 'd'] : [] } },
      scene,
      model,
      state,
      o,
      { motif, mask },
    );
    assert.equal(model.water.has(260), !!result);
    assert.equal(state.supports.length, Number(!!result));
    return result;
  }
  assert.deepEqual(read(patch)?.pending, [260]);
  assert.deepEqual(read([9, 3, 9, 3, 9, 3, 9, 3, 9])?.pending, [260]);
  assert.equal(read(patch, 7, false), undefined);
  assert.equal(read(patch, 2), undefined);
  assert.equal(read(motif), undefined);
  assert.equal(read([7, 3, 7, 3, 7, 8, 7, 3, 7]), undefined);
});
