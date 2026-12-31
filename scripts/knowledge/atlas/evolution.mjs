// All ten diagnostics have already been inspected. This is a development
// comparison with the frozen previous policy, not an independent panel.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { firstChange } from '../../unified/continuous-play.mjs';
import { execute, metrics, pilot, transfer } from './openings.mjs';
import { summarize, divergence, aggregate, equalDynamics } from './decisions.mjs';

export const policy = Object.freeze({
  revalidate: true,
  diverse: true,
  bindInquiry: true,
  reserve: true,
  carryProof: true,
  actionable: true,
  coalesce: true
});

export const interventions = Object.freeze({
  previous: null,
  fixed: { fixedDynamics: true },
  discard: { revalidate: false },
  defer: { revalidate: false, keepUntilConflict: true },
  flexible: { essentialOnly: true },
  scope: { withdraw: ['reasoning.revision.scope'] },
  survive: { withdraw: ['mobilization.oversight.survive'] },
  aligned: { diverse: false, bindInquiry: false },
  rectangular: { withdraw: ['reasoning.factor.rectangular'] },
  inject: { withdraw: ['reasoning.constraints.inject'] },
  inquiry: { bindInquiry: false },
  reserve: { reserve: false },
  probe: { actionable: false },
  independentMeasures: { coalesce: false },
  repeatAccess: { carryProof: false }
});
const round = (_, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(6) : v);

function details(run) {
  const revisions = [],
    newAssignments = [];
  let carried = 0;
  for (const [i, d] of run.row.decisions.entries()) {
    const p = d.before.candidate?.proof;
    if (p?.gap.carried) carried++;
    if (p?.project.coverage && !p.continuing)
      newAssignments.push({
        at: i + 1,
        gap: p.gap,
        action: d.before.candidate.command,
        project: p.project,
        open: p.open,
        role: p.role,
        live: p.laws,
        after: p.effort
      });
    if (d.replyA?.recheck)
      revisions.push({
        at: i + 1,
        reply: d.replyA,
        effort: run.diagnostics[i].effort,
        first: d.before.candidate.command,
        before: p.project,
        next: run.row.decisions[i + 1]?.before.candidate?.command
      });
  }
  return { carried, newAssignments, revisions };
}
function history() {
  const saved = ['diagnostics', 'transfer'].flatMap((group) => {
    const p = new URL('../../../docs/knowledge/atlas/AC9b-' + group + '.json.gz', import.meta.url);
    const data = JSON.parse(gunzipSync(readFileSync(p)));
    assert.equal(data.protocol, 'AC9b');
    return data.rows;
  });
  return new Map(saved.map((r) => [r.code, r]));
}
function equalEvidence(a, b) {
  assert.equal(a.row.hash, b.row.hash);
  assert.equal(a.row.stopped, b.row.stopped);
  assert.equal(a.reports.at(-1)?.reason, b.reports.at(-1)?.reason);
  function comparable(d) {
    const { candidate, q } = d.before,
      p = candidate?.proof;
    if (!p) return { q, reply: d.replyA };
    const gap = { ...p.gap };
    delete gap.carried;
    return {
      command: candidate.command,
      q,
      terminal: candidate.terminal,
      world: p.world,
      goals: p.goals,
      gap,
      laws: p.laws,
      prior: p.priorChanges,
      open: p.open,
      project: p.project,
      effort: p.effort,
      inquiry: p.inquiry,
      preview: p.preview,
      reply: { ...d.replyA, cost: undefined }
    };
  }
  for (const [i, d] of a.row.decisions.entries())
    assert.deepEqual(comparable(d), comparable(b.row.decisions[i]), 'certificate at ' + i);
}
function checkHistory(run, saved) {
  assert.equal(run.row.hash, saved.hash);
  assert.equal(run.row.won, saved.won);
  assert.equal(run.row.proof.count, saved.replay);
  assert.deepEqual(run.row.cost, saved.cost);
}

export async function evaluateCurrent(code, prior, cohort) {
  const a = await execute(code, policy);
  assert.deepEqual(a.row.opening, prior.opening);
  const row = {
    code,
    opening: a.row.opening,
    model: { ...summarize(a, true), ...details(a) },
    withdrawals: {}
  };
  cohort.model.push(...a.diagnostics);
  const direct = await execute(code, { ...policy, direct: true });
  equalDynamics(a, direct);
  row.direct = summarize(direct, true);
  cohort.direct.push(...direct.diagnostics);
  const fresh = await execute(code, policy, { fresh: true });
  equalDynamics(a, fresh);
  assert.deepEqual(a.row.decisions, fresh.row.decisions);
  row.fresh = summarize(fresh);
  const ordinary = await execute(code, {}, { mode: 'reference' });
  const cleared = await execute(code, {}, { mode: 'reference', resetBoth: true });
  checkHistory(ordinary, prior.ordinary);
  checkHistory(cleared, prior.cleared);
  const observer = await execute(code, policy, { mode: 'observe' });
  assert(!firstChange(ordinary.row, observer.row));
  assert.equal(ordinary.row.hash, observer.row.hash);
  assert.equal(observer.row.challenger.counts.selected, 0);
  const witness = (t) => [t.before.ordinary, t.before.w, t.replyB];
  assert.deepEqual(ordinary.row.decisions.map(witness), observer.row.decisions.map(witness));
  row.observing = summarize(observer, true);
  row.ordinary = { ...summarize(ordinary), difference: divergence(a, ordinary) };
  row.cleared = { ...summarize(cleared), difference: divergence(a, cleared) };
  for (const [arm, overrides] of Object.entries(interventions)) {
    const run = await execute(code, overrides ? { ...policy, ...overrides } : {});
    if (arm === 'previous') checkHistory(run, prior.model);
    if (arm === 'independentMeasures') equalDynamics(a, run);
    if (arm === 'repeatAccess') equalEvidence(a, run);
    const report = summarize(run, true);
    if (arm === 'previous') assert.equal(report.decisionsHash, prior.model.decisionsHash);
    row.withdrawals[arm] = { ...report, difference: divergence(a, run) };
  }
  return row;
}

export async function studyCurrent(group, path) {
  assert(['diagnostics', 'transfer'].includes(group));
  const names = group === 'diagnostics' ? pilot : transfer;
  const prior = history(),
    cohort = { model: [], direct: [] },
    rows = [];
  for (const code of names) {
    const row = await evaluateCurrent(code, prior.get(code), cohort);
    rows.push(row);
    console.log(code, row.model.won, row.model.steps, row.model.hash);
  }
  const combined = Object.fromEntries(Object.entries(cohort).map(([k, v]) => [k, metrics(v)]));
  const report = {
    protocol: 'AC9c',
    host: 'c2f2e6eadb548647da79754ceabc8930d12211c5',
    previous: '0bae4aff5f7e994196d7d0580fa10d8b78f8dc7a',
    group,
    policy,
    interventions,
    rows,
    combined,
    ...aggregate(rows)
  };
  if (path) {
    assert(path.endsWith('.json.gz'));
    writeFileSync(path, gzipSync(JSON.stringify(report, round) + '\n', { level: 9 }), { flag: 'wx' });
  }
  console.log(JSON.stringify({ total: report.total, replayed: report.replayed, combined }, round));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await studyCurrent(process.argv[2], process.argv[3]);
