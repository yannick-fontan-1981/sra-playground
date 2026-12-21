import test from 'node:test';
import assert from 'node:assert/strict';
import { session, inventory, choose, assess } from '../../../../../src/gsa/live.mjs';
import { induce, reductionPlan } from '../../../../../src/gsa/synthesis.mjs';
import { induceProbe } from '../../../../../src/gsa/probe.mjs';
import { controller, replicatedControls } from '../../../../../src/gsa/controller.mjs';

test('443 contracts available, eligibility alone is not execution', () => {
  const s = session();
  assert.equal(new Set(inventory.map((x) => x.id)).size, 443);
  assert.throws(() => s.rows('R01', { G: [['goal']] }));
  s.rows('F08', { Pos: [['a']], Neg: [['a']] });
  assert.deepEqual(s.receipt().calls, ['F08']);
  assert(s.receipt().eligible.includes('E05'));
});
test('missing prerequisite, inadmissible alternative, competing predictions', () => {
  const a = { id: 'a', effect: 'advance', needs: ['proof'], have: [], for: ['h', 'k'], against: [], cost: 1 };
  const b = { ...a, id: 'b', have: ['proof'], against: ['r'] };
  const s = session();
  assert.equal(choose(s, 'event', [a, { ...b, effect: 'miss' }]), undefined);
  assert.equal(choose(s, 'event', [a, b]), b);
  assert.deepEqual(s.receipt().fired.sort(), ['C13', 'C15']);
});
for (const [color, offset, scale] of [
  [1, 0, 1],
  [8, 3, 2],
  [4, 7, 3],
]) {
  test('unseen ink, translation, size ' + scale, () => {
    const click = (x) => ({ action_ref: 'ACTION6', data: { x: x + offset, y: 0 } });
    const run = session(),
      rows = [[...Array(offset).fill(0), color + 2, color, color + 1]];
    const b = { rows, o: { observation_ref: 's' }, inputs: [click(1), click(2)] };
    const history = [0, 1, 2].map((i) => ({
      features: [color + i, 1, 1],
      source: 'before' + i,
      effect: i ? 'still' : 'change',
    }));
    assert.deepEqual(induceProbe(run, b, history, click(0)).c, click(1));
    assert(run.receipt().fired.includes('C24'));
    assert.equal(induceProbe(run, b, [...history, { ...history[0], effect: 'still' }], click(0)), undefined);
    const exemplar = { shape: 'raw', scaledShape: 'L', color };
    const rotated = { ...exemplar, shape: 'resized' + scale, color: color + 2 };
    const model = induce({ previous: [exemplar] }, [rotated, { shape: 'other', scaledShape: 'I', color }]);
    assert.deepEqual(model.find((p) => p.name === 'previous/scaledShape/0/1').hits, [rotated]);
    const k = (i) => JSON.stringify([i + offset, scale]);
    const state = {
      cells: new Set([k(0), k(1), k(2)]),
      bodies: new Map([
        [k(0), 1],
        [k(1), 2],
      ]),
    };
    assert.equal(reductionPlan(state, 0).length, 0);
    assert.deepEqual(reductionPlan(state, 1)[0][0].to, [offset + 2, scale]);
  });
}
test('conflict keeps contextual effect separate and boundary clears past observations', async () => {
  const s = session(),
    h = [
      { command: 'c', source: 'i', effect: 'still' },
      { command: 'c', source: 'j', effect: 'change' },
    ];
  assert.deepEqual(assess(s, h, 'c', 'i'), { effect: 'still', conflict: true, model: 'state', support: 1 });
  const ctl = controller(true),
    b = { o: { frame_hash: 's' } },
    p = { command: { action_ref: 'ACTION2' }, rule: 'existing' };
  for (let round = 0; round < 2; round++) {
    ctl.boundary();
    await ctl.propose(b, false);
    assert.equal(ctl.arbitrate(b, p).trace.expected, undefined);
    ctl.feedback(b, p, b, false);
    await ctl.propose(b, false);
    assert.equal(ctl.arbitrate(b, p).trace.expected, 'still');
    ctl.feedback(b, p, b, false);
  }
});

test('distinct commands and distinct sources required, repeated evidence is not independent', () => {
  const sample = (command, source) => ({ command, source, effect: 'change', features: [1, 2, 3] });
  const h = [sample('a', 'x'), sample('a', 'y'), sample('b', 'z')];
  assert.equal(replicatedControls(session(), h.concat(sample('b', 'z'))), false);
  assert.equal(replicatedControls(session(), h.concat(sample('b', 'y'))), true);
});
test('same feasible candidates with and without ranking', () => {
  const a = { id: 'x', for: ['one'], against: [], cost: 1, effect: 'advance', needs: [], have: [] };
  const b = { ...a, id: 'y', for: ['one', 'two'] };
  assert.equal(choose(session(false), 's', [a, b]), a);
  assert.equal(choose(session(true), 's', [a, b]), b);
});

test('confirmed controls need no pointing coordinates', () => {
  const history = ['left', 'left', 'right', 'right'].map((command, i) => ({
    command,
    source: 's' + i,
    effect: 'change',
  }));
  assert(replicatedControls(session(), history));
  assert(!replicatedControls(session(), history, false));
});
