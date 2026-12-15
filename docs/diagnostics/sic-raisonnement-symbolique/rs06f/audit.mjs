import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const [base, early, run, out] = process.argv.slice(2);
const read = (f) => readFileSync(f, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const p = readdirSync(base)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => read(base + '/' + f + '/strict.jsonl'));
assert.equal(new Set(p.map((t) => t.code)).size, 111);
const selected = p.filter((t) =>
  t.effects.some((r) => ['sic_compare_conditional_effects', 'sic_subset_experiment'].includes(r[7])),
);
const prior = read(early);
const measured = read(run);
const codes = (gs) => gs.map((t) => t.code).sort();
assert.deepEqual(codes(selected), ['DICO', 'LP85', 'RLAI', 'RSRV']);
assert.deepEqual(codes(selected), codes(measured));
const compact = measured.map((g) => {
  const fromE = prior.find((t) => t.code === g.code);
  const old = fromE ?? selected.find((t) => t.code === g.code);
  assert.equal(g.reason, 'target_levels_completed');
  assert.equal(g.parallelWorkers, 1);
  assert.equal(g.actions, g.authority);
  for (const key of ['trace', 'actions', 'levels', 'effects', 'decisions', 'series', 'usage', 'recoveries']) {
    assert.deepEqual(g[key], old[key], g.code + ' ' + key);
  }
  const receipts = (r) =>
    r.levelStats.map(({ level, actions, won, prefixHash, budget }) => ({
      level,
      actions,
      won,
      prefixHash,
      budget,
    }));
  assert.deepEqual(receipts(g), receipts(old));
  const readings = g.experiment.readings;
  const gestures = g.effects.filter((e) =>
    ['sic_compare_conditional_effects', 'sic_subset_experiment'].includes(e[7]),
  );
  assert.equal(readings.length, gestures.length);
  readings.forEach((r, i) => {
    if (r.contrast) {
      assert.equal(r.contrast.rule, 'C13');
      assert.notEqual(...r.contrast.outcomes);
      assert.notEqual(...r.contrast.models);
    }
    if (r.source === 'scope') assert.equal(r.selected, [gestures[i][1].x, gestures[i][1].y].join(','));
  });
  const count = (f) => readings.filter(f).length;
  const metrics = {
    tickets: readings.length,
    available: count((t) => t.count > 0),
    selected: count((t) => t.contrast),
    known: count((t) => t.measured),
    changed: count((t) => t.change),
    usable: count((t) => t.outcome && /^(LOCAL|GLOBAL|model\/)/.test(t.outcome)),
  };
  return {
    code: g.code,
    base: fromE ? 'E' : 'P',
    trace: g.trace,
    levels: g.levels,
    actions: g.actions,
    metrics,
    readings,
  };
});
console.table(compact.map((g) => ({ code: g.code, ...g.metrics })));
if (out) writeFileSync(out, JSON.stringify(compact, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(compact, JSON.parse(readFileSync(new URL('active.json', import.meta.url))));
