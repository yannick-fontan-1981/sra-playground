import test from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid, encodeRoute } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { nativeLane } from '../src/gsa/transport/native-lane.ts';
import { fromCommands, readWitness, writeWitness, planChain } from '../src/gsa/transport/plan-witness.ts';
import { checkPlan, checkTree, compareCells, commute } from '../src/gsa/transport/plan-audit.ts';
import { FourSearch } from '../src/gsa/transport/plan-four.ts';
import { prepareFiles, fileReporter } from '../src/gsa/transport/interchange.ts';

const w = new World(
  readGrid(['#########', '#       #', '#@ $ .  #', '#  $ .  #', '#       #', '#########']),
  false,
);
const cfg = resolveOptions({
  strategy: 'fa2',
  nodes: 256,
  mem: 64,
  'plan4-festsink': 1,
  'plan4-replay-search': 100,
});
const commands = finish(nativeLane('full', w, { ...cfg, strategy: 'full' })).route.commands;
const steps = fromCommands(w, commands);

test('Forward solution converts to a reverse witness and each load is removed exactly once', () => {
  const normalized = JSON.parse(JSON.stringify(readWitness(w, writeWitness(w, steps))));
  assert.deepEqual(normalized, steps);
  assert.equal(steps[0].boxes.length, 2);
  assert.deepEqual(steps.at(-1).boxes, []);
  const { record, summary } = checkPlan(w, cfg, steps);
  assert.equal(record.steps, 2);
  assert.ok(record.search_expanded > 0);
  assert.ok(record.fest);
  assert.equal(summary.removals, 2);
  assert.equal(summary.atStart, true);
  const best = new FourSearch(w, cfg).step().best;
  const generated = planChain(best);
  const own = checkPlan(w, cfg, generated);
  assert.equal(own.record.first_miss, -1);
  assert.equal(own.record.first_out, -1);
  assert.throws(() => readWitness(w, writeWitness(w, steps).replace(/^W \d+/, 'W 99')), /width/);
});
test('Replay and histogram use actual scheduled states and count orphaned edges separately', () => {
  const tree = readWitness(w, writeWitness(w, steps, true), true);
  const r = checkTree(w, cfg, tree);
  assert.equal(r.dels, 2);
  const c = compareCells(w, cfg, tree);
  assert.equal(c.count, 2);
  assert.equal(
    c.cells.reduce((n, k) => n + k.ours, 0),
    c.nodes,
  );
  assert.equal(
    c.cells.reduce((n, k) => n + k.fest, 0),
    c.count,
  );
  assert.equal(c.overlap.length, 4);
  tree[1].parent = 99;
  assert.equal(checkTree(w, cfg, tree).missing.orphan, 2);
});
test('Commuting a removal is valid only before the first operation on the same load', () => {
  const last = steps[2];
  const offer = { ...last, remove: true };
  const reordered = commute(steps, 1, [offer]);
  assert.equal(reordered[1].from, last.from);
  assert.ok(!reordered[1].boxes.includes(last.from));
  assert.ok(steps[1].boxes.includes(last.from));
  assert.equal(commute(steps, 1, [{ ...offer, to: -1 }]), undefined);
  assert.equal(commute([steps[0], { ...last, remove: false }, last], 1, [offer]), undefined);
});
test('Witness file and solution replay reach the same report through the native lane', () => {
  const inputs = {
    source: encodeRoute(w.problem, commands),
    plan: writeWitness(w, steps),
    tree: writeWitness(w, steps, true),
  };
  const rows = [];
  const io = {
    read: (p) => inputs[p],
    append: (_, r) => rows.push(JSON.parse(r)),
    log: () => {},
    write: () => {},
  };
  function run(options) {
    const settings = { ...cfg, 'plan4-replay-out': 'report', ...options };
    const data = prepareFiles(w, settings, io);
    const out = finish(
      nativeLane('fa2', w, settings, { ...data, report: fileReporter(w, settings, io, data) }),
    );
    assert.equal(out.end, 'observed');
    assert.equal(out.route, undefined);
    return out.stats.details.audit;
  }
  const a = run({ 'plan4-replay': 'plan' }),
    b = run({ 'plan4-replay': '-', 'plan4-replay-sol': 'source' });
  assert.deepEqual(a, b);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], rows[1]);
  assert.equal(run({ 'plan4-cells': 'tree' }).count, 2);
  assert.equal(run({ 'plan4-fest-all': 'tree' }).dels, 2);
});
