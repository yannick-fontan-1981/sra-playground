import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { forecastWindow } from '../../../../../src/gsa/event-windows.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const s = read('AN430-score.json');
assert.equal(s.model, hash(read('AN402.json')));
const add = (a, f) => a.reduce((n, x) => n + Number(f(x)), 0);
const extra = unpack('AN426').map(({ code, trials }) => {
  const { winner } = read('AN411.json').results.find((r) => r.code === code);
  const past = unpack('AN406').find((r) => r.code === code).trials;
  const known = new Set(past.filter((t) => t.same).map((t) => t.events.at(-1).scene));
  const scores = {};
  for (const key of ['prior', 'local', 'forecast']) {
    scores[key] = {
      brier: add(trials, (t) => (t.early[key] - Number(t.same)) ** 2) / trials.length,
      correct: add(trials, (t) => t.early[key] >= 0.5 === t.same),
      positive: add(trials, (t) => t.early[key] >= 0.5),
      tp: add(trials, (t) => t.early[key] >= 0.5 && t.same),
    };
  }
  const forecast = (t) => (known.has(t.events.at(-1)?.scene) ? forecastWindow(winner, t.events) : null);
  return {
    code,
    n: trials.length,
    returns: add(trials, (t) => t.same),
    exact: add(trials, (t) => !!(forecast(t) && t.actual && equal(forecast(t), t.actual))),
    fullyTracked: add(trials, (t) => t.early.unknown === 0),
    scores,
  };
});
const rivals = unpack('AN406').map(({ code, trials }) => {
  const { ties } = read('AN411.json').results.find((r) => r.code === code);
  const heldout = unpack('AN426').find((t) => t.code === code).trials;
  const rows = [...trials.filter((t) => ['probe', 'shift'].includes(t.kind)), ...heldout].filter(
    (r) => r.actual,
  );
  const comparisons = ties.map((rule) => {
    const misses = [],
      unknown = [];
    for (const t of rows) {
      const v = forecastWindow(rule, t.events);
      if (!v) unknown.push(t.sig);
      else if (!equal(v, t.actual)) misses.push(t.sig);
    }
    return { rule, misses, unknown, correct: rows.length - misses.length - unknown.length };
  });
  const survivors = comparisons.filter((t) => t.correct === rows.length).map((t) => t.rule);
  console.log('rivals', rows.length, survivors.length, comparisons.map((r) => r.correct).join('/'));
  return { code, n: rows.length, survivors, comparisons };
});
const { games } = unpack('AN430-score');
const panel = games.map(({ code, fold, split, n, mobile, arms, calls, levels }) => ({
  code,
  fold,
  split,
  n,
  mobile,
  calls,
  levels: levels.map(({ level, n, arms }) => [
    level,
    n,
    arms.B.total,
    arms.H.total,
    arms.H.good,
    arms.H.bad,
    arms.H.mobile - arms.B.mobile,
  ]),
  local: arms.B.total,
  combined: arms.H.total,
  delta: arms.H.net,
  good: arms.H.good,
  bad: arms.H.bad,
  movement: arms.H.mobile - arms.B.mobile,
}));
const { B, H, border } = s.reserved.arms;
const gate = {
  accuracy: H.total > B.total,
  movement: H.mobile > B.mobile,
  reference: H.total >= border.total && H.mobile >= border.mobile,
  coverage: games.length === 137 && s.total.n === add(panel, (t) => t.n),
  families: s.reserved.improved >= 2,
  noNetLoss: s.reserved.worse === 0,
  nativeGoal: false,
};
assert.equal(Object.values(gate).every(Boolean), false);
const scan = read('AN419.json'),
  marginal = scan.minus.map((r) => ({
    fold: r.exclude,
    impact: scan.direct.hits - r.hits,
    movement: scan.direct.mobile - r.mobile,
  }));
const n = read('AN397-observations.json');
const stats = Object.fromEntries(
  Object.keys(n.summary[0].stats).map((k) => [k, add(n.summary, (r) => r.stats[k])]),
);
const summary = {
  rivals,
  games: games.length,
  actions: add(read('AN397-fresh.json').games, (t) => t.actions),
  raw: n.total,
  stats,
  novel: s.total.n,
  extra,
  gate,
  marginal,
  active: false,
  nativeWins: null,
  alternatives: null,
  credits: null,
  levelColumns: ['level', 'n', 'B', 'H', 'good', 'bad', 'movementDelta'],
  panel,
};
publish('AN432.json', summary);
console.log(JSON.stringify(extra[0].scores));
console.log(
  summary.actions,
  JSON.stringify(stats),
  extra[0].n,
  extra[0].returns,
  extra[0].exact,
  extra[0].fullyTracked,
);
console.log(
  panel
    .filter((g) => g.good || g.bad)
    .map((g) => [g.code, g.good, g.bad, g.movement].join('/'))
    .join(' '),
);
