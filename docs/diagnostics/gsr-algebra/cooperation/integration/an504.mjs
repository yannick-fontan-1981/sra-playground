import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const sum = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
function timing(name) {
  const tasks = unpack(name);
  const result = {
    tasks: tasks.length,
    games: new Set(tasks.map((t) => t.code)).size,
    families: new Set(tasks.map((t) => t.fold)).size,
    replayed: sum(tasks, (t) => !!t.outcomes[t.plans.gated]?.replayed),
    gained: sum(tasks, (t) => t.scores.gated.hit && !t.scores.public.hit),
    lost: sum(tasks, (t) => !t.scores.gated.hit && t.scores.public.hit),
    specificGained: sum(tasks, (t) => t.scores.gated.specific && !t.scores.public.specific),
    waiting: sum(tasks, (t) => t.plans.gated),
    fixed: [0, 1, 2].map((i) => sum(tasks, (t) => !!t.outcomes[i]?.hit)),
  };
  // Uniform permutation within each game preserves the exact multiset
  // of planned waiting costs. An interrupted wait counts as a failure.
  const byGame = Map.groupBy(tasks, (t) => t.code);
  result.shuffled = sum([...byGame.values()], (a) =>
    sum(a, (t) => sum(a, (u) => !!t.outcomes[u.plans.gated]?.hit) / a.length),
  );
  result.unseen = tasks.filter((t) => t.outcomes.every((e) => !e.replayed)).length;
  return result;
}
const stats = read('AN501.json').total,
  models = read('AN499.json').rows;
const decisions = stats.details.filter((_, i) => models[i].guard.terms !== null);
const explicit = decisions.filter((t) => models.find((m) => m.code === t.code).guard.terms.length > 0);
const forecast = {
  eligible: decisions.map((t) => t.code),
  conditional: explicit.map((t) => t.code),
  conditionalGain: sum(explicit, (t) => t.all.gated - t.all.always),
  admittedGain: sum(decisions, (t) => t.all.gated - t.all.public),
  nonambiguousGain: stats.all.gated - stats.all.public - (stats.ambiguous.gated - stats.ambiguous.public),
  ambiguousGames: stats.details.filter((t) => t.ambiguous.n).length,
  ambiguousFamilies: new Set(stats.details.filter((t) => t.ambiguous.n).map((t) => t.fold)).size,
  minusConditions: sum(stats.details, (t) => (decisions.includes(t) ? t.all.always : t.all.public)),
};
const initial = timing('AN502'),
  fresh = timing('AN504-new');
assert.equal(fresh.replayed, 0);
const native = unpack('AN503');
const actionChange = native
  .filter(
    (t) => t.runs[t.delays.gated].steps.map((e) => e.i).join() !== t.runs[0].steps.map((e) => e.i).join(),
  )
  .map((t) => t.code);
publish('AN504.json', { forecast, initial, fresh, actionChange, playerUpdated: false });
console.log(JSON.stringify(forecast));
console.log(JSON.stringify(initial));
console.log(JSON.stringify(fresh));
console.log(actionChange.join(','));
