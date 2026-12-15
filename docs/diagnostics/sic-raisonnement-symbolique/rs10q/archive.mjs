import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { inspect, decode } from '../rs10g/controle.mjs';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { measureNativeObservation } from '../../../../src/logos-engine/v6-native-observer.ts';
import { continuityObservation } from '../../../../scripts/sic-continuity-contract.mjs';
const source = execFileSync('git', [
  'show',
  '0b1e0916e37a337d1e41d0c4616ba5ac21832c0f:src/sic/framed-reception.ts',
]);
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/framed-reception.ts')) return m;
    return { ...m, source };
  },
});
const { createSicFramedReception } = await import('../../../../src/sic/framed-reception.ts');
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
for (const view of ['transpose', 'native', 'mirror', 'vertical']) {
  const name = view,
    file = join(root, '10Q', view + '.jsonl'),
    revision = read(file + '.sha');
  for (const r of read(file).split(/\r?\n/).map(JSON.parse)) {
    const { code } = r;
    assert.equal(r.authority, r.actions);
    const row = {
      code,
      name,
      revision,
      reason: r.reason,
      credits: r.levels,
      actions: r.actions,
      levels: levels(r),
    };
    assert.equal(r.mode, 'sic');
    assert.equal(r.parallelWorkers, 1);
    const { records, frames } = await inspect(file, r);
    const extra = decode(file + '.' + code + '.legend');
    const reception = code === 'GARE' ? decode(file + '.GARE.receipts') : [];
    assert.equal(view, extra.view);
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
    const at = (ref) => details.find((t) => t.ref === ref).order;
    const changes = extra.outcomes.flatMap((x) =>
      x.events.map(({ kind, read, present }) => ({
        obtained: at(read.start),
        end: at(x.at),
        use: read.consumer,
        absence: read.priorMissing,
        status: kind === 'sic_preparation_collateral' ? 'collateral' : read.status,
        present,
      })),
    );
    const byLevel = row.levels.map((l) => ({
      starts: details.filter((t) => t.level === l.level && !t.index).length,
      interrupted: details.filter(
        (t) => t.level === l.level && t.actual.sealCount === 1 && t.actual.sealed < t.length,
      ).length,
    }));
    const receipts = {
      ...row,
      trace: r.trace,
      counts: count(phases.flatMap((t) => t.rules)),
      decisions: extra.decisions.length,
      byLevel,
      uses: count(changes.map((e) => e.status)),
      transfers: extra.decisions.filter((d) => d.transfer).length,
      changes,
    };
    summary.push(receipts);
    const earlier = createSicFramedReception();
    for (const a of reception) {
      const i = records.findIndex((t) => t.ref === a.at),
        t = records[i],
        { scope, revision, epoch } = continuityObservation(t.ref);
      const o = await measureNativeObservation(
        {
          level: epoch,
          levels_completed: epoch - 1,
          frame_rows: frames[i],
          frame_hash: t.ref.split(':frame:').at(-1),
          state: 'NOT_FINISHED',
          available_action_refs: ['ACTION6'],
          palette: [],
        },
        revision,
        scope,
      );
      assert.equal(o.observation_ref, t.ref);
      const local = structuredClone(a.local);
      delete local.origins;
      earlier.restore({ state: local });
      const remaining =
        row.levels[t.level - 1].limit - records.slice(0, i).filter((e) => e.level === t.level).length;
      const p = await earlier.propose(o, frames[i], [], remaining);
      a.previous = p
        ? {
            action: p.actions[0],
            strategy: p.sicSituationCard.strategy,
            claims: p.offer.facts.analogy_hypotheses,
          }
        : null;
    }
    evidence.push({ code, name, records: details, frames, phases, ...extra, reception });
  }
}
const target = join(root, '10G', 'catalogue', 'rs05b-06', 'strict.jsonl');
const ref = read(target)
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((t) => t.code === 'GARE');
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
    length: t.length,
    closed: t.actual.sealed,
    action: t.actionRef,
    data: t.data,
    questions: [...new Set(t.before.questions.map((q) => q.id))],
  })),
};
writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(evidence), { level: 9 }));
writeFileSync(path('parcours.json'), JSON.stringify(summary, null, 2) + '\n');
writeFileSync(path('avant.json'), JSON.stringify(previous, null, 2) + '\n');
console.log(summary.map((s) => [s.name, s.code, s.credits, s.actions, s.levels.at(-1).ms]));
