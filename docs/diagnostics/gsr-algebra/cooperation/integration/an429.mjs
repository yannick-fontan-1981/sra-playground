import { read, publish } from './an316-io.mjs';
import { investigate } from '../../../../../src/gsa/goal-investigation.mjs';
import { execute } from '../../../../../src/gsa/contingent-plan.mjs';
import { questionFor } from '../../../../../src/gsa/world-contrast.mjs';
import { scenes } from '../../../../../src/gsa/world-families.mjs';
import { predict } from '../../../../../src/gsa/conditional-family.mjs';
import assert from 'node:assert/strict';
const registry = read('AN306-register.json');
const ids = Object.keys(read('AN297.json').coherences).sort();
const { tasks } = read('AN414.json');
const pair = tasks.slice(0, 2);
const challenge = pair
  .flatMap((t) => t.log)
  .map((e) => e.probe)
  .find((p) => new Set(pair.map((t) => predict(t.selected, p).join())).size > 1);
const observed = pair.map((t) => predict(t.selected, challenge).join());
function trial(family, outcomes, goal = 'goal', blocked = false, omit = null, detour = 3) {
  const labels = [family.yes, family.no];
  const actions = labels.map((name, i) => ({ name, available: !blocked || i === 0 }));
  const hypotheses = outcomes.map((outcome, i) => ({
    id: 'm' + i,
    outcome,
    effects: Object.fromEntries(
      actions.map((a, j) => [a.name, goal === 'shared' ? goal : i === j ? goal : 'stuck']),
    ),
  }));
  return investigate(hypotheses, actions, goal, 3, { omit, detour });
}
const paths = ids.map((id) => {
  const q = questionFor({ id, ready: true });
  const families = q.alternatives.map((k) => {
    const f = scenes[k];
    const bench = trial(f, [f.expected, f.rival]);
    return { k, question: f.question, role: f.subject, goal: f.object, continuation: bench.plan };
  });
  return { id, families };
});
const example = scenes.condition;
const run = trial(example, observed);
const calls = [...new Set(run.answers.flatMap(([, a]) => a.calls))];
const controls = {
  cheap: trial(example, observed, 'goal', false, null, 2),
  shared: trial(example, observed, 'shared'),
  unavailable: trial(example, observed, 'goal', true),
  aliased: trial(example, ['same', 'same']),
};
const ablations = calls.map((id) => {
  const { plan, answers } = trial(example, observed, 'goal', false, id);
  return { id, plan, decisions: answers.map(([, r]) => r.action), changed: plan.action !== run.plan.action };
});
const log = run.worlds.map((w) => execute(run.plan, 'start', 'goal', (s, a) => w[s][a]));
assert.equal(run.plan.action, 'measure');
assert.equal(run.direct.cost, 3);
assert.ok(log.every((e) => e.reached && e.log.length === 2));
assert.ok(Object.values(controls).every((t) => t.plan.action !== 'measure'));
const eligible = new Set(run.answers.flatMap(([, a]) => a.eligible));
const contracts = registry.contracts.map(({ id, method }) => ({
  id,
  method,
  eligible: eligible.has(id),
  called: calls.includes(id),
  changed: ablations.some((t) => t.id === id && t.changed),
}));
assert.equal(contracts.length, 443);
assert.equal(ids.length, 28);
publish('AN429.json', {
  scope: 'constructed two-world continuations only',
  challenge,
  observed,
  paths,
  contracts,
  run,
  controls,
  ablations,
  log,
});
console.log(
  'contracts',
  eligible.size,
  calls,
  ablations.map((t) => t.changed),
  paths.length,
  paths.flatMap((p) => p.families).length,
);
