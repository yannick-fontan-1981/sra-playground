import { fitGuards, guard } from '../../../../../src/gsa/continuation-guard.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const groups = unpack('AN517'),
  dev = read('AN457.json').partitions.development;
const first = groups.map((g) => g[0].ref);
const unique = [
  ...new Map(
    groups
      .flatMap((a) => a.slice(1))
      .filter((t) => !first.includes(t.ref))
      .map((e) => [e.ref, e]),
  ).values(),
];
const models = [null, ...new Set(unique.filter((t) => t.split === 'development').map((t) => t.fold))].map(
  (exclude) => {
    const rows = unique.filter((t) => dev.includes(t.fold) && t.fold !== exclude);
    return { exclude, folds: [...new Set(rows.map((t) => t.fold))], ...fitGuards(rows) };
  },
);
const trials = unique.map((r) => {
  const m = models.find((t) => t.exclude === r.fold) ?? models[0];
  if (m.folds.includes(r.fold)) throw Error('leak');
  const p = guard(m, r.t);
  return { code: r.code, split: r.split, ref: r.ref, label: r.label, mode: p.mode };
});
const n = (a, f) => a.filter(f).length;
function assess(a) {
  const measured = a.filter((t) => t.label !== 'lost');
  return {
    n: a.length,
    readable: measured.length,
    constant: n(a, (t) => t.label === 'exact'),
    zero: n(a, (t) => t.label === 'stalled'),
    guarded: n(
      a,
      (t) => (t.mode === 'move' && t.label === 'exact') || (t.mode === 'stop' && t.label === 'stalled'),
    ),
    withheld: n(measured, (t) => t.mode === 'unbound'),
    lossSignals: n(a, (t) => t.mode === 'unbound'),
    lossHits: n(a, (t) => t.mode === 'unbound' && t.label === 'lost'),
  };
}
const diagnostics = ['stalled', 'lost', 'direction', 'magnitude'].map((label) => {
  const last = groups.map((a) => a.at(-1)).filter((t) => t.label === label);
  return {
    label,
    n: last.length,
    ...Object.fromEntries(
      ['edge', 'contact', 'clear', 'overlap', 'obstacleRole'].map((k) => [k, n(last, (t) => t.t[k])]),
    ),
  };
});
const total = assess(trials),
  reserved = assess(trials.filter((t) => t.split !== 'development'));
publish('AN522.json', { models, trials, diagnostics, total, reserved });
console.log(JSON.stringify(total));
console.log(JSON.stringify(reserved));
