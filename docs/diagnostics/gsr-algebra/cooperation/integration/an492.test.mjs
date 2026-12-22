import test from 'node:test';
import assert from 'node:assert/strict';
import { calibrated, rankRoles } from '../../../../../src/gsa/actor-response.mjs';
import {
  inventCycle,
  output,
  fitPhases,
  phase,
  predictPhase,
} from '../../../../../src/gsa/phase-invention.mjs';
import { schedule } from '../../../../../src/gsa/phase-choice.mjs';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const q = {
  role: 'x',
  limits: [
    [-8, -8],
    [8, 8],
  ],
};
const left = (a, b, other = false) =>
  calibrated(
    [q],
    other ? [q, { ...q, role: 'y' }] : [q],
    { id: 4 },
    [a, b].map((v, i) => ({ c: { id: i ? 3 : 1 }, actual: { x: v, y: v } })),
  );
test('AN481-483: discard shared drift, incompatible and unbound evidence', () => {
  assert.equal(left([0, -1], [0, -1]), null);
  assert.equal(left([0, -2], [-3, 0]), null);
  assert.equal(left(null, [-1, 0]), null);
  assert.throws(() => rankRoles([{ actual: [0, 0] }], {}), /future/);
});
test('AN484-486: transport rotation and scale, keep linked roles ambiguous', () => {
  assert.deepEqual(left([0, -2], [-2, 0]).v, [2, 0]);
  assert.deepEqual(left([2, 0], [0, -2]).v, [0, 2]);
  assert.equal(left([0, -2], [-2, 0], true).shared, true);
  assert.equal(left([0, -9], [-9, 0]), null);
});
test('AN486: no source family or frame overlap, probes excluded from held predictions', () => {
  for (const name of ['AN486', 'AN486-fifth']) {
    const models = read('AN481.json').models;
    for (const g of unpack(name)) {
      const model = models.find((m) => !m.folds.includes(g.fold));
      assert.ok(!model.scenes.includes(g.scene));
      assert.ok(g.probes.every((i) => g.estimates[i] === null));
    }
  }
});
test('AN487-489: infer transient and cycle, reject an unreplicated pattern', () => {
  const cycle = inventCycle([0, 0, 1, 0, 1, 0]);
  assert.deepEqual([cycle.start, cycle.period], [1, 2]);
  assert.equal(output(cycle, 100), 1);
  assert.equal(inventCycle([true, false]), null);
  assert.equal(phase([0, 1, 1, 0], 0, 'time'), 4);
  assert.equal(phase([0, 1, 1, 0], 0, 'local'), 2);
  assert.equal(phase([0, 1, 1, 0], 0, 'run'), 1);
  assert.throws(() => predictPhase({}, [], { after: 'response' }), /future/);
});
test('AN490: phase separates futures of identical public inputs without test labels', () => {
  const train = [0, 1].map((u) => ({
    events: [0, 1, 0, 1].map((change) => ({ before: 'same', u, change: !!change })),
  }));
  const m = fitPhases(train);
  assert.equal(predictPhase(m, [1], { before: 'same', u: 0 }).time, true);
  assert.equal(predictPhase(m, [1], { before: 'same', u: 0 }).local, false);
  assert.equal(schedule(m, 'local', 'same', [1], false), 1);
  const all = unpack('AN490');
  assert.equal(new Set(all.map((g) => g.code)).size, 137);
  for (const g of all) {
    const held = g.schedules.flat().filter((e) => !e.prior);
    assert.equal(new Set(held.map((e) => e.id)).size, held.length);
  }
});
test('AN491-492: equal caps, official progress, paired forks and distinct first divergences', () => {
  const rows = unpack('AN491');
  const probes = read('AN492-counterfactual.json').checks;
  for (const g of rows) {
    const { repeat, actor } = g.branches;
    assert.deepEqual(repeat.path.slice(0, 2), actor.path.slice(0, 2));
    for (const a of Object.values(g.branches)) {
      assert.ok(a.steps.length <= 8);
      if (a.pass) assert.ok(a.steps.at(-1).status[1] > 0);
    }
    if (actor.path.join() !== repeat.path.join()) {
      const c = probes.find((t) => t.code === g.code);
      assert.equal(c.chosen, actor.path[c.at]);
      assert.notEqual(c.chosen, c.base);
      assert.equal(c.trials[c.chosen].progress, actor.pass);
    }
  }
});
