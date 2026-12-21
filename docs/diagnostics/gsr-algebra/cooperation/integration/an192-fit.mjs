import { experiment } from './a11-pairs.mjs';
import folds from './I9-training.json' with { type: 'json' };
import { version } from './an96-versions.mjs';
import { writeFileSync } from 'node:fs';
import { relationPath } from '../../../../../src/gsa/relational-path.mjs';
const source = version('AN168b').sha,
  rows = new Map(),
  last = new Map();
const result = experiment(process.argv[2], source, true, ['active'], ({ code, level, v, result }) => {
  const fold = folds.index[code],
    k = code + '/' + level,
    previous = last.get(k) ?? 'start',
    r = result.validation;
  last.set(k, r.outcome);
  if (!Number.isInteger(fold)) throw Error(code);
  const peers = v.library.agenda.plan.filter((x) => x.issued);
  for (const x of peers) {
    const path = relationPath(x, peers, v.command, previous).join('/');
    const key = path + '#' + fold;
    const row = rows.get(key) ?? [path, fold, 0, 0, 0];
    const { support, against } = r.agenda.experiments.summary[x.id];
    row[support && !against ? 2 : against && !support ? 3 : 4]++;
    rows.set(key, row);
  }
});
if (result.active.summary.won !== 144) throw Error('drift');
const records = [...rows.values()].sort(([a, i], [b, j]) => (a < b ? -1 : a > b ? 1 : i - j));
writeFileSync(process.argv[3], JSON.stringify({ source, records }) + '\n');
console.log(records.length, records.filter(([k]) => k.startsWith('compose/C28/')).slice(0, 12));
