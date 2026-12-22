import { start, step, digest, comparable } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { trainGate } from '../../../../../src/gsa/phase-gate.mjs';
import { timingPlans, objectiveTable } from '../../../../../src/gsa/phase-schedule.mjs';
import assert from 'node:assert/strict';
const reference = unpack('AN501'),
  old = unpack('AN489'),
  prior = unpack('AN490'),
  records = [];
const sources = unpack('AN487');
for (const [j, g] of sources.entries()) {
  const { trials, ids, code, fold, split } = g;
  const model = trainGate(trials, old[j].chosen),
    target = objectiveTable(trials);
  assert.equal(reference[j].code, code);
  const known = new Set([
    ...prior[j].schedules.flat().map((e) => e.id),
    ...reference[j].rows.map((e) => e.id),
  ]);
  for (const t of trials) {
    let h = '';
    for (const e of t.events) {
      h += e.u;
      known.add(h);
    }
  }
  // The public prefix is the only test input. Use the OTHER probe, never
  // the recorded next event. Both its outcome and the plan are unobserved.
  const tasks = [];
  for (const { id, before } of reference[j].rows) {
    const history = id.slice(0, -1).split('').map(Number),
      probe = 1 - Number(id.at(-1));
    if (history.length > 16 || known.has(history.join('') + probe)) continue;
    const goal = target(before, probe);
    if (!goal) continue;
    const plans = timingPlans(model, before, history, probe);
    tasks.push({ history, before, goal, probe, plans });
    if (tasks.length === 8) break;
  }
  if (!tasks.length) continue;
  const s = await start(code, 1);
  for (const task of tasks) {
    const { history, before, goal, probe, plans } = task;
    async function trace(path) {
      const { d, end } = await s.run(s.commands[ids[path[0]]]);
      let b = end;
      for (const u of path.slice(1)) b = await step(d, s.commands[ids[u]]);
      return { d, b };
    }
    let cursor = null;
    const outcomes = [];
    for (let delay = 0; delay < 3; delay++) {
      if (cursor && (digest(cursor) !== before || !comparable(s.b, cursor))) break;
      const path = history.concat(Array(delay).fill(1 - probe));
      const { d, b } = await trace(path);
      assert.equal(digest(b), before);
      const hit = digest(await step(d, s.commands[ids[probe]])) === goal;
      // Legacy dispatchers share one interpreter. Never resume a branch
      // after loading another one. Rebuild and verify each origin.
      const control = await trace(path);
      assert.equal(digest(control.b), before);
      cursor = await step(control.d, s.commands[ids[1 - probe]]);
      outcomes.push({
        hit,
        replayed: known.has(path.join('') + probe),
        alternative: digest(cursor) === goal,
      });
    }
    const scores = Object.fromEntries(
      Object.entries(plans).map(([k, n]) => {
        const r = outcomes[n];
        return [
          k,
          { hit: !!r?.hit, specific: !!r?.hit && !r.alternative, cost: Math.min(n + 1, outcomes.length) },
        ];
      }),
    );
    records.push({ code, fold, split, ...task, outcomes, scores });
  }
}
const count = (rows) => ({
  tasks: rows.length,
  possible: rows.filter((t) => t.outcomes.some((e) => e.hit)).length,
  specific: rows.filter((t) => t.outcomes.some((e) => e.hit && !e.alternative)).length,
  ...Object.fromEntries(
    ['public', 'old', 'gated', 'shifted'].map((k) => [
      k,
      {
        delays: rows.filter((t) => t.plans[k] > 0).length,
        hits: rows.filter((t) => t.scores[k].hit).length,
        specific: rows.filter((t) => t.scores[k].specific).length,
        cost: rows.reduce((s, t) => s + t.scores[k].cost, 0),
      },
    ]),
  ),
});
const total = count(records);
publish('AN502.json', {
  digest: store('AN502', records),
  total,
  byGame: [...Map.groupBy(records, (r) => r.code)].map(([code, a]) => ({ code, ...count(a) })),
});
console.log(JSON.stringify(total));
