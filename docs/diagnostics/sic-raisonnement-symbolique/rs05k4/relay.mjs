import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relaySingleSteps } from '../../../../src/sic/observed-relay-plan.ts';
import { viableSuffix } from '../../../../src/sic/inner-voice-viability.ts';
import { estimer } from '../rs04/ss11/chercher.mjs';

// Borrow only the public inverse distance field of the previous pilot.
// Charge its construction separately and never use its route as input.
const hook = registerHooks({
  load(url, ctx, next) {
    const result = next(url, ctx);
    if (url.endsWith('/ss10/recherche.mjs')) {
      const token = 'trace.extractions = 0;';
      assert.equal(String(result.source).split(token).length, 2);
      result.source = String(result.source).replace(token, 'return rank;');
    }
    return result;
  },
});
const { chercher: prepare } = await import('../rs04/ss10/recherche.mjs');
hook.deregister();
const records = [];
for (const code of ['SS10', 'SS11']) {
  const { m, start, plans, order, hash } = JSON.parse(
    readFileSync(new URL(code + '.json', import.meta.url)),
    (_, v) => (v?.set ? new Set(v.set) : v?.map && Array.isArray(v.map) ? new Map(v.map) : v),
  );
  const initial = { z: start, i: m.activeActor };
  const goals = ({ z }) => m.goals.every((g) => z.actors.includes(g));
  const key = ({ z, i }) => JSON.stringify([z.actors, z.reflectors, z.loads, z.supports, z.subjects, i]);
  const stats = {};
  const guided = order
    ? prepare(m, start, order, 160, stats)
    : (z) => Math.min(...plans.map((p) => estimer(m, z, p)));
  const free = order ? prepare(m, start, undefined, 160, {}) : (z) => estimer(m, z, []);
  const run = (mode, gestures, nodes, width = order ? 128 : 192) => {
    const view = {
      goal: goals,
      key,
      rank: ({ z, i }) => (mode === 'free' ? free : guided)(z, i),
      expand: function* ({ z, i }) {
        for (const t of relaySingleSteps(m, z)) {
          if (
            order &&
            mode === 'guided' &&
            t.after.supports.length > z.supports.length &&
            !t.after.supports.includes(order[z.supports.length])
          )
            continue;
          yield {
            after: { z: t.after, i: t.actor },
            cost: 1 + Number(i !== t.actor),
            command: [t.actor, t.action],
          };
        }
      },
    };
    const result = viableSuffix(initial, view, { gestures, nodes, width });
    const { path, ...summary } = result;
    const commands = [];
    let current = initial;
    for (const e of path) {
      const [actor, action] = e.command;
      const match = relaySingleSteps(m, current.z).find(
        (t) => t.actor === actor && t.action === action && key({ z: t.after, i: t.actor }) === key(e.after),
      );
      assert.ok(match);
      if (current.i !== actor) commands.push(['select', actor]);
      commands.push([actor, action]);
      current = e.after;
    }
    if (path.length) {
      assert.ok(goals(current));
      assert.equal(commands.length, result.cost);
    }
    const row = {
      mode,
      gestures,
      nodes,
      width,
      ...summary,
      chargedStates: summary.expanded + (mode === 'guided' ? (stats.projections ?? 0) : 0),
      first: commands[0],
      digest: commands.length
        ? createHash('sha256').update(JSON.stringify(commands)).digest('hex')
        : undefined,
    };
    return row;
  };
  const cap = order ? 160 : 240;
  const full = run('guided', cap, 50000);
  const scenarios = [full, run('free', cap, 50000), run('guided', cap, 0)];
  if (order) {
    scenarios.push(run('guided', 150, 50000));
    // Compare with a wider unassisted search, charged the entire
    // preprocessing allowance of the guided search.
    scenarios.push(run('free', cap, 50000 + stats.projections, 2048));
  }
  if (full.status === 'witness') {
    const limited = run('guided', cap, full.expanded - 1);
    assert.equal(limited.status, 'truncated');
    scenarios.push(limited);
  }
  records.push({ code, hash, preparation: stats.projections ?? 0, scenarios });
}
console.log(JSON.stringify(records, null, 2));
