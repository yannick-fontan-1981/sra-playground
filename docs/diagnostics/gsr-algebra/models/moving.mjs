// Same public observations as the laboratory. Here an experiment also moves
// the token. A wall forbids an input under every policy. No reset or undo.
import { laws, move } from '../universe-01/universe.mjs';
import { investigate, infer } from '../../../../src/sic/algebra/discovery.ts';
import { predict } from '../../../../src/sic/algebra/conditions.ts';
import { contingentPlan } from '../../../../src/sic/algebra/contingent.ts';
import { forecastAlternatives, reviewAlternatives } from '../../../../src/sic/algebra/alternatives.ts';
import { readFileSync, writeFileSync } from 'node:fs';
const { cards } = JSON.parse(
  readFileSync(new URL('../universe-01/official-replay.json', import.meta.url), 'utf8'),
);
const inputs = cards.filter((c) => Object.values(c.features).reduce((a, b) => a + b, 0) % 2 === 0);
const key = (p) => p.join(',');
const distance = ([a, b], [c, d]) => Math.abs(a - c) + Math.abs(b - d);
const inside = ([x, y]) => Math.abs(x) <= 1 && Math.abs(y) <= 1;
function observe(law) {
  const observations = [];
  for (let n = 0; n < 4; n++) {
    const { id } = investigate({ controls: cards, observations });
    const from = observations.at(-1)?.to ?? [0, 0];
    observations.push({
      id,
      from,
      to: move(
        law,
        cards.find((c) => c.id === id),
        from,
      ),
      source: 's' + n,
    });
  }
  return observations;
}
function attempt(law, models, goal, method, budget, history) {
  const events = history.slice();
  let state = [0, 0],
    source = 's3',
    live = models.map((_, i) => String(i));
  const subject = key(goal);
  const forecast = () =>
    new Map(
      inputs.map((c) => [
        c.id,
        predict(models, c.features).answers.map((a) =>
          a.outcome === undefined ? null : JSON.parse(a.outcome),
        ),
      ]),
    );
  let forecasts = forecast();
  const available = () => inputs.map((c) => c.id);
  function project(p, m, id) {
    const delta = forecasts.get(id)[Number(m)];
    if (!delta) return;
    const next = [p[0] + delta[0], p[1] + delta[1]];
    if (inside(next)) return { state: next, value: key(next) };
  }
  const path = [];
  for (let n = 0; n < budget; n++) {
    const q = {
      source,
      subject,
      models: live,
      start: state,
      key,
      available,
      project,
      achieved: (p) => key(p) === subject,
      remaining: budget - n,
      limit: 10000,
    };
    let plan;
    if (['contingent', 'repair', 'explore'].includes(method)) {
      const tree = contingentPlan(q);
      if (tree?.status === 'plan') plan = tree.choice.forecasts;
      else if (method !== 'explore' || tree?.status !== 'no-plan')
        return { status: tree?.status ?? 'invalid', path };
    }
    if (!plan) {
      const options = available()
        .map((input) => {
          const p = forecastAlternatives(
            { source, subject, input },
            live,
            (m) => project(state, m, input)?.value ?? null,
          );
          if (p.unknown.length) return;
          const costs = live.map((m) => distance(project(state, m, input).state, goal));
          return { p, worst: Math.max(...costs), sum: costs.reduce((a, b) => a + b, 0) };
        })
        .filter(Boolean);
      options.sort((a, b) =>
        method === 'information'
          ? a.p.worstRemaining - b.p.worstRemaining || a.worst - b.worst || a.sum - b.sum
          : a.worst - b.worst || a.sum - b.sum || a.p.worstRemaining - b.p.worstRemaining,
      );
      plan = options[0]?.p;
      if (!plan) return { status: 'no-plan', path };
    }
    const after = 'turn-' + n,
      actual = move(
        law,
        inputs.find((c) => c.id === plan.input),
        state,
      );
    path.push([plan.input, key(actual)]);
    if (!inside(actual)) return { status: 'wall', path };
    const verdict = reviewAlternatives(plan, {
      source,
      subject,
      input: plan.input,
      after,
      value: key(actual),
    });
    if (key(actual) === subject) return { status: 'reached', path };
    events.push({ source: after, id: plan.input, from: state, to: actual });
    if (verdict.outside) {
      if (!['repair', 'explore', 'greedy-repair'].includes(method)) return { status: 'outside', path };
      models = infer({ controls: cards, observations: events });
      if (!models.length) return { status: 'outside', path };
      forecasts = forecast();
      live = models.map((_, i) => String(i));
    } else live = verdict.compatible;
    state = actual;
    source = after;
  }
  return { status: 'budget', path };
}
const stats = {},
  differences = {};
for (const [index, law] of laws.entries()) {
  const history = observe(law),
    models = infer({ controls: cards, observations: history });
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++) {
      if (!(x || y)) continue;
      const goal = [x, y],
        budget = Math.abs(x) + Math.abs(y) + 2;
      const row = { index, goal, budget };
      for (const method of ['distance', 'information', 'contingent', 'repair', 'greedy-repair', 'explore']) {
        const result = attempt(law, models, goal, method, budget, history);
        const counts = ((stats[models.length] ??= {})[method] ??= {});
        counts[result.status] = (counts[result.status] ?? 0) + 1;
        row[method] = result;
      }
      if (
        new Set(
          [row.distance, row.information, row.contingent, row.repair, row['greedy-repair'], row.explore].map(
            (t) => t.status,
          ),
        ).size !== 1
      ) {
        const label = [
          row.distance,
          row.information,
          row.contingent,
          row.repair,
          row['greedy-repair'],
          row.explore,
        ]
          .map((t) => t.status)
          .join('/');
        differences[label] ??= row;
      }
    }
}
console.log(JSON.stringify(stats));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ stats, differences }, null, 2) + '\n');
