import { fit, plan, predict, examples } from '../../../../../src/gsa/method-learning.mjs';
import { commands, worlds } from './an724-world.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
// Same event alphabet, unknown reassignment of actuators. All branches receive
// the same single-step local probes. The blind planner sees no target predicate.
const terms = unpack('AN722').terms;
function play(step, choose) {
  const history = [];
  for (let k = 3; k > 0; k--) {
    const role = choose(history, k);
    const t = step(history, role);
    if (t.effect === 'credit') return true;
    history.push(t);
  }
  return false;
}
const results = [];
for (let seed = 0; seed < 96; seed++) {
  const { source, same, shift, different } = worlds('AN724/v1/' + seed);
  if (!different) continue;
  // Complete factorial source interventions. One trial of each command in the target.
  const demos = [];
  for (const a of commands)
    for (const b of commands)
      for (const c of commands) {
        const steps = [];
        for (const r of [a, b, c]) steps.push(source(steps, r));
        demos.push({ steps });
      }
  const rows = examples(demos),
    success = demos.find((d) => d.steps.at(-1).effect === 'credit');
  const probes = commands.map((r) => same([], r));
  assert.ok(probes.every((t) => t.effect !== 'credit'));
  const local = fit(examples(probes.map((t) => ({ steps: [t] }))), ['role']);
  const scores = {};
  for (const [name, grammar] of Object.entries({
    teacher: terms,
    one: ['role', 'effect/1'],
    role: ['role'],
    manual: ['role', 'effect/1', 'effect/2'],
    perturbed: terms,
    none: [],
  })) {
    const model = fit(rows, grammar);
    const select = (h, k) =>
      plan(local, h, commands, k, (hist, r) => {
        if (name === 'none') return 0;
        const input = name === 'perturbed' ? [...hist].reverse() : hist;
        return predict(model, input, r).credit ?? 0;
      }).role;
    scores[name] = [play(same, select), play(shift, select)];
  }
  const copy = (h) => success.steps[h.length].role;
  scores.copy = [play(same, copy), play(shift, copy)];
  results.push({ seed, scores });
}
const totals = Object.fromEntries(
  Object.keys(results[0].scores).map((k) => [
    k,
    [0, 1].map((i) => results.filter((t) => t.scores[k][i]).length),
  ]),
);
publish('AN724.json', { terms, totals, results });
console.log(results.length, JSON.stringify(totals));
