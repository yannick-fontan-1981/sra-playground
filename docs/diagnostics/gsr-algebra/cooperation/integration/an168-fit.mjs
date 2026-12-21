// Freeze structural witnesses BEFORE evaluating a new policy. No name, command or coordinate is stored.
import { experiment } from './a11-pairs.mjs';
import folds from './I9-training.json' with { type: 'json' };
import { version } from './an96-versions.mjs';
import { writeFileSync } from 'node:fs';
const seen = new Map(),
  signals = new Map();
const source = version('AN144').sha;
const report = experiment(process.argv[2], source, true, ['active'], ({ code, level, v, result }) => {
  const a = v.library.agenda,
    fold = folds.index[code],
    k = code + '/' + level;
  const prev = seen.get(k) ?? 'start',
    actual = result.validation.outcome;
  seen.set(k, actual);
  if (actual === 'credit') return;
  for (const x of a.plan) {
    if (!x.issued || !x.control || x.probe.length < 2) continue;
    const mode = x.control.startsWith('ACTION6:') ? 'point' : 'key';
    const next = x.follow && x.follow !== v.command ? 'pair' : 'single';
    const joined = a.plan
      .filter(
        (y) =>
          y.issued &&
          y.id !== x.id &&
          ['C01', 'C03', 'C20', 'C21', 'C28'].includes(y.id) &&
          y.probe[1] === x.probe[1],
      )
      .map((y) => y.id)
      .sort()
      .join('+');
    const signature = [x.id, mode, next, prev, joined].join('/');
    const key = signature + '#' + fold;
    const test = result.validation.agenda.experiments.summary[x.id];
    const s = signals.get(key) ?? [signature, fold, 0, 0, 0, 0];
    s[actual === 'change' ? 2 : 3]++;
    if (test.support && !test.against) s[4]++;
    if (test.against && !test.support) s[5]++;
    signals.set(key, s);
  }
});
if (report.active.summary.won !== 142) throw Error('Reference drift');
writeFileSync(
  process.argv[3],
  JSON.stringify({
    source,
    records: [...signals.values()].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]),
  }) + '\n',
);
console.log(signals.size);
