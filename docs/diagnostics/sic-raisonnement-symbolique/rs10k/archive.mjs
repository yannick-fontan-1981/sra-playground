import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inspect, sourceRevision } from '../rs10g/controle.mjs';
const path = (n) => new URL(n, import.meta.url),
  root = process.argv[2],
  read = (n) => readFileSync(n, 'utf8').trim();
const { cases } = JSON.parse(gunzipSync(readFileSync(path('decisions.json.gz'))));
const data = [],
  summary = [];
for (const mode of ['native', 'transpose', 'mirror', 'sans-gain', 'sans-source']) {
  const file = join(root, '10K', mode + '.jsonl'),
    revision = read(file + '.sha'),
    r = JSON.parse(read(file));
  const { decisions, returns, mode: mask } = JSON.parse(read(file + '.PRSM.readings'));
  assert.equal(r.mode, 'sic');
  assert.equal(r.code, 'PRSM');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.authority, r.actions);
  assert.ok(
    r.levelStats.every(
      (l) =>
        l.won &&
        l.budget.actions === 150 &&
        (l.scoredMs ?? l.activeMs) <= l.budget.activeTimeMs &&
        l.actions <= l.budget.actions,
    ),
  );
  const { records, frames } = await inspect(file, r);
  const tickets = records.map((t) => ({
    ref: t.ref,
    level: t.level,
    family: t.family,
    index: t.index,
    start: t.decisionRevision,
    digest: t.digest,
    action: t.actionRef,
    click: t.data,
    after: t.actual.outcome.observation_ref,
    reason: t.actual.outcome.reason,
    requested: t.before.questions.map((q) => q.id),
    calls: t.before.functions,
    checks: t.after.functions,
  }));
  const levels = r.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    ms: l.scoredMs ?? l.activeMs,
    cap: l.budget.activeTimeMs,
    hash: l.prefixHash,
  }));
  if (mode === 'native')
    for (const [i, d] of decisions.entries()) {
      assert.equal(d.at, cases[i].source);
      assert.deepEqual(d.trial, cases[i].trial);
      assert.deepEqual(cases[i].rows, frames[i]);
    }
  const phases = r.relations.phases;
  const frequencies = (xs) =>
    Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
  const rules = frequencies(phases.flatMap((p) => p.rules));
  const corrections = returns.filter((x) => x.review?.update);
  const state = {
    mode,
    revision,
    mask,
    trace: r.trace,
    credit: r.levels,
    actions: r.actions,
    levels,
    phases: phases.length,
    rules,
    measures: frequencies(returns.map((x) => x.status)),
    corrections: corrections.map((t) => ({ order: sourceRevision(t.at), matched: t.review.update.matched })),
    memory: decisions
      .filter((t) => t.prior)
      .map((t) => ({
        order: sourceRevision(t.at),
        role: sourceRevision(t.prior.before),
        ...(t.prior.initialOnly?.contrast
          ? { contrast: sourceRevision(t.prior.initialOnly.contrast.before) }
          : {}),
      })),
  };
  summary.push(state);
  data.push({ mode, decisions, returns, tickets, frames, phases });
  console.log(mode, r.actions, rules);
}
writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(data), { level: 9 }));
writeFileSync(path('parcours.json'), JSON.stringify(summary, null, 2) + '\n');
