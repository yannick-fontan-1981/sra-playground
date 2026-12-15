import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inspect } from '../rs10g/controle.mjs';
const path = (n) => new URL(n, import.meta.url),
  root = process.argv[2],
  read = (n) => readFileSync(n, 'utf8').trim();
const baseline = read(join(root, '10G/catalogue/rs05b-21/strict.jsonl'))
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((x) => x.code === 'SS05');
const all = [],
  summaries = [];
const ticket = (t) => ({
  ref: t.ref,
  level: t.level,
  index: t.index,
  start: t.decisionRevision,
  digest: t.digest,
  action: t.actionRef,
  after: t.actual.outcome.observation_ref,
  reason: t.actual.outcome.reason,
});
for (const mode of [
  'native',
  'palette-active',
  'mirror-active',
  'mirror-C25',
  'transpose-active',
  'sans-garde',
]) {
  const file = join(root, '10I', mode + '.jsonl'),
    revision = read(file + '.sha'),
    r = JSON.parse(read(file));
  assert.equal(r.code, 'SS05');
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.relations.mode, 'active');
  assert.deepEqual(r.recoveries, { reset: 0, undo: 0 });
  assert.ok(
    r.levelStats.every(
      (l) => (l.scoredMs ?? l.activeMs) <= l.budget.activeTimeMs && l.actions <= l.budget.actions,
    ),
  );
  if (mode === 'native') {
    assert.equal(r.trace, baseline.trace);
    assert.deepEqual(
      r.levelStats.map((l) => l.prefixHash),
      baseline.levelStats.map((l) => l.prefixHash),
    );
  }
  const { records, frames } = await inspect(file, r);
  const selection = mode === 'sans-garde' ? { chosen: [] } : JSON.parse(read(file + '.SS05.controls'));
  const plans = selection.chosen.filter((p) => p.level === 1);
  for (const p of plans) assert.equal(p.at, records[p.order - 1].ref);
  const opened = plans
    .filter((p) => p.control)
    .map((p) => {
      const t = records[p.order - 1];
      return {
        order: p.order,
        ids: [...new Set(t.before.questions.map((q) => q.id))],
        calls: t.before.functions,
      };
    });
  const first = plans.find((p) => p.control?.protected.length);
  const summary = {
    mode,
    revision,
    trace: r.trace,
    actions: r.actions,
    credit: r.levels,
    reason: r.reason,
    levels: r.levelStats.map((l) => ({
      level: l.level,
      won: l.won,
      actions: l.actions,
      limit: l.budget.actions,
      ms: l.scoredMs ?? l.activeMs,
      clock: l.scoredMs === undefined ? 'active' : 'scored',
      cap: l.budget.activeTimeMs,
      hash: l.prefixHash,
    })),
    protect: first?.order ?? null,
    opened,
  };
  console.log(mode, summary.credit, summary.actions, summary.protect);
  summaries.push(summary);
  all.push({
    mode,
    tickets: records.map(ticket),
    plans,
    frames: frames.slice(0, r.levelStats[0].actions),
    phases: r.relations.phases,
    opened,
  });
}
const file = join(root, '10G/ss11.jsonl'),
  r = JSON.parse(read(file));
const { records } = await inspect(file, r);
const handover = records
  .filter((t) => Object.keys(t.after.functions).some((k) => k.includes('handover.')))
  .map((t) => ({
    ...ticket(t),
    order: t.order,
    levelOrder: t.order - records.findIndex((j) => j.level === t.level),
    calls: t.after.functions,
    questions: t.after.questions.filter((q) => ['C19', 'C05'].includes(q.id)),
  }));
const supplemental = {
  code: r.code,
  revision: read(file + '.sha'),
  trace: r.trace,
  levels: r.levels,
  actions: r.actions,
  handover,
};
writeFileSync(path('releve.json'), JSON.stringify(supplemental, null, 2) + '\n');
writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(all), { level: 9 }));
writeFileSync(path('parcours.json'), JSON.stringify(summaries, null, 2) + '\n');
