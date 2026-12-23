import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { basis, context } from '../../../../../src/gsa/intervention-effects.mjs';
import { contactGoal, coverageGoal, reached } from '../../../../../src/gsa/regressed-goals.mjs';
const dataset = new Map(unpack('AN505').map((g) => [g.code, g.blocks])),
  features = new Map(unpack('AN510').map((g) => [g.code, g.blocks]));
const rows = [];
for (const j of [0, 1, 2])
  for (const { code, split, branches } of unpack('AN574-' + j)) {
    // Only the first hypothesis, without looking at its outcome.
    const run = branches.backward.find((t) => t.events.some((e) => e.goal));
    if (!run) continue;
    const t = run.events.findIndex((e) => e.goal);
    const { goal, state } = run.events[t];
    if (goal.kind === 'pass') continue;
    const prefix = run.events.slice(0, t).map((e) => e.i);
    const s = await start(code, 1),
      startPoint = await follow(s, prefix);
    assert.equal(digest(startPoint.b), state);
    const bases = dataset.get(code).map(basis);
    const block = context(bases, state, prefix),
      frame = startPoint.b.frame;
    const allowed = s.commands.flatMap((c, i) => (startPoint.b.availableActionIds.includes(c.id) ? [i] : []));
    const target =
      goal.kind === 'completion'
        ? coverageGoal(block, scene(frame), allowed, 8 - t, new Set())
        : contactGoal(frame, features.get(code)[bases.indexOf(block)].rows, allowed, 8 - t, new Set());
    assert.deepEqual(target.route, goal.route);
    const route = target.route;
    const n = goal.margin.find((r) => r[0] === route[0])[1];
    const candidate = goal.margin
      .filter((r) => r[0] !== route[0])
      .sort((x, y) => Math.abs(n - x[1]) - Math.abs(n - y[1]) || x[3] - y[3])[0];
    if (!candidate) continue;
    const outcome = async (path) => {
      const r = await follow(s, prefix.concat(path));
      assert.equal(r.edges[t].before, state);
      return {
        n: r.edges[t].n,
        pass: r.pass,
        remaining: r.valid && r.edges.length === t + route.length ? reached(target, r.b.frame) : null,
        complete: r.edges.length === t + route.length,
        calls: r.edges.length,
        digest: digest(r.b),
      };
    };
    const chosen = await outcome(route),
      control = await outcome(route.with(0, candidate[0]));
    const again = await outcome(route);
    assert.deepEqual(again, chosen);
    rows.push({
      code,
      split,
      prefix,
      route,
      other: candidate[0],
      kind: goal.kind,
      expectedEqual: n === candidate[1],
      actualEqual: chosen.n !== null && chosen.n === control.n,
      chosen,
      control,
    });
  }
function summary(a) {
  const valid = a.filter((r) => r.chosen.remaining != null && r.control.remaining != null);
  return {
    n: a.length,
    multi: a.filter((r) => r.route.length > 1).length,
    valid: valid.length,
    preferred: valid.filter((r) => r.chosen.remaining).length,
    control: valid.filter((r) => r.control.remaining).length,
    added: valid.filter((r) => r.chosen.remaining && !r.control.remaining).length,
    lost: valid.filter((r) => r.control.remaining && !r.chosen.remaining).length,
    won: a.filter((r) => r.chosen.pass).map((r) => r.code),
    alternative: a.filter((r) => r.control.pass).map((r) => r.code),
  };
}
const total = summary(rows),
  equal = summary(rows.filter((r) => r.actualEqual)),
  multi = summary(rows.filter((r) => r.route.length > 1));
publish('AN575.json', { total, equal, multi, rows });
console.log(JSON.stringify({ total, equal }));
