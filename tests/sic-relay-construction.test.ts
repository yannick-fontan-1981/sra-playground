import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkConstruction, planConstruction } from '../src/sic/relay-construction.ts';
import { constructionOrders } from '../src/sic/relay-construction-order.ts';
import { deliveryGuide } from '../src/sic/relay-placement-costs.ts';
import { missingFloorForPair } from '../src/sic/inner-voice-passage.ts';
import { accessibleCells } from '../src/sic/relay-requirements.ts';
const moves = [1, -1, 64, -64].map((axis) => ({ action: 'walk' + axis, axis }));
const model = {
  floor: new Set([65, 66, 67, 69, 70, 129, 130, 131, 133, 134]),
  water: new Set([68, 132]),
  goals: [70, 134],
  plate: null,
  arms: [],
  gates: [],
  trigger: '',
  activeActor: 0,
  capacity: [2, 0],
  pull: [false, true],
  controls: [moves, moves],
  allowIntermediatePeerPush: true,
};
const proof = { source: 'visible', deposit: 'support', push: 'push', pull: 'pull' };
const pose = { actors: [65, 129], loads: [67], reflectors: [], supports: [] };
test('A pair of destinations can share a single missing junction, never a row boundary', () => {
  assert.equal(missingFloorForPair(new Set([1, 64, 66]), new Set([65]), 1, [64, 66]), 1);
  assert.equal(missingFloorForPair(new Set([63, 64, 65]), new Set(), 63, [64, 65]), Infinity);
  assert.equal(missingFloorForPair(new Set([1, 64, 65, 66]), new Set([65]), 1, [64, 66]), 0);
});
test('Exhaustive small grids agree with enumerating purchased cells', () => {
  const unknown = [1, 2, 64, 65, 66, 129];
  for (let i = 0; i < 3 ** unknown.length; i++) {
    const floor = new Set([0, 128, 130]),
      water = new Set<number>();
    for (const [j, p] of unknown.entries()) {
      const digit = Math.floor(i / 3 ** j) % 3;
      if (digit === 1) floor.add(p);
      if (digit === 2) water.add(p);
    }
    let best = Infinity;
    for (let bits = 0; bits < 2 ** water.size; bits++) {
      const supports = [...water].filter((_, i) => bits & (1 << i));
      if (supports.length >= best) continue;
      const room = accessibleCells(0, floor, new Set(), supports).reached;
      if (room.has(128) && room.has(130)) best = supports.length;
    }
    assert.equal(missingFloorForPair(floor, water, 0, [128, 130]), best, 'grid ' + i);
  }
});
test('Competing deliveries are ranked by price including two actual changes of actor', async () => {
  for (const loads of [
    [66, 131],
    [131, 66],
  ]) {
    const plan = await planConstruction(model, { ...pose, loads }, proof, 40);
    assert.ok(plan);
    const { reason: r, route } = plan;
    assert.deepEqual(r.construction.costs, [10, 12]);
    assert.deepEqual(r.rules, ['C04', 'C21', 'C28']);
    assert.equal(r.gestures, 10);
    assert.equal(route.length, 8);
    assert.equal(r.construction.steps[0]?.site, 132);
    assert.deepEqual(new Set(route.at(-1)!.after.actors), new Set(model.goals));
    assert.equal(await planConstruction(model, { ...pose, loads }, proof, 9), undefined);
  }
});
test('A real support is checked once before it can license the rest of the plan', async () => {
  const plan = await planConstruction(model, pose, proof, 12);
  assert.ok(plan);
  const t = plan.route.find((t) => t.after.supports.length > 0)!;
  const r = plan.reason;
  assert.equal(checkConstruction(r, t, undefined, 'a', 'b'), false);
  assert.equal(checkConstruction(r, t, t.before, 'a', 'b'), false);
  assert.equal(checkConstruction(r, t, { ...t.after, supports: [132] }, 'a', 'b'), false);
  assert.equal(checkConstruction(r, t, { ...t.after, loads: t.before.loads }, 'a', 'b'), false);
  assert.equal(checkConstruction(r, t, t.after, 'a', 'a'), false);
  assert.deepEqual(r.construction.receipts, []);
  assert.equal(checkConstruction(r, t, t.after, 'a', 'b'), true);
  assert.equal(checkConstruction(r, t, t.after, 'a', 'b'), false);
  assert.deepEqual(r.construction.receipts, [{ site: 68, before: 'a', after: 'b', remaining: 0 }]);
  const next = plan.route[plan.route.indexOf(t) + 1]!;
  assert.equal(checkConstruction(r, next, next.after, 'b', 'c'), true);
  assert.equal(checkConstruction(r, next, { ...next.after, supports: [] }, 'b', 'c'), false);
  assert.deepEqual(JSON.parse(JSON.stringify(r)), r);
});
test('Suspend for ambiguous roles, unsupported facts or a bounded search without a witness', async () => {
  for (const key of Object.keys(proof))
    assert.equal(await planConstruction(model, pose, { ...proof, [key]: '' }, 40), undefined);
  assert.equal(await constructionOrders({ ...model, pull: [true, true] }, pose, proof), undefined);
  assert.equal(await constructionOrders({ ...model, capacity: [2, 1] }, pose, proof), undefined);
  assert.equal(await constructionOrders(model, { ...pose, loads: [67, 67] }, proof), undefined);
  assert.equal(await constructionOrders({ ...model, goals: [70, 70] }, pose, proof), undefined);
  assert.equal((await constructionOrders(model, pose, proof, undefined, 1))?.truncated, true);
  const stop = new AbortController();
  stop.abort();
  assert.equal(
    await planConstruction(model, pose, proof, 40, { signal: stop.signal, yieldControl: async () => {} }),
    undefined,
  );
  assert.equal(await deliveryGuide(model, [68, 68]), undefined);
  assert.equal(
    await deliveryGuide({ ...model, floor: new Set(Array.from({ length: 201 }, (_, i) => 500 + i)) }, [68]),
    undefined,
  );
});
