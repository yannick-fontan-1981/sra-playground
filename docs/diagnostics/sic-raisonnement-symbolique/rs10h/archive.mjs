import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inspect, sourceRevision } from '../rs10g/controle.mjs';
import { compareSupport } from '../../../../src/sic/inner-voice-release.ts';
const path = (file) => new URL(file, import.meta.url);
const root = process.argv[2],
  all = [],
  compact = [];
const read = (f) => readFileSync(f, 'utf8').trim();
const tile = (rows, site) => {
  const [l, t, r, b] = site.split(',').map(Number);
  return rows
    .slice(t, b + 1)
    .flatMap((row) => row.slice(l, r + 1))
    .map((x) => x.toString(16))
    .join('');
};
const reference = read(join(root, '10G/witness.jsonl'))
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((t) => t.code === 'SS10');
for (const mode of ['ordinary', 'C25', 'mirror', 'transpose']) {
  const file = join(root, '10H', mode + '.jsonl');
  const revision = read(file + '.sha');
  const r = JSON.parse(read(file)),
    trace = JSON.parse(read(file + '.SS10.trials'));
  assert.equal(r.code, 'SS10');
  assert.equal(r.mode, 'sic');
  assert.equal(r.relations.mode, 'active');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.actions, r.authority + r.recoveries.undo);
  assert.equal(r.recoveries.reset, 0);
  assert.ok(
    r.levelStats.every((l) => l.won && l.scoredMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions),
  );
  if (mode === 'ordinary') assert.equal(r.trace, reference.trace);
  // The undo control contributes to the level budget. It has no movement
  // ticket. Reconcile every such gap below before adding it to the total.
  const { records, frames } = await inspect(file, { ...r, actions: r.authority });
  const returned = [];
  for (let i = 1; i < records.length; i++) {
    const curr = records[i],
      prev = records[i - 1];
    if (curr.ref === prev.actual.outcome.observation_ref) continue;
    assert.equal(sourceRevision(curr.ref), sourceRevision(prev.ref) + 2);
    assert.equal(curr.index, 0);
    assert.deepEqual(frames[i], frames[i - 1]);
    const after = prev.actual.outcome.observation_ref;
    const next = trace.trials.find((t) => t.at === curr.ref);
    assert.ok(next.returnRefs.includes(after) && next.returnRefs.includes(curr.ref));
    returned.push({
      order: sourceRevision(curr.ref) - 1,
      prior: prev.ref,
      observed: after,
      restored: curr.ref,
      evidence: next.returnRefs,
      kind: next.id,
    });
  }
  assert.equal(returned.length, r.recoveries.undo);
  const first = trace.checks[0],
    firstIndex = records.findIndex((t) => t.ref === first.input.route.source);
  const at = firstIndex + 1,
    sites = [...first.input.route.initial.map((x) => x.site), first.input.route.effect];
  const origin = trace.trials[0];
  assert.ok(origin.roleRefs.every((ref) => records.some((t) => t.level === 1 && t.ref === ref)));
  const tickets = records.map((t, i) => ({
    ref: t.ref,
    level: t.level,
    index: t.index,
    start: t.decisionRevision,
    digest: t.digest,
    action: t.actionRef,
    ...(t.actionRef === 'ACTION6' ? { click: t.data } : {}),
    after: t.actual.outcome.observation_ref,
    reason: t.actual.outcome.reason,
    ...(i >= firstIndex && i < firstIndex + first.input.route.steps.length
      ? { tiles: sites.map((site) => tile(frames[i], site)) }
      : {}),
  }));
  const cuts = [];
  for (const [target, q] of [
    ...first.input.dependencies.map((q, i) => [String(i), q]),
    ['release', first.input.release.question],
  ]) {
    for (let i = 0; i < q.evidence.length; i++) {
      const input = structuredClone(first.input),
        rule = target === 'release' ? input.release.question : input.dependencies[Number(target)];
      rule.evidence.splice(i, 1);
      cuts.push({
        target,
        i,
        rule: q.id,
        source: q.evidence[i].source,
        preserved: !!compareSupport(input)?.value,
      });
    }
  }
  const cases = trace.checks.map((t) => ({ input: t.input, original: t.original, actual: t.actual ?? null }));
  const output = {
    revision,
    mode,
    trace: r.trace,
    levels: r.levelStats.map((l) => ({
      level: l.level,
      actions: l.actions,
      limit: l.budget.actions,
      ms: l.scoredMs,
      cap: l.budget.activeTimeMs,
      hash: l.prefixHash,
    })),
    actions: r.actions,
    tickets: r.authority,
    undo: r.recoveries.undo,
    roles: origin.roleRefs.map(sourceRevision),
    first: at,
    through: first.original.window.through,
    entry: origin.command,
    projected: first.original.projection.actions.length,
    cuts: cuts.filter((c) => !c.preserved).length,
    interventions: r.relations.phases
      .filter((p) => p.phase === 'intervention')
      .map((p) => ({ order: p.revision, rules: p.rules, question: p.question, matched: p.matched })),
    after: returned,
  };
  console.log(
    mode,
    output.actions,
    output.first,
    output.interventions.map((t) => t.order),
    output.cuts,
  );
  compact.push(output);
  all.push({ mode, tickets, origin, phases: r.relations.phases, cases, cuts, returned });
}
writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(all), { level: 9 }));
writeFileSync(path('parcours.json'), JSON.stringify(compact, null, 2) + '\n');
