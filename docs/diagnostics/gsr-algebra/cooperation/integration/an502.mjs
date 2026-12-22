import { start, step, digest, comparable } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { trainGate } from '../../../../../src/gsa/phase-gate.mjs';
import { timingPlans, objectiveTable } from '../../../../../src/gsa/phase-schedule.mjs';
import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
const fresh = process.argv.includes('--fresh'),
  tag = fresh ? 'AN504-new' : 'AN502';
const past = fresh ? unpack('AN502') : [];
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
  // the recorded next event. The immediate probe is new. Track overlaps after delays.
  const tasks = [];
  let s;
  if (fresh && trials.some((t) => t.events.some((e) => target(e.before, e.u)))) {
    const forbidden = new Set([...known].filter((x) => x.length >= 10).map((x) => x.slice(0, 10)));
    for (const t of past.filter((r) => r.code === code)) {
      const p = t.history.join('');
      for (let a = 0; a <= 3; a++)
        for (const u of [0, 1]) {
          const path = p + String(1 - t.probe).repeat(a) + u;
          if (path.length >= 10) forbidden.add(path.slice(0, 10));
        }
    }
    s = await start(code, 1);
    for (let seed = 0; seed < 9 && tasks.length < 6; seed++) {
      const length = 10 + (seed % 4);
      const history = Array.from({ length }, (_, i) => parseInt(hash(['AN504', seed, i])[0], 16) % 2);
      const prefix = history.slice(0, 10).join('');
      if (forbidden.has(prefix)) continue;
      forbidden.add(prefix);
      const first = await s.run(s.commands[ids[history[0]]]);
      let b = first.end,
        valid = true;
      for (const u of history.slice(1)) {
        if (!comparable(s.b, b) || !b.availableActionIds.includes(s.commands[ids[u]].id)) {
          valid = false;
          break;
        }
        b = await step(first.d, s.commands[ids[u]]);
      }
      if (!valid || !comparable(s.b, b)) continue;
      const before = digest(b);
      for (const probe of [seed % 2, 1 - (seed % 2)]) {
        const goal = target(before, probe);
        if (!goal || !ids.every((i) => b.availableActionIds.includes(s.commands[i].id))) continue;
        tasks.push({ before, goal, history, probe, plans: timingPlans(model, before, history, probe) });
        break;
      }
    }
  }
  if (!fresh)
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
  s ??= await start(code, 1);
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
publish(tag + '.json', {
  digest: store(tag, records),
  total,
  byGame: [...Map.groupBy(records, (r) => r.code)].map(([code, a]) => ({ code, ...count(a) })),
});
console.log(JSON.stringify(total));
