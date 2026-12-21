import { read, publish } from './an316-io.mjs';
import { policy, execute } from '../../../../../src/gsa/contingent-plan.mjs';
import { chooseHistory } from '../../../../../src/gsa/history-choice.mjs';
import assert from 'node:assert/strict';
const fixture = (sign) => ({
  start: {
    look: sign,
    walk: 'waypoint',
    shortA: sign === 'east' ? 'goal' : 'trap',
    shortB: sign === 'west' ? 'goal' : 'trap',
  },
  east: { shortA: 'goal' },
  west: { shortB: 'goal' },
  waypoint: { walk: 'corner' },
  corner: { walk: 'goal' },
});
const models = ['east', 'west'].map(fixture);
const plan = policy(models, 'start', 'goal', 3),
  direct = policy(models, 'start', 'goal', 3, { sense: false });
const live = models.map((m) => execute(plan, 'start', 'goal', (state, a) => m[state][a]));
const decline = policy(
  models.map((m) => ({ ...m, start: { ...m.start, near: 'goal' } })),
  'start',
  'goal',
  3,
);
assert.equal(decline.action, 'near');
assert.equal(plan.cost, 2);
assert.equal(direct.cost, 3);
assert.ok(live.every((l) => l.reached));
assert.equal(policy(models, 'start', 'goal', 1), null);
const trials = [];
for (const fitted of read('AN389.json').laws) {
  const source = read('AN388.json').result.find((t) => t.code === fitted.code);
  const { receipts } = read('AN390.json').results.find((t) => t.code === fitted.code);
  if (fitted.best.length !== 1) continue;
  const lag = fitted.best[0].lag;
  const options = [lag - 1, lag, lag + 1].map((d, i) => ({
    name: 'x' + i,
    model: 'm' + i,
    lag: d,
    available: source.single.some((s) => s.lag === d && s.context === 1 && s.matched > 0),
  }));
  const evidence = source.suffixes
    .filter((s) => s.observed != null && [lag - 1, lag].includes(s.length))
    .map((s) => ({ length: s.length, effect: s.observed !== s.context ? 'change' : 'keep' }));
  const answer = chooseHistory(evidence, options);
  const replaced = answer.calls.map((id) => [id, chooseHistory(evidence, options, 'change', id).action]);
  const matched = receipts.filter(
    (r, i) => i % 2 === 0 && r.observed != null && receipts[i + 1].observed != null,
  );
  const target = options.find((o) => o.name === answer.action);
  const reached = matched.filter(
    (r) => r.substitutions.includes(target?.lag) && r.observed !== r.context && r.observed === r.expected,
  ).length;
  trials.push({
    code: fitted.code,
    answer,
    replaced,
    matched: matched.length,
    reached,
    scope: 'conditional two-history contrast only',
  });
}
const old = read('AN306-register.json');
const called = new Set(trials.flatMap((t) => t.answer.calls));
const ports = new Set([
  'domain',
  'T',
  'G',
  'B',
  'Modèle',
  'Observé',
  'Défini',
  'Permis',
  'Appel',
  'Requis',
  'Fourni',
]);
const contracts = old.contracts.map((c) => ({
  id: c.id,
  prior: c.gap,
  method: c.method,
  status: called.has(c.id)
    ? 'executed in experiment'
    : c.gap === 'routing'
      ? 'unrouted'
      : c.gap === 'binding'
        ? 'open'
        : 'historical',
  missing: c.inputs.filter((p) => !p.optional && !ports.has(p.role)).map((p) => p.role),
}));
const modules = old.modules.map((m) => ({
  name: m.name,
  previousGames: m.games,
  matching: contracts.filter((c) => called.has(c.id) && c.method.split('.')[0] === m.name).map((c) => c.id),
}));
assert.equal(contracts.length, 443);
assert.equal(modules.length, 57);
publish('AN393.json', { plan, direct, live, decline, trials, contracts, modules });
console.log(JSON.stringify(trials).slice(0, 490));
