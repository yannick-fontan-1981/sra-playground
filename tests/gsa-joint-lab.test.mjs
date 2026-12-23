import assert from 'node:assert/strict';
import test from 'node:test';
import { jointMove, connect, initial } from '../src/gsa/joint-lab.mjs';

const pin = (k, tab = true) => ({ k, tab, style: 'pin' });
const fork = (k, tab = true) => ({ k, tab, style: 'fork' });
const field = () => ({
  w: 12,
  n: 1,
  size: 2,
  deltas: [-12, 12, -1, 1],
  walk: new Set(
    Array.from({ length: 144 }, (_, i) => i).filter((p) => p > 12 && p < 132 && p % 12 && p % 12 !== 11),
  ),
  fixtures: new Map(),
  turns: new Map(),
  actors: [52, 41],
  boxes: [53, 64],
  forms: [[fork(1), pin(12)], [pin(12)], [fork(-1, false), pin(-12, false)], [pin(-12, false)]],
  active: 0,
  inks: [4, 10],
  goals: [
    { p: 56, ink: 4 },
    { p: 67, ink: 10 },
  ],
  effort: [2, 1],
});
test('An operator can push and carry at the same time when the entire connected team fits', () => {
  const m = field(),
    s = initial(m);
  const plan = connect(m, s, 3);
  assert.deepEqual(
    plan.map((e) => e.d),
    [4, 4, 4],
  );
  assert.deepEqual(plan.at(-1).to.p, [55, 44, 56, 67]);
  assert.equal(connect(m, s, 2), undefined);
  m.walk.delete(65);
  assert.equal(jointMove(m, s, 4), undefined);
});
test('A free release separates a fork but leaves a perpendicular pin engaged', () => {
  const m = field(),
    s = initial(m);
  assert.deepEqual(jointMove(m, s, 3).p, [51, 41, 53, 63]);
  s.p[1] -= 12;
  assert.equal(jointMove(m, s, 4), undefined);
  s.p[1] += 12;
  s.f[1][1] = 5;
  assert.equal(jointMove(m, s, 4), undefined);
});
test('One command changes all occupied stations and preserves the other faces', () => {
  const m = field();
  m.actors = [37, 33];
  m.forms[0] = [fork(1)];
  m.fixtures.set(37, pin(-12));
  m.turns.set(33, true);
  const s = initial(m),
    out = jointMove(m, s, 5);
  assert.deepEqual(out.f.slice(0, 2), [
    [6, 0, 0, 5],
    [0, 0, 6, 0],
  ]);
  assert.deepEqual(s.f[0], [0, 0, 0, 5]);
});
test('A bent interlock can enter along its free axis. A straight insertion is rejected', () => {
  const m = field();
  m.actors = [42, 26];
  m.forms = [[{ k: -1, tab: false, style: 'down' }], []];
  m.boxes = [53];
  m.forms[2] = [{ k: 1, tab: true, style: 'down' }];
  m.effort = [1];
  const s = initial(m),
    latched = jointMove(m, s, 2);
  assert.deepEqual(jointMove(m, latched, 4).p, [55, 26, 54]);
  assert.deepEqual(jointMove(m, latched, 1).p, s.p);
  assert.equal(jointMove(m, { ...s, p: [55, 26, 53] }, 3), undefined);
});
