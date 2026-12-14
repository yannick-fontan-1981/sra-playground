import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { planGuardedFerry, transportContinuations } from '../../../../src/sic/guarded-ferry.ts';
import { searchCoverageRoute } from '../../../../src/sic/coverage-route.ts';
import { priceContinuations } from '../../../../src/sic/shortest-continuation.ts';
const base = '69a074aab';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('?oracle')) {
      const file = new URL(url).pathname.split('/').at(-1);
      r.source = execFileSync('git', ['show', base + ':src/sic/' + file], { encoding: 'utf8' });
    }
    return r;
  },
});
const { planGuardedFerry: direct } = await import('../../../../src/sic/guarded-ferry.ts?oracle');
const { searchCoverageRoute: prior } = await import('../../../../src/sic/coverage-route.ts?oracle');
hook.deregister();
assert.notEqual(direct.toString(), planGuardedFerry.toString());
assert.notEqual(prior.toString(), searchCoverageRoute.toString());
const read = (p) => JSON.parse(readFileSync(p));
const src = process.argv[2];
function capture() {
  const r = read(src),
    m = read(new URL('../rs05m/proximity.json', import.meta.url)).receipt;
  assert.equal(r.trace, m.trace);
  assert.equal(r.actions, r.authority);
  assert.equal(r.actions, 167);
  assert.equal(r.levels, 6);
  assert.equal(r.reason, 'target_levels_completed');
  const { inputs, worlds, rows, issued, consumed } = r.transport;
  assert.equal(issued, consumed);
  assert.equal(issued, r.actions);
  const held = rows.map(({ ticket, actual, kind }) => [ticket.issued, ticket.ref, actual, kind]);
  assert.deepEqual(
    held,
    m.transport.rows.map(({ ticket, actual, kind }) => [ticket.issued, ticket.ref, actual, kind]),
  );
  const bounds = r.levelStats.map((l) => [l.actions, l.budget.actions, l.prefixHash]);
  return { trace: r.trace, bounds, inputs, worlds, held, actions: r.effects.map((e) => 'ACTION' + e[0]) };
}
const data = src ? capture() : read(new URL('scenes.json', import.meta.url));
if (src) {
  console.log(JSON.stringify(data));
  process.exit(0);
}
function transformed(s) {
  const point = ([x, y]) => [79 - x, 12 + y];
  const convert = (k) => point(k.split(',').map(Number)).join(',');
  const rename = (id) => 'new-' + id;
  const map = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => fn(k, v)));
  const { graph, model, cargo } = s.ferry;
  return {
    ...s,
    at: { ...s.at, actor: point(s.at.actor) },
    rejected: s.rejected.map((k) => {
      const [p, z, zs, i, act] = k.split('/');
      return [convert(p), z, zs, i, rename(act)].join('/');
    }),
    ferry: {
      ...s.ferry,
      graph: map(graph, (k, v) => [convert(k), map(v, (input, p) => [rename(input), point(p)])]),
      model: {
        interaction: rename(model.interaction),
        motion: map(model.motion, (k, [x, y]) => [rename(k), [-x, y]]),
      },
      cargo: cargo.map((c) => ({ centers: c.centers.map(point) })),
    },
  };
}
function evaluate(s, budget) {
  const model = transportContinuations(s);
  const path = planGuardedFerry(s, budget);
  assert.deepEqual(path, direct(s, budget));
  const rotated = planGuardedFerry(transformed(s), budget);
  assert.deepEqual(
    rotated?.map((t) => [t.input, t.role]),
    path?.map((t) => ['new-' + t.input, t.role]),
  );
  if (path) assert.deepEqual(planGuardedFerry(s, path.length - 1), null);
  const quotes = priceContinuations(s.at, model, { depth: budget, expanded: 30000 });
  const viable = quotes.filter((q) => q.path).sort((a, b) => a.path.length - b.path.length);
  assert.deepEqual(path, viable[0]?.path ?? null);
  const leg = path?.[0],
    take = path?.find((t) => t.role === 'take');
  const k = path?.indexOf(take);
  const risk = planGuardedFerry({ ...s, hazards: [] }, budget);
  const options = quotes.map(({ first, status, path }) => [first.input, first.role, path?.length ?? status]);
  return {
    decision: leg?.input,
    role: leg?.role,
    cost: path?.length,
    ties: viable.filter((v) => v.path.length === path?.length).length,
    freed: leg?.role === 'release' ? s.at.held : undefined,
    nextTake: take ? [k + 1, take.expect.held] : undefined,
    withoutRisk: risk?.[0].input,
    options,
  };
}
const rows = [];
for (const { ref, world, at, hazards, radius, rejected } of data.inputs) {
  const w = data.worlds[world];
  const s = {
    at,
    hazards,
    radius,
    rejected,
    ferry: {
      graph: w.graph,
      model: { motion: w.motion, interaction: w.interaction },
      pickup: w.pickup,
      cargo: w.centers.map((centers) => ({ centers })),
    },
  };
  const [, l, n] = ref.match(/:epoch:(\d+):revision:(\d+):/).map(Number);
  const offset = data.bounds.slice(0, l - 1).reduce((sum, [a]) => sum + a, 0);
  const budget = data.bounds[l - 1][1] - (n - offset - 1);
  const quote = evaluate(s, budget);
  const actual = data.actions[n - 1];
  rows.push({ n, ref, at, actual, ...quote });
}
let seed = 197;
function random(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed * 2 ** -32 * n);
}
let wins = 0,
  cases = 0;
for (let i = 0; i < 2500; i++) {
  const size = 3 + random(7),
    points = Array.from({ length: size }, (_, j) => [j, 0]);
  const graph = points.map(() =>
    Array.from({ length: random(5) }, (_, step) => ({
      step,
      point: points[random(size)],
      visits: random(4),
      uses: random(4),
      phase: random(2),
      first: random(7) === 0,
    })),
  );
  const edges = ([x], first, spent, phase) =>
    graph[x].filter((e) => (!e.first || first) && !(spent & e.uses) && (!phase || e.step !== 1));
  for (const limit of [2, 12, 300]) {
    const args = [points[0], points.at(-1), 0, 3, edges, limit, i % 2];
    const next = searchCoverageRoute(...args);
    assert.deepEqual(next, prior(...args));
    cases++;
    if (next) wins++;
  }
}
const held = rows.filter((x) => x.at.held !== null);
const summary = {
  scenes: rows.length,
  held: held.length,
  mismatch: rows.filter((r) => r.actual !== r.decision).map((r) => r.n),
  ties: rows.filter((r) => r.ties > 1).length,
  changedWithoutRisk: rows.filter((r) => r.withoutRisk !== r.decision).map((r) => r.n),
  temporary: held.filter((r) => r.at.bank === 0 && r.role === 'release').map((r) => r.n),
  cases,
  wins,
};
assert.equal(summary.scenes, 101);
assert.deepEqual(summary.mismatch, []);
assert.deepEqual(summary.temporary, [113, 155]);
for (const r of rows.filter((r) => summary.temporary.includes(r.n))) {
  assert.equal(r.cost, 13);
  assert.equal(r.ties, 1);
  assert.equal(r.nextTake[0], 2);
  assert.notEqual(r.freed, r.nextTake[1]);
  assert.equal(rows.find((x) => x.n === r.n + 1).role, 'take');
}
console.log(JSON.stringify({ base, summary, rows }, null, 2));
