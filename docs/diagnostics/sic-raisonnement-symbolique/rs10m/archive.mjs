import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { inspect, decode } from '../rs10g/controle.mjs';
const root = process.argv[2],
  read = (file) => readFileSync(file, 'utf8').trim(),
  json = (file) => JSON.parse(read(file)),
  path = (n) => new URL(n, import.meta.url);
const evidence = [],
  summary = [];
const levels = (r) =>
  r.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    cap: l.budget.activeTimeMs,
    ms: l.scoredMs ?? l.activeMs ?? null,
    hash: l.prefixHash ?? null,
  }));
for (const name of [
  'ordinaire',
  'miroir',
  'axes',
  'sans-role',
  'sans-but',
  'native',
  'mirror',
  'transpose',
]) {
  const file = join(root, '10M', name + '.jsonl'),
    revision = read(file + '.sha'),
    r = json(file);
  assert.equal(r.code, 'SMLP');
  assert.equal(r.authority, r.actions);
  const row = { name, revision, reason: r.reason, credits: r.levels, actions: r.actions, levels: levels(r) };
  if (name === 'transpose') {
    assert.equal(r.reason, 'level_wall_time_budget');
    summary.push({ ...row, recent: r.recentCommands });
    continue;
  }
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.ok(row.levels.every((l) => l.won && l.actions <= l.limit && l.ms <= l.cap));
  const { records, frames } = await inspect(file, r);
  const extra = decode(file + '.SMLP.group');
  const phases = r.relations.phases;
  const count = (xs) =>
    Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
  const details = records.map((t) => ({
    ref: t.ref,
    origin: t.origin,
    order: t.order,
    index: t.index,
    decisionRevision: t.decisionRevision,
    digest: t.digest,
    level: t.level,
    length: t.length,
    actionRef: t.actionRef,
    data: t.data,
    family: t.family,
    actual: t.actual,
    rules: t.before.questions.map((q) => q.id),
    checks: t.after.questions.map((q) => q.id),
    calls: t.before.functions,
    measured: t.after.functions,
  }));
  const source = details.find((t) => t.level === 6 && t.actionRef === 'ACTION6');
  const costs = source
    ? {
        order: source.order,
        meetings: source.calls['inner-voice-windows.simultaneous'],
        histories: source.calls['inner-voice-histories.compareHistories'],
      }
    : {};
  const receipts = {
    ...row,
    mask: extra.mode,
    trace: r.trace,
    counts: count(phases.flatMap((t) => t.rules)),
    decisions: extra.decisions.length,
    firstSetting: costs,
  };
  summary.push(receipts);
  evidence.push({ name, records: details, frames, phases, ...extra });
}
const target = join(root, '10G', 'catalogue', 'rs05b-11', 'strict.jsonl');
const ref = read(target)
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((t) => t.code === 'SMLP');
const { records, frames } = await inspect(target, ref);
const previous = {
  actions: ref.actions,
  credits: ref.levels,
  levels: levels(ref),
  trace: ref.trace,
  decisions: records.map((t) => ({
    level: t.level,
    hash: t.ref.slice(-16),
    family: t.family,
    index: t.index,
    action: t.actionRef,
    data: t.data,
    questions: [...new Set(t.before.questions.map((q) => q.id))],
  })),
};
writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(evidence), { level: 9 }));
writeFileSync(path('parcours.json'), JSON.stringify(summary, null, 2) + '\n');
writeFileSync(path('avant.json'), JSON.stringify(previous, null, 2) + '\n');
console.log(summary.map((s) => [s.name, s.credits, s.actions, s.levels.at(-1).ms]));
