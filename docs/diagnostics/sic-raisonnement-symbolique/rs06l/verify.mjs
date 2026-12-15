import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const f = read('../rs06f/active.json'),
  h = read('../rs06h/results.json');
const [input, out] = process.argv.slice(2);
const rows = readFileSync(input, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const summaries = [];
const games = ['RLAI', 'RSRV', 'DICO', 'LP85'];
assert.deepEqual(
  rows.map((r) => r.code),
  games,
);
for (const r of rows) {
  const prior = f.find((t) => t.code === r.code);
  const lp = r.code === 'LP85',
    scope = r.code === 'DICO';
  assert.equal(r.trace, lp ? h.hashes.native : prior.trace);
  assert.equal(r.levels, prior.levels);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.actions, r.authority);
  assert.equal(r.actions, lp ? h.native : prior.actions);
  const { proofs, impact } = r.relations;
  const { available, selected, readable, fixed, differsFromFixed } = impact.contrasts;
  const choices = proofs.filter((p) => p.contrast);
  assert.equal(choices.length, available);
  assert.equal(available, lp ? 0 : prior.metrics.available);
  assert.equal(selected, lp ? 0 : prior.metrics.selected);
  assert.equal(readable, lp ? 0 : prior.metrics.usable);
  assert.equal(fixed, scope ? 0 : selected);
  assert.equal(differsFromFixed, 0);
  assert.equal(impact.counts.C13.decisive, scope ? prior.metrics.changed : 0);
  assert.equal(impact.counts.C13.compared, scope ? selected : 0);
  assert.equal(new Set(choices.map((t) => t.order)).size, choices.length);
  const details = [];
  for (const p of choices) {
    const trial = p.contrast,
      normalized = p.at.replace(/^.*?:epoch:/, 'epoch:');
    const previous = prior.readings.find((t) => t.ref === normalized);
    assert.ok(previous);
    assert.equal(trial.available, previous.count);
    const [id, point] = r.effects[p.order - 1];
    assert.equal(id, 6);
    assert.equal(p.command, 'ACTION6:' + point.x + ',' + point.y);
    assert.equal(p.command, trial.action);
    assert.equal(!!trial.selected, !!previous.contrast);
    if (!trial.selected) continue;
    assert.equal(trial.selected.action, p.command);
    const { pivot, models, outcomes } = trial.selected;
    const { comparison } = trial;
    assert.deepEqual(
      [pivot, models, outcomes],
      [previous.contrast.pivot, previous.contrast.models, previous.contrast.outcomes],
    );
    assert.equal(comparison.policy, scope ? 'without_contrast' : 'fixed');
    if (scope) assert.equal(comparison.action, previous.other ? 'ACTION6:' + previous.other : null);
    assert.equal(comparison.action !== p.command, previous.change);
    const expected = scope
      ? { LOCAL: 0, GLOBAL: 1 }[previous.outcome]
      : outcomes[models.indexOf(Number(previous.outcome?.split('/')[1]))];
    assert.equal(p.answer?.outcome, expected);
    if (p.answer) {
      assert.equal(p.answer.at, p.at);
      assert.equal(p.answer.after, p.after);
    }
    details.push({
      level: p.level,
      order: p.order,
      index: p.index,
      command: p.command,
      outcomes,
      answer: expected ?? null,
      alternative: comparison.action,
    });
  }
  if (r.code === 'RSRV')
    assert.deepEqual(
      details.filter((d) => d.index > 0).map((d) => [d.level, d.order]),
      [[5, 12]],
    );
  summaries.push({
    code: r.code,
    levels: r.levels,
    actions: r.actions,
    trace: r.trace,
    available,
    selected,
    readable,
    fixed,
    differsFromFixed,
    withdrawn: impact.counts.C13.compared,
    changed: impact.counts.C13.decisive,
    details,
  });
}
console.table(summaries.map(({ details, trace, ...r }) => r));
if (out) writeFileSync(out, JSON.stringify(summaries, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(summaries, read('results.json'));
