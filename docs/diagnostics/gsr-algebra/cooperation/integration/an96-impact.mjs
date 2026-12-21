import { version } from './an96-versions.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const phase = process.argv[3] ?? 'AN96c';
assert(version(phase).matched);
const report = (await import('./' + phase + '.json', { with: { type: 'json' } })).default;
import first from './AN96.json' with { type: 'json' };
import before from './AN60.json' with { type: 'json' };
const audit = (await import('./' + phase + '-audit.json', { with: { type: 'json' } })).default;
import catalog from './I3B-library.json' with { type: 'json' };
const { levels, active, capabilities, summary } = report;
const key = (x) => x.code + '/' + x.level;
const ids = (f) => levels.filter(f).map(key);
const won = (x) => x.status === 'won';
const previous = new Map(first.levels.map((x) => [key(x), x]));
const recovery = ids((x) => x.base && !won(previous.get(key(x))) && won(x));
const added = ids((x) => won(x) && !x.base),
  lost = ids((x) => !won(x) && x.base);
const equivalent = ids((x) => won(x) && x.base && x.sameStart && x.difference);
const ablation = ids((x) => won(x) && x.localWon && x.sameLocalStart && x.localDifference);
const failures = Object.groupBy(
  before.levels,
  (x) => audit.levels.find((y) => y.key === x.key)?.reason ?? 'unreached',
);
const profile = Object.fromEntries(Object.entries(failures).map(([k, v]) => [k, v.length]));
const historical = new Map(
  readFileSync(join(import.meta.dirname, 'I3C-443.csv'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const fields = line.slice(1, -1).split('","');
      return [fields[0], fields.at(-1)];
    }),
);
const ledger = capabilities.map((x) => {
  const binding = catalog.entries.find((y) => y.id === x.id);
  const labels = active.tags[x.id] ?? 0;
  const status = x.routed
    ? 'decision-path'
    : x.forecastOrReview
      ? 'prediction'
      : x.feedback
        ? 'feedback'
        : labels
          ? 'label-only'
          : x.compatible
            ? 'signature-only'
            : 'no-call';
  return {
    id: x.id,
    group: binding.group,
    historical: historical.get(x.id),
    name: x.name,
    status,
    labels,
    calls: x.before + x.feedback,
    inputs: binding.signature,
    method: x.method,
  };
});
const activation = Object.fromEntries(
  Object.entries(Object.groupBy(ledger, (x) => x.status)).map(([k, x]) => [k, x.length]),
);
assert.equal(ledger.length, 443);
assert.equal(added.length - lost.length, summary.won - report.base.summary.won);
const transfer = {};
for (const [kind, rows] of Object.entries(Object.groupBy(ledger, (x) => x.historical))) {
  assert(['individual', 'shared', 'needs_goal'].includes(kind));
  transfer[kind] = {
    count: rows.length,
    live: rows.filter((x) => x.calls > 0).length,
    decision: rows.filter((x) => x.status === 'decision-path').length,
  };
}
const baseline = version(phase).baseline;
const prior = baseline
  ? (await import('./' + baseline + '-impact.json', { with: { type: 'json' } })).default
  : null;
const newlyUsed = prior?.ledger.filter((x) => !x.calls && ledger.some((y) => y.id === x.id && y.calls));
const metrics = {
  ...(prior
    ? {
        newlyUsed: newlyUsed.map((x) => x.id),
        activatedLabels: newlyUsed.filter((x) => x.status === 'label-only').map((x) => x.id),
        stillLabelOnly: prior.ledger
          .filter((x) => x.status === 'label-only' && !newlyUsed.includes(x))
          .map((x) => x.id),
      }
    : {}),
  transfer,
  source: report.source,
  added,
  lost,
  recovery,
  equivalent,
  ablation,
  profile,
  activation,
  before: capabilities.reduce((n, x) => n + x.before, 0),
  after: capabilities.reduce((n, x) => n + x.feedback, 0),
  instrumentedFunctions: Object.keys(active.calls).length,
  instrumentedModules: [...new Set(Object.keys(active.calls).map((x) => x.split('/')[0]))],
  direct: ids((x) => !x.base && won(x) && x.sameStart),
  gainsOverUnranked: ids((x) => !x.localWon && won(x)),
  lossesToUnranked: ids((x) => x.localWon && !won(x)),
  beyondTeacher: ids((x) => won(x) && !x.teacher),
};
console.log(metrics);
const out = process.argv[2] ?? import.meta.dirname;
writeFileSync(join(out, phase + '-impact.json'), JSON.stringify({ ...metrics, ledger }, null, 2) + '\n');
