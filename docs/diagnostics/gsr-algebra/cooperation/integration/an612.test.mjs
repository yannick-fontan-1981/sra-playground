import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { clocks, holds, complete, induceFinish } from '../../../../../src/gsa/finish-programs.mjs';
import { GoalController } from '../../../../../src/gsa/goal-controller.mjs';
import { assignments, instantiate, ProgramPolicy } from '../../../../../src/gsa/program-transfer.mjs';
test('AN601 duration and interruptions reset on the last anchor', () => {
  const a = clocks([0, 0, 2], 1),
    b = clocks([0, 0, 2, 0], 1);
  assert.ok(holds(['burst/0/2', 'since/0/2', 'age/0/2'], a));
  assert.ok(holds(['!burst/0/2', '!since/0/2', 'age/0/1', 'count/0/3'], b));
  assert.ok(!clocks([], 1).has('used/0'));
});
test('AN602 contradictory evidence cannot certify a terminal rule', () => {
  const g = { i: 2, path: [0, 1], pass: true };
  const r = induceFinish([g, { ...g, pass: false }], 2);
  assert.deepEqual(r.clauses, []);
  assert.deepEqual(complete(r, [0, 1], 1), []);
  assert.equal(induceFinish([{ ...g, pass: false }], 2), null);
});
test('AN603 plan completion checks projected order, forbidden routes and remaining budget', () => {
  const r = { i: 2, clauses: [['since/0/1']], seeds: [[0, 1]], negatives: [] };
  assert.equal(complete(r, [1, 0], 1).length, 0);
  assert.deepEqual(complete(r, [1, 0], 2)[0].path, [1, 2]);
  assert.equal(complete(r, [1, 0], 2, { avoid: ['1/0/1/2'] }).length, 0);
});
test('AN604 first gesture without decision evidence is recorded before revision', () => {
  const g = new GoalController(
    [{ pass: true, events: [{ state: 'a', after: 'b', status: [1, 1, 'WIN'], i: 1, pass: true }] }],
    { origin: { digest: 'a' }, results: [] },
    [],
    'hybrid',
  );
  const e = { i: 0, state: 'a', after: 'c', pass: false };
  g.observe(null, null, e, [e]);
  assert.equal(g.local.rows.at(-1).decision.kind, 'opening');
  assert.deepEqual(g.local.rows.at(-1).path, []);
});
test('AN606 all novel terminal pairs fail when the terminal is removed, compare alternate finishes', () => {
  for (const g of unpack('AN606')) {
    assert.equal(g.controls.at(-1).drop, false);
    assert.ok(g.controls.at(-1).other.every((t) => !t.pass));
  }
});
test('AN607 binds distinct roles by effect and type, never to the same control', () => {
  const x = { type: 'direction', features: [0] },
    y = { type: 'direction', features: [1] };
  const r = assignments([0, 1], [x, y], [y, x]);
  assert.deepEqual(r[0].map, { 0: 1, 1: 0 });
  assert.ok(!assignments([0, 1], [x, y], [x]).length);
  assert.ok(!assignments([0], [x], [{ ...x, type: 'point' }]).length);
});
test('AN608 no target or held out source, including indirect action templates', () => {
  const { records, sources } = unpack('AN608');
  assert.equal(records.length, 137);
  assert.ok(sources.every((s) => s.split === 'development'));
  for (const g of records) assert.ok(g.programs.every((p) => p.fold !== g.fold));
  const s = sources[0];
  assert.deepEqual(instantiate([s], s.fold, s.controls), []);
  assert.deepEqual(instantiate([{ ...s, split: 'validation' }], -1, s.controls), []);
});
test('AN609 a failed transition invalidates a continuation', () => {
  const p = { seq: [0, 1, 2], fold: 1, cost: 0, need: ['order/0/1'] };
  const agent = new ProgramPolicy([p], 'free');
  const s = { colors: new Map() };
  const r = agent.decide([0], 'b', [0, 1, 2], [{ i: 1, mean: 1, spread: 0 }], 0, [
    { i: 0, state: 'a', after: 'b' },
  ]);
  assert.deepEqual(r.plan, [1, 2]);
  agent.observe(s, s, { state: 'b', after: 'b' });
  assert.ok(!agent.active && agent.failed.has(p));
});
test('AN610-612 ceiling, common histories and exact native replay coverage', async () => {
  await import('./an612.mjs');
  const report = read('AN612.json');
  assert.equal(report.alternatives.revise.tests, 34);
  assert.equal(report.alternatives.revise.newEnd, report.edits.length);
  assert.equal(report.campaigns.AN610.amplitude.games, 11);
});
