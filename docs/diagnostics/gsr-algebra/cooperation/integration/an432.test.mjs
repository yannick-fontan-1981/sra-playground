import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { decide, training, inspect } from '../../../../../src/gsa/applicability.mjs';
import { Review, discriminate, predict } from '../../../../../src/gsa/conditional-family.mjs';
import { Beliefs } from '../../../../../src/gsa/revisable-world.mjs';
import { SceneReturn } from '../../../../../src/gsa/scene-return.mjs';
import { forecastWindow } from '../../../../../src/gsa/event-windows.mjs';
const { model, cross } = read('AN402.json');
test('AN397-405: outcomes and reserved groups are rejected at the boundary', () => {
  const { archive, pool } = unpack('AN399');
  assert.throws(() => training(archive, pool), /reserved/);
  const g = archive.find((g) => g.rows.some((t) => t.candidates.length));
  const { actual, ...x } = g.rows.find((r) => r.candidates.length);
  assert.throws(() => decide(model, { ...x, actual }, pool), /invalid/);
  const c = x.candidates[0],
    m = pool[c.key];
  const r = decide(model, { ...x, candidates: [c] }, { [c.key]: { ...m, roles: [...m.roles].reverse() } });
  assert.deepEqual(r.H, x.B);
  assert.equal(r.first.leaf.missing, 'binding');
  assert.equal(inspect(model.tree, {}).missing, model.tree.test);
  assert.ok([model, ...cross].every((m) => !m.interrupted && m.probes <= 4096));
  const b = read('AN405.json').reserved;
  assert.deepEqual([b.calls, b.arms.D.good, b.arms.D.bad], [305, 35, 157]);
});
test('AN406-414: no result fabricated for an unobserved impulse, no oracle scene in the early forecast', () => {
  const spec = read('AN411.json').results[0].winner;
  assert.equal(forecastWindow(spec, [{ point: false, v: null }]), null);
  const { trials } = unpack('AN406')[0],
    data = trials.filter((t) => !t.duplicate && !t.invalid);
  const j = Math.max(...read('AN411.json').results[0].influential),
    sim = new SceneReturn(data, j);
  for (const t of unpack('AN426')[0].trials) {
    assert.ok(!trials.some((r) => r.sig === t.sig));
    assert.deepEqual(sim.estimate(t.events.at(-j - 1).scene, t.commands.slice(-j)), t.early);
  }
});
test('AN415-426: counterevidence survives restart and remains local', () => {
  const r = new Review();
  const record = (branch, origin, value) => r.record({ branch, origin, value });
  record('a', 'a', 1);
  record('b', 'a', 1);
  record('a', 'b', -1);
  for (let i = 0; i < 10; i++) record('a', 'c', 1);
  const other = new Review(r.log);
  assert.ok(!other.permits('a') && other.permits('b'));
  const g = new Beliefs(unpack('AN423').log);
  assert.ok(g.explain('child/1').valid);
  const spec = read('AN414.json').tasks[0].selected;
  assert.equal(predict(spec, { anchor: false, bound: true, events: [] }), null);
  assert.equal(discriminate([spec, spec], [{ anchor: true, bound: true, events: [] }]), null);
});
test('AN427-432: qualifications are separate and all games accounted for', () => {
  const { paths, contracts, log, controls } = read('AN429.json');
  assert.equal(paths.length, 28);
  assert.equal(contracts.length, 443);
  assert.ok(log.every((t) => t.reached));
  assert.ok(Object.values(controls).every((c) => c.plan.action !== 'measure'));
  const b = read('AN430-score.json'),
    { games } = unpack('AN430-score');
  assert.equal(new Set(games.map((g) => g.code)).size, 137);
  assert.equal(new Set(games.map((g) => g.fold)).size, 80);
  assert.equal(
    b.total.n,
    games.reduce((s, g) => s + g.n, 0),
  );
  assert.equal(b.reserved.n, b.splits.validation.n + b.splits.confirmation.n);
  assert.equal(b.forecastQualified, false);
});
