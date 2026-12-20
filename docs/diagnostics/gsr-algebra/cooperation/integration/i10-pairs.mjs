// Feedback on whole policies after the first common decision. Never count later votes as independent trials.
import { methodEffects } from '../../../../../src/sic/algebra/method-effect.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import ledger from './I9-training.json' with { type: 'json' };
import { digest } from './i4-memory.mjs';
const [input, out] = process.argv.slice(2);
const { source, games, paired } = JSON.parse(readFileSync(input));
const version = 'credit-or-level-cost/v1';
const samples = [],
  comparisons = [];
for (const game of games) {
  const { code, first, changed, active: a, reference: b } = game;
  if (!changed) continue;
  const [ref, alt] = first;
  assert(ref.level === alt.level && ref.source === alt.source && alt.cmd !== ref.cmd);
  const i = alt.level - 1,
    sameStart = game.sameStarts[i];
  const pivot = paired.find((p) => p.code === code && p.compared);
  const grant = a.attempts.find((v) => v.n === changed);
  const cost = game.costs.map((side) => side[i]);
  const won = [a, b].map((s) => s.credits > i);
  const alternative = sameStart && won.every(Boolean);
  const comparable = !!pivot && sameStart && !game.timed;
  const result = {
    code,
    level: i + 1,
    n: changed,
    from: ref.cmd,
    to: alt.cmd,
    cost,
    won,
    alternative,
    comparable,
    timed: game.timed,
    delta: game.delta,
  };
  comparisons.push(result);
  if (!comparable) continue;
  const prefix = digest([source, alt.source, changed, ledger.index[code]]);
  const receipt = digest([source, a.hashes[2], b.hashes[2], changed]);
  const attempts = ['transfer', 'baseline'].map((method, j) => ({
    method,
    length: won[j] ? cost[j] : null,
    expanded: 1,
  }));
  samples.push({
    code,
    group: ledger.groups[ledger.index[code]],
    prefix,
    receipt,
    role: 'goal',
    facts: { expected: grant.prior, conflict: grant.conflict ? 'yes' : 'no' },
    version,
    attempts,
    limit: 1,
  });
}
const recalls = samples.map((target) => {
  const history = samples.filter((s) => s.group !== target.group).map(({ code, ...s }) => s);
  const estimate = methodEffects(history, version);
  const run = (when) =>
    estimate({
      role: 'goal',
      when,
      baseline: 'baseline',
      alternative: 'transfer',
      minGroups: 2,
      budget: 4096,
      limit: 1,
    });
  return { code: target.code, specific: run(target.facts), general: run({}) };
});
const count = (fn) => comparisons.filter(fn).length;
const summary = {
  games: games.length,
  changed: comparisons.length,
  comparable: samples.length,
  alternative: count((r) => r.alternative),
  faster: count((r) => r.alternative && r.cost[0] < r.cost[1]),
  slower: count((r) => r.alternative && r.cost[0] > r.cost[1]),
  firstWon: count((r) => r.won[0] && !r.won[1]),
  firstLost: count((r) => !r.won[0] && r.won[1]),
  preferences: recalls.filter((r) => r.specific.status === 'prefer').length,
};
console.log(summary);
writeFileSync(
  out + '.json',
  JSON.stringify({ source, version, summary, comparisons, samples, recalls }, null, 2) + '\n',
);
const rows = [
  [
    'game',
    'level',
    'step',
    'from',
    'to',
    'active_actions',
    'reference_actions',
    'both_won',
    'comparable',
    'timed',
    'total_delta',
  ],
  ...comparisons.map((c) => [
    c.code,
    c.level,
    c.n,
    c.from,
    c.to,
    ...c.cost,
    c.alternative,
    c.comparable,
    c.timed,
    c.delta,
  ]),
];
writeFileSync(out + '.csv', rows.map((r) => r.join(',')).join('\n') + '\n');
