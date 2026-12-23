import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const refs = cat(698),
  experiments = cat(717);
const sums = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
const edits = experiments.flatMap(({ examples, idx, level }, i) => {
  const original = examples
    .filter((x) => x.method !== 'last')
    .map(({ view, action, trace, route, ...r }) => r);
  assert.deepEqual(original, refs[i].examples);
  const scope = idx + '/' + level;
  return examples.map((t) => ({ ...t, scope }));
});
const terminals = edits.filter((t) => t.method === 'last');
const facts = (t) => JSON.stringify([t.menu, t.role, [...t.facts].sort()]);
const signatures = {
  role: (t) => t.menu + '/' + t.role,
  facts,
  factsAndTrace: (t) => facts(t) + JSON.stringify(t.trace),
  grounded: (t) => t.scope + facts(t) + t.action,
  visible: (t) => t.scope + t.view + t.action,
  route: (t) => t.scope + t.route + t.action,
};
function errors(rows) {
  return Object.fromEntries(
    Object.entries(signatures).map(([k, key]) => {
      const bins = [...Map.groupBy(rows, key).values()];
      const mixed = bins.filter((a) => a.some((t) => t.pass) && a.some((t) => !t.pass));
      return [
        k,
        {
          bins: bins.length,
          ambiguous: mixed.length,
          minErrors: sums(mixed, (a) =>
            Math.min(
              sums(a, (t) => t.pass),
              sums(a, (t) => !t.pass),
            ),
          ),
        },
      ];
    }),
  );
}
const last = {
  tried: terminals.length,
  won: sums(terminals, (t) => t.pass),
  programs: experiments.filter((r) => r.examples.some((t) => t.method === 'last')).length,
  alternatives: experiments.filter((r) => r.examples.some((t) => t.method === 'last' && t.pass)).length,
};
const controls = ['AN719.json', 'AN719-alt.json'].map((f) =>
  read(f).map((t) => ({
    code: t.code,
    wins: t.wins,
    paths: t.paths.length,
    pivotal: t.paths.filter((p) => p.pivotal.length).length,
    removed: t.removed?.pass,
    necessary: t.single?.filter((r) => !r.pass).map((t) => t.id),
  })),
);
const { series } = read('AN718.json');
const equal = hash(controls[0]) === hash(controls[1]);
const compared = series.map((s) => [s.short.transfer.gain, s.long.transfer.gain]);
publish('AN720.json', {
  calls: sums(experiments, (t) => t.calls),
  observations: edits.length,
  last,
  before: errors(edits.filter((t) => t.method !== 'last')),
  after: errors(edits),
  controls,
  equal,
  compared,
});
console.log(last, errors(edits).facts, errors(edits).visible);
