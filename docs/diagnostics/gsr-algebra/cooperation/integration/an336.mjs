import { read, publish, games, examples } from './an316-io.mjs';
import { Beliefs, compareMeaning, AdaptiveMotion } from '../../../../../src/gsa/revisable-world.mjs';
import { equal, evaluate, fit, specialize, size, stop } from '../../../../../src/gsa/learn-motion.mjs';
import { measure } from '../../../../../src/gsa/observable-properties.mjs';
import assert from 'node:assert/strict';
const data = games(),
  { programs, groups } = read('AN318.json');
const rows = examples(data, 'development'),
  train = rows.filter((r) => r.fold % 4 !== 0),
  reserve = rows.filter((r) => r.fold % 4 === 0);
const proposal = read('AN324.json').found.ranked[0].tree;
const ids = groups.map((g) => g[0]);
const split = specialize(proposal, train, programs, ids);
const alternate = fit(train, programs, ids)[1];
const candidates = { parent: null, exception: proposal, split, reparent: alternate };
const trials = Object.entries(candidates).map(([name, tree]) => {
  const stats = evaluate(tree, programs, reserve);
  return {
    name,
    tree,
    cost: size(tree),
    net: stats.total,
    fail: stats.losses.length,
    accepted: stats.total > size(tree) && !stats.losses.length,
  };
});
const chosen =
  trials.filter((t) => t.accepted).sort((a, b) => b.net - b.cost - a.net + a.cost)[0]?.name ?? 'parent';

// Challenge empirical aliases using only development representatives and altered
// measurements. Such countermodels concern the expression language, not physics.
const probes = [];
for (let x = 1; x < 7; x++)
  for (let y = 1; y < 7; y++)
    for (let nx = 0; nx < 8; nx++)
      for (let w = 1; w <= 2; w++) {
        if (nx >= x && nx < x + w) continue;
        const t = { bbox: [x, y, x + w - 1, y], color: 1, step: [0, 0] },
          other = { bbox: [nx, y, nx, y], color: 2 };
        const grid = Array.from({ length: 8 }, () => Array(8).fill(0));
        grid[y][nx] = 2;
        grid[y].fill(1, x, x + w);
        const input = { actions: [{ id: 1 }], observations: [grid] };
        probes.push({
          key: [x, y, nx, w].join('/'),
          fields: measure(
            input,
            t,
            [-1, 0],
            2,
            new Map([
              [1, t],
              [2, other],
            ]),
          ),
        });
      }
let refutation;
for (const group of groups) {
  if (group.length < 2 || refutation) continue;
  for (const j of group.slice(1)) {
    const a = programs[group[0]],
      b = programs[j];
    if ([a, b].some((p) => p.op === 'read' || !p.a.startsWith('cell:'))) continue;
    const x = compareMeaning(a, b, probes);
    if (x.witness) {
      refutation = { a, b, example: probes.find((p) => p.key === x.witness) };
      break;
    }
  }
}
assert.ok(refutation);
const pred = programs[proposal.id];
const alias = { ...pred, a: pred.b, b: pred.a };
assert.ok(compareMeaning(pred, alias, []).merge);
const merged = new Beliefs();
merged.define('property', pred);
merged.define('alias', alias);
merged.justify('original', 'property', [], { source: proposal.id });
merged.justify('canonical', 'alias', ['property'], 'commutativity');
const mergeBefore = merged.explain('alias');
merged.apply({ kind: 'suspend', id: 'canonical' });
assert.ok(!merged.explain('alias').valid);
merged.apply({ kind: 'restore', id: 'canonical' });
assert.deepEqual(merged.explain('alias'), mergeBefore);

function stream(g, rule, adaptive) {
  const engine = new AdaptiveMotion(programs, rule, adaptive);
  let hits = 0,
    changed = 0,
    firstGain,
    firstLoss,
    retained;
  for (const r of g.rows) {
    const p = engine.forecast(r);
    const hit = equal(p.prediction, r.actual);
    hits += +hit;
    if (p.revise) {
      changed++;
      const detail = {
        key: r.key,
        step: r.i,
        scope: p.scope,
        prior: p.parent,
        prediction: p.prediction,
        actual: r.actual,
        proofs: engine.leaves.get(p.scope).evidence.slice(),
      };
      if (hit) firstGain ??= detail;
      if (gainOf(r, p) < 0) firstLoss ??= detail;
    } else if (hit && firstGain && r.fields) retained ??= r.key;
    engine.observe(r, p);
  }
  return { hits, changed, firstGain, firstLoss, retained, edits: engine.changes.length };
}
function gainOf(r, p) {
  return Number(equal(r.actual, p.prediction)) - Number(equal(r.actual, p.parent ? [0, 0] : r.step));
}
const scored = data
  .filter((g) => g.split === 'development')
  .map((g) => ({
    code: g.code,
    A: stream(g, null, false),
    B: stream(g, proposal, false),
    C: stream(g, null, true),
    D: stream(g, proposal, true),
  }));
const totals = Object.fromEntries(
  ['A', 'B', 'C', 'D'].map((k) => [k, scored.reduce((s, r) => s + r[k].hits, 0)]),
);
const example = scored.find((r) => r.D.firstGain && r.D.retained) ?? scored.find((r) => r.D.firstGain);
const ev = example.D.firstGain;
const model = new Beliefs(),
  evidence = ev.proofs.filter(([, d]) => d === 1);
const subject = model.define('object', { game: example.code, scope: ev.scope });
const parent = model.define('expected', { operation: ev.prior ? 'stay' : 'repeat', predicate: pred });
const child = model.define('exception', {
  scope: ev.scope,
  operation: ev.prior ? 'repeat' : 'stay',
  alternatives: ['context', 'hidden state'],
  missing: 'another independent trial',
});
model.justify('observed', subject, [], ev.key);
model.justify('induced', parent, [], 'AN324 candidate');
const before = model.explain(child);
for (const [key] of evidence) {
  const e = model.define(key, { source: key });
  model.justify('observation/' + key, e, [], key);
}
model.justify('local', child, [parent, subject, ...evidence.map(([key]) => key)], 'repeated discrepancy');
const after = model.explain(child);
const graph = model.graph();
const replay = new Beliefs(JSON.parse(JSON.stringify(model.log)));
const row = rows.find((r) => r.key === ev.key);
function reconstruct(graph) {
  const prior = stop(proposal, programs, row.fields);
  return prior !== graph.explain(child).valid ? [0, 0] : row.step;
}
assert.deepEqual(reconstruct(replay), ev.prediction);
replay.apply({ kind: 'suspend', id: 'observation/' + evidence[0][0] });
const withdrawn = reconstruct(replay);
assert.notDeepEqual(withdrawn, ev.prediction);
assert.ok(replay.explain(parent).valid);
// Alternating isolated contexts with the same observation and a changed response.
// A fresh receipt has a distinct key. No labels from the new law before forecast.
function continual(order, restartAt) {
  let pilot = new AdaptiveMotion(programs, null, true);
  const log = [];
  let i = 0;
  for (const [start, law, count] of order) {
    for (let n = 0; n < count; n++) {
      if (i === restartAt) {
        const restored = new AdaptiveMotion(programs, null, true);
        restored.leaves = new Map(JSON.parse(JSON.stringify([...pilot.leaves])));
        restored.seen = new Set([...pilot.seen]);
        pilot = restored;
      }
      const r = {
        start,
        key: 'event/' + i,
        id: 'component',
        fields: { 'base:still': true },
        step: [1, 0],
        i,
      };
      const issued = pilot.forecast(r);
      r.actual = law ? 'stop' : 'go';
      log.push({ start, expected: r.actual, issued: issued.prediction[0] ? 'go' : 'stop' });
      r.actual = law ? [0, 0] : [1, 0];
      pilot.observe(r, issued);
      pilot.observe(r, issued);
      i++;
    }
  }
  return log;
}
const order = [
  [0, true, 4],
  [1, false, 4],
  [0, true, 2],
  [0, false, 5],
];
const uninterrupted = continual(order, -1);
assert.deepEqual(uninterrupted, continual(order, 3));
assert.equal(uninterrupted[8].issued, 'stop');
assert.equal(uninterrupted.at(-1).issued, 'go');
const continualTest = { uninterrupted, otherOrder: continual([order[1], order[0], ...order.slice(2)], -1) };
publish('AN336.json', {
  continualTest,
  trials,
  chosen,
  hiddenState: 'unidentified on natural contrast',
  refutation,
  mergeBefore,
  totals,
  scored,
  example: {
    code: example.code,
    ev,
    before,
    after,
    log: model.log,
    graph: { nodes: graph.nodes.size, edges: graph.edges.length },
    withdrawn,
  },
});
console.log(totals, chosen, example.code, ev.step, ev.prediction, ev.actual);
