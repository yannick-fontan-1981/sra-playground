// Development examiner. No game name crosses the reader boundary.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { firstChange } from '../../unified/continuous-play.mjs';
import { digest } from '../../unified/harness.mjs';
import { initialEffort } from '../../../src/gsa/knowledge/atlas/projects.mjs';
import { pilot, transfer, execute, metrics } from './openings.mjs';

export const withdrawals = Object.freeze({
  fixed: { fixedDynamics: true },
  revision: { withdraw: ['reasoning.revision.disprove'] },
  access: { withdraw: ['world.goal.links'] },
  unassigned: { withdraw: ['reasoning.evidence.certificate'] },
  attention: { withdraw: ['mobilization.attention.coverage'] },
  cavity: { withdraw: ['world.shapes.hollow'] },
  layers: { withdraw: ['reasoning.abduction.joint'] },
  mask: { withdraw: ['reasoning.abduction.occluded'] },
  centre: { withdraw: ['world.symmetry.radial'] },
  material: { withdraw: ['reasoning.deduction.contrapose'] },
  conditional: { without: ['guarded'] },
  joint: { without: ['gatedGrid'] },
  grid: { without: ['grid'] },
  stage: { noStage: true },
  probes: { noProbe: true },
  investigation: { noInvestigation: true },
  binding: { noRebinding: true }
});
const sum = (a) => a.reduce((s, n) => s + n, 0);
const add = (object, key, n = 1) => (object[key] = (object[key] ?? 0) + n);
const round = (_, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(6) : v);

function semantics(d) {
  const { candidate, q } = d.before,
    p = candidate?.proof,
    r = d.replyA;
  const values = (rows) =>
    rows?.map(({ term, status, value, source }) => ({ source, term, status, value }));
  return {
    command: candidate?.command,
    terminal: candidate?.terminal,
    forecast: q,
    ...(p && {
      world: p.world,
      goals: p.goals,
      gap: p.gap,
      laws: p.laws,
      open: p.open,
      effort: p.effort,
      project: p.project,
      inquiry: p.inquiry,
      values: values(p.calculations)
    }),
    reply: r && { ...r, calculations: values(r.calculations), cost: undefined }
  };
}

export function equalDynamics(a, b) {
  assert.equal(a.row.hash, b.row.hash);
  assert.equal(a.row.stopped, b.row.stopped);
  assert.equal(a.reports.at(-1)?.reason, b.reports.at(-1)?.reason);
  assert.equal(a.row.decisions.length, b.row.decisions.length);
  for (const [i, d] of a.row.decisions.entries())
    assert.deepEqual(semantics(d), semantics(b.row.decisions[i]), 'decision ' + i);
}

export function summarize(run, details = false) {
  const { row, reports, diagnostics } = run;
  const last = reports.at(-1);
  const r = {
    won: row.won,
    steps: row.steps.length,
    cost: row.cost,
    hash: row.hash,
    replay: row.proof.count,
    stopped: row.stopped,
    reason: last?.reason
  };
  assert.equal(sum(r.cost), r.steps);
  assert.equal(r.replay, r.steps);
  if (!last) return r;
  const start = initialEffort();
  const peak = {},
    runs = {},
    opportunities = {},
    outcomes = {},
    used = {},
    times = metrics(diagnostics);
  let before = start;
  for (const [i, clock] of diagnostics.entries()) {
    const left = clock.effort;
    for (const k of Object.keys(start)) {
      assert(Number.isInteger(left[k]) && left[k] >= 0 && left[k] <= before[k], k + ' exceeded at ' + i);
      peak[k] = Math.max(peak[k] ?? 0, start[k] - left[k]);
      add(runs, k, before[k] - left[k]);
    }
    const d = row.decisions[i];
    if (!d) {
      assert.equal(i, row.decisions.length);
      continue;
    }
    before = d.credit ? start : left;
    const p = d.before.candidate?.proof,
      t = d.replyA,
      q = d.before.q?.forecast;
    if (p) {
      add(opportunities, p.project.intent);
      add(opportunities, p.inquiry);
      if (!p.continuing) add(opportunities, 'built');
      if (p.project.priority && !p.continuing) add(opportunities, 'priority');
      if (p.project.intermediate && !p.continuing) add(opportunities, 'intermediate');
    }
    if (t) {
      add(outcomes, t.status);
      if (t.revealed) add(outcomes, 'revealed', t.revealed);
      if (t.newLinks?.length) add(outcomes, 'newLinks', t.newLinks.length);
      if (t.status === 'narrowed') add(outcomes, 'eliminated', t.prior - t.left);
      if (t.status === 'narrowed' && !t.aligned) add(outcomes, 'otherCommand');
      if (t.status === 'narrowed' && !d.before.selected) add(outcomes, 'otherOwner');
      if (t.continued) add(outcomes, 'resumed');
      if (t.explained !== undefined) add(outcomes, t.explained ? 'possible' : 'outside');
      if (q?.shared && t.explained !== undefined)
        add(outcomes, t.explained ? 'uniqueConfirmed' : 'uniqueRefuted');
    }
    if (q) {
      const expected = q.reaches.every(Boolean);
      add(
        outcomes,
        expected
          ? d.credit
            ? 'expectedCredit'
            : 'missingCredit'
          : d.credit
            ? 'unexpectedCredit'
            : 'expectedNoncredit'
      );
    }
    for (const entry of [...(p?.calculations ?? []), ...(t?.calculations ?? [])])
      for (const k of entry.used) add(used, k);
  }
  r.readers = reports.length;
  r.peak = peak;
  r.branches = times.branches;
  r.effort = runs;
  r.p95ms = times.series.other.p95;
  if (details)
    Object.assign(r, {
      counts: row.challenger.counts,
      hostTimes: row.challenger.times,
      times: times.series,
      opportunities,
      outcomes,
      used,
      decisionsHash: digest(row.decisions.map(semantics))
    });
  return r;
}
function choice(run, i) {
  const d = run.row.decisions[i],
    p = d?.before.candidate?.proof;
  if (!p) {
    const t = run.reports.at(-1);
    return d
      ? { action: d.before.ordinary?.command }
      : { abstained: t?.reason, remaining: t?.budget, latest: t?.latest?.map((x) => [x.term, x.status]) };
  }
  return {
    action: d.before.candidate.command,
    surface: p.world.surface,
    gap: p.gap,
    role: p.role,
    laws: p.laws,
    intent: p.project,
    continuing: p.continuing,
    measures: p.inquiry,
    reasons: p.calculations.map((x) => [x.term, x.status]),
    effort: p.effort
  };
}
export function divergence(base, variant) {
  const delta = firstChange(base.row, variant.row);
  if (!delta) return;
  const at = delta.at - 1;
  let firstDifferentProject;
  for (let i = 0; i < at; i++) {
    const project = (r) => r.row.decisions[i]?.before.candidate?.proof.project;
    if (
      project(base) &&
      project(variant) &&
      JSON.stringify(project(base)) !== JSON.stringify(project(variant))
    ) {
      firstDifferentProject = i + 1;
      break;
    }
  }
  return {
    at: delta.at,
    prior: delta.prior,
    firstDifferentProject,
    ...(firstDifferentProject && {
      earlier: {
        model: choice(base, firstDifferentProject - 1),
        other: choice(variant, firstDifferentProject - 1)
      }
    }),
    model: choice(base, at),
    other: choice(variant, at)
  };
}

export async function evaluate(code, arms = withdrawals, cohort = []) {
  const a = await execute(code);
  const summary = { code, opening: a.row.opening, model: summarize(a, true), withdrawals: {} };
  const gather = (name, tr) => {
    if (cohort) cohort.push({ name, diagnostics: tr.diagnostics });
  };
  gather('model', a);
  const direct = await execute(code, { direct: true });
  equalDynamics(a, direct);
  gather('direct', direct);
  summary.direct = summarize(direct, true);
  const fresh = await execute(code, {}, { fresh: true });
  equalDynamics(a, fresh);
  assert.deepEqual(a.row.decisions, fresh.row.decisions);
  summary.fresh = summarize(fresh);
  const ordinary = await execute(code, {}, { mode: 'reference' });
  const cleared = await execute(code, {}, { mode: 'reference', resetBoth: true });
  const observing = await execute(code, {}, { mode: 'observe' });
  assert(!firstChange(ordinary.row, observing.row));
  assert.equal(ordinary.row.hash, observing.row.hash);
  assert.equal(observing.row.challenger.counts.selected, 0);
  assert.deepEqual(
    ordinary.row.decisions.map((t) => [t.before.ordinary, t.before.w, t.replyB]),
    observing.row.decisions.map((t) => [t.before.ordinary, t.before.w, t.replyB])
  );
  summary.ordinary = { ...summarize(ordinary), difference: divergence(a, ordinary) };
  summary.cleared = { ...summarize(cleared), difference: divergence(a, cleared) };
  summary.observing = summarize(observing, true);
  for (const [name, options] of Object.entries(arms)) {
    const tr = await execute(code, options);
    summary.withdrawals[name] = { ...summarize(tr), difference: divergence(a, tr) };
  }
  return summary;
}

export function aggregate(rows) {
  const keys = [
    'model',
    'ordinary',
    'cleared',
    'observing',
    'direct',
    'fresh',
    ...Object.keys(rows[0].withdrawals)
  ];
  const total = {};
  let replayed = 0;
  for (const key of keys) {
    const group = rows.map((x) => x[key] ?? x.withdrawals[key]);
    const won = sum(group.map((x) => x.won)),
      steps = sum(group.map((x) => x.steps));
    replayed += steps;
    total[key] = {
      won,
      steps,
      changed: group.filter((x) => x.difference).length,
      lost: sum(group.map((r, i) => Math.max(0, rows[i].model.won - r.won))),
      gained: sum(group.map((r, i) => Math.max(0, r.won - rows[i].model.won)))
    };
  }
  return { total, replayed };
}

export async function study(name, path) {
  assert(['diagnostics', 'transfer'].includes(name));
  const codes = name === 'diagnostics' ? pilot : transfer;
  const cohort = [],
    rows = [];
  for (const code of codes) {
    const row = await evaluate(code, withdrawals, cohort);
    rows.push(row);
    console.log(code, row.model.won, row.model.steps, row.ordinary.won, row.cleared.won, row.model.hash);
  }
  const combined = {};
  for (const key of ['model', 'direct']) {
    combined[key] = metrics(cohort.filter((t) => t.name === key).flatMap((t) => t.diagnostics));
  }
  const report = {
    protocol: 'AC9b',
    host: 'c2f2e6eadb548647da79754ceabc8930d12211c5',
    name,
    codes,
    withdrawals,
    rows,
    combined,
    ...aggregate(rows)
  };
  if (path) {
    if (!path.endsWith('.json.gz')) throw Error('Use a fresh compressed result');
    writeFileSync(path, gzipSync(JSON.stringify(report, round) + '\n', { level: 9 }), { flag: 'wx' });
  }
  console.log(JSON.stringify({ total: report.total, replayed: report.replayed, combined }, round));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await study(process.argv[2], process.argv[3]);
