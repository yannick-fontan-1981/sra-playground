// Public development only. The comparison of sealed outputs is deliberately
// outside the factories and cannot feed an identity or a problem to them.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { firstChange } from '../../unified/continuous-play.mjs';
import { digest } from '../../unified/harness.mjs';
import { pilot, transfer, execute, metrics } from './openings.mjs';
import { aggregate, divergence, summarize, equalDynamics } from './decisions.mjs';
import { policy as previous } from './composition.mjs';

export const policy = Object.freeze({ ...previous, silhouettes: true });
export const host = 'c2f2e6eadb548647da79754ceabc8930d12211c5';
export const parent = '8bc7fca891036269b5e704c7ae567967e74e12fe';
const remove = (id) => ({ withdraw: [id] });
export const changes = Object.freeze({
  directJoint: { globalOnly: true, direct: true },
  continuousJoint: { globalOnly: true, sustained: true, direct: true },
  scheduledOnly: { staticSchedule: true },
  noReservation: { noReservation: true },
  noSubstitute: { noSubstitute: true },
  agentGoal: { agentOnly: true },
  cargoGoal: { cargoOnly: true },
  noBands: { noBands: true },
  push: { uniformPush: true },
  fixed: { fixedDynamics: true },
  noConfirm: { noConfirmContact: true },
  cuts: remove('world.terrain.bridge'),
  halls: remove('reasoning.constraints.hall'),
  assignments: remove('reasoning.constraints.inject'),
  order: remove('reasoning.planning.linearize'),
  radius: remove('world.geometry.ray'),
  binding: remove('world.goal.binding'),
  palette: remove('world.symmetry.colorRenaming'),
  cavity: remove('world.shapes.hollow'),
  induction: remove('reasoning.induction.mode'),
  revision: remove('reasoning.revision.disprove'),
  funding: remove('mobilization.protection.funding'),
  planes: { without: ['free'] },
  grid: { without: ['grid'] },
  finite: { without: ['finite'] },
  mixed: { without: ['gatedGrid'] }
});
const round = (_, x) => (Number.isFinite(x) && !Number.isInteger(x) ? +x.toFixed(6) : x);
function earlier(group) {
  const url = new URL('../../../docs/knowledge/atlas/AC10a-' + group + '.json.gz', import.meta.url);
  const r = JSON.parse(gunzipSync(readFileSync(url)));
  assert.equal(r.protocol, 'AC10a');
  assert.equal(r.host, host);
  assert.deepEqual(r.policy, previous);
  return r.rows;
}
function check(book, run) {
  const a = summarize(run);
  for (const k of ['won', 'steps', 'cost', 'hash', 'replay', 'stopped', 'reason'])
    assert.deepEqual(book[k], a[k]);
}

// Erase ONLY the new opt-in output fields before checking identity of
// every decision, including every forecast, financial limit and feedback.
function passive(a, b) {
  assert.equal(a.row.hash, b.row.hash);
  const summary = { exposed: 0, trajectories: 0, states: 0, longest: 0, missing: 0 };
  const inspect = [];
  for (const [i, d] of b.row.decisions.entries()) {
    const x = a.row.decisions[i],
      before = structuredClone(d.before);
    const e = before.candidate.proof.evidence;
    assert.deepEqual(e, before.q.evidence);
    assert.equal(e.scope.horizon, before.candidate.proof.trajectory.ops.length);
    assert.deepEqual(e.frame.centers, before.candidate.proof.trajectory.centers);
    summary.exposed++;
    if (e.scope.states) {
      const n = e.scope.states.length;
      summary.states += n;
      summary.trajectories++;
      summary.longest = Math.max(n, summary.longest);
      assert.equal(n, e.scope.horizon);
    } else summary.missing++;
    if (e.surface === 'overlaid-supports') {
      const p = before.candidate.proof;
      const r = d.replyA;
      assert.equal(e.scope.horizon, p.project.length);
      assert.deepEqual(e.scope.states[0], e.alternatives[0].positions);
      inspect.push({
        at: i + 1,
        command: before.candidate.command,
        prior: e.prior,
        op: e.op,
        turn: p.at,
        ...(p.continuing
          ? {}
          : {
              goals: p.goals,
              world: p.world,
              plan: p.project,
              ops: p.trajectory.ops,
              premises: e.premises,
              questions: p.calculations
            }),
        held: p.project.task,
        remaining: p.remaining,
        effort: p.effort,
        forecast: e.alternatives,
        terminal: before.candidate.terminal,
        credit: d.credit,
        result: r,
        beforeCost: p.cost
      });
    }
    delete before.candidate.proof.evidence;
    delete before.candidate.proof.trajectory;
    delete before.q.evidence;
    assert.deepEqual(before, x.before, 'side effects at ' + i);
    assert.deepEqual(d.replyA, x.replyA, 'reply at ' + i);
    assert.equal(d.credit, x.credit);
  }
  assert.equal(summary.exposed, a.row.steps.length);
  return { summary, inspect };
}

async function one(code, known, pool) {
  const a = await execute(code, policy);
  assert.equal(a.row.opening, known.opening);
  const result = { code, opening: a.row.opening, model: summarize(a, true), withdrawals: {} };
  pool.model.push(...a.diagnostics);
  const b = await execute(code, { ...policy, direct: true });
  equalDynamics(a, b);
  result.direct = summarize(b, true);
  pool.direct.push(...b.diagnostics);
  const fresh = await execute(code, policy, { fresh: true });
  equalDynamics(a, fresh);
  assert.deepEqual(a.row.decisions, fresh.row.decisions);
  result.fresh = summarize(fresh);
  const old = await execute(code, previous);
  check(known.model, old);
  const prior = summarize(old, true);
  assert.equal(prior.decisionsHash, known.model.decisionsHash);
  result.withdrawals.previous = { ...prior, difference: divergence(a, old) };
  const extra = await execute(code, { ...policy, exportPlan: true, exportEvidence: true });
  const { summary, inspect } = passive(a, extra);
  result.samples = inspect;
  result.withdrawals.passive = { ...summarize(extra), ...summary };
  const ordinary = await execute(code, {}, { mode: 'reference' });
  const cleared = await execute(code, {}, { mode: 'reference', resetBoth: true });
  check(known.ordinary, ordinary);
  check(known.cleared, cleared);
  const observer = await execute(code, policy, { mode: 'observe' });
  assert(!firstChange(ordinary.row, observer.row));
  assert.equal(observer.row.hash, ordinary.row.hash);
  const witness = (d) => [d.before.ordinary, d.before.w, d.replyB];
  assert.deepEqual(ordinary.row.decisions.map(witness), observer.row.decisions.map(witness));
  assert.equal(observer.row.challenger.counts.selected, 0);
  result.ordinary = { ...summarize(ordinary), difference: divergence(a, ordinary) };
  result.cleared = { ...summarize(cleared), difference: divergence(a, cleared) };
  result.observing = summarize(observer, true);
  console.log(code, result.model.won, result.model.steps, result.model.hash);
  if (code === 'DIM6') {
    result.comparisons = {};
    for (const [name, delta] of Object.entries(changes)) {
      const r = await execute(code, { ...policy, ...delta });
      assert.equal(r.row.opening, a.row.opening);
      const last = r.reports.at(-1);
      const v = summarize(r, true);
      result.comparisons[name] = {
        ...v,
        difference: divergence(a, r),
        last: last?.latest,
        first: r.row.decisions[0]?.before.candidate?.proof.project,
        end: r.row.decisions.at(-1)?.replyA
      };
      console.log(' ', name, v.won, v.steps, v.reason ?? v.hash.slice(0, 8));
    }
  }
  return result;
}
export async function study(group, file) {
  assert(['pilot', 'transfer'].includes(group));
  const codes = group === 'pilot' ? pilot : transfer,
    known = earlier(group),
    rows = [],
    pool = { model: [], direct: [] };
  for (const [i, code] of codes.entries()) {
    assert.equal(code, known[i].code);
    rows.push(await one(code, known[i], pool));
  }
  const combined = Object.fromEntries(Object.entries(pool).map(([k, v]) => [k, metrics(v)]));
  const extra = rows.flatMap((r) => Object.values(r.comparisons ?? {})).reduce((n, x) => n + x.replay, 0);
  const report = {
    protocol: 'AC11a',
    host,
    parent,
    policy,
    group,
    changes,
    rows,
    combined,
    extra,
    ...aggregate(rows)
  };
  if (file) {
    assert(file.endsWith('.json.gz'));
    writeFileSync(file, gzipSync(JSON.stringify(report, round) + '\n', { level: 9 }), { flag: 'wx' });
  }
  console.log(
    JSON.stringify({
      total: report.total,
      replayed: report.replayed,
      extra,
      trajectories: digest(rows.map((t) => t.model.hash))
    })
  );
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await study(process.argv[2], process.argv[3]);
