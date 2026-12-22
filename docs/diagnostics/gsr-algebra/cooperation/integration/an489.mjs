import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { fitPhases, selectPhase, predictPhase, tabulate } from '../../../../../src/gsa/phase-invention.mjs';
const sum = (a, f) => a.reduce((s, x) => s + Number(f(x)), 0);
const programs = ['seen', 'time', 'local', 'run', 'parity'];
const data = unpack('AN487').map((g) => {
  const constants = g.trials.slice(0, 2);
  const model = fitPhases(constants),
    table = tabulate(g.trials);
  const prefixes = new Set();
  function score(episodes) {
    const rows = [];
    for (const { events } of episodes) {
      const history = [];
      let last;
      for (const e of events) {
        const pred = predictPhase(model, history, { u: e.u, before: e.before }, last);
        const alias = table.get(e.before + '/' + e.u).every(Boolean);
        history.push(e.u);
        const id = history.join('');
        if (!prefixes.has(id)) rows.push({ id, alias, pred, y: e.change });
        prefixes.add(id);
        last = e.change;
      }
    }
    return rows;
  }
  score(constants);
  const train = score(g.trials.slice(2, 4));
  const chosen = selectPhase(model, train);
  const test = score(g.trials.slice(4));
  const signature = model.rules
    .map((r) => (!r ? 'unknown' : r.period > 1 ? 'cycle' : r.start ? 'threshold' : 'constant'))
    .sort()
    .join('/');
  const { code, split, fold } = g;
  return { code, split, fold, rules: model.rules, signature, chosen, train, test };
});
const records = [];
for (const g of data) {
  const byFold = Map.groupBy(
    data.filter((t) => t.fold !== g.fold && t.split === 'development' && t.signature === g.signature),
    (t) => t.fold,
  );
  const utility = programs.map((mode) => ({
    mode,
    gain: sum(
      [...byFold.values()],
      (items) =>
        sum(items, (t) => sum(t.train, (e) => Number(e.pred[mode] === e.y) - Number(e.pred.seen === e.y))) /
        items.length,
    ),
  }));
  const transfer = utility.sort((a, b) => b.gain - a.gain)[0].mode;
  for (const e of g.test) {
    e.pred.selected = e.pred[g.chosen];
    e.pred.transferred = e.pred[transfer];
  }
  records.push({ ...g, transfer, donors: [...byFold.keys()] });
}
const keys = [...programs, 'last', 'base', 'selected', 'transferred'];
const summarize = (list) => {
  const rows = list.flatMap((g) => g.test);
  const counts = (items) => ({
    n: items.length,
    change: sum(items, (e) => e.y),
    ...Object.fromEntries(keys.map((k) => [k, sum(items, (e) => e.pred[k] === e.y)])),
  });
  const deltas = Object.fromEntries(
    ['time', 'selected', 'transferred'].map((k) => {
      const d = list.map((g) => [
        g.code,
        sum(g.test, (e) => Number(e.pred[k] === e.y) - Number(e.pred.seen === e.y)),
      ]);
      return [k, { gains: d.filter((t) => t[1] > 0), losses: d.filter((t) => t[1] < 0) }];
    }),
  );
  return {
    games: list.length,
    nonconstant: sum(list, (g) => g.rules.some((r) => r && r.word.length > 1)),
    ambiguous: sum(list, (g) => g.test.some((t) => t.alias)),
    total: counts(rows),
    ambiguousOnly: counts(rows.filter((e) => e.alias)),
    deltas,
  };
};
const total = summarize(records),
  reserved = summarize(records.filter((g) => g.split !== 'development'));
publish('AN489.json', {
  digest: store('AN489', records),
  total,
  reserved,
  models: records.map(({ test, train, ...g }) => ({ ...g, n: test.length })),
});
for (const s of [total, reserved])
  console.log(s.ambiguous, JSON.stringify(s.total), JSON.stringify(s.ambiguousOnly));
