// Development examiner only. IDs and the comparison against older records
// are outside the learner and do not influence a command or a forecast.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { firstChange } from '../../unified/continuous-play.mjs';
import { metrics, execute, pilot, transfer } from './openings.mjs';
import { summarize, aggregate, divergence, equalDynamics } from './decisions.mjs';
import { policy as earlier } from './evolution.mjs';

export const policy = Object.freeze({ ...earlier, supports: true, recruit: true });
const withdraw = (id) => ({ withdraw: [id] });
const operating = (contactSearch) => ({ contactSearch, direct: true });
export const interventions = Object.freeze({
  previous: { supports: false, recruit: false },
  unlinked: { supports: false, recruit: false, unlinked: true, direct: true },
  shortage: { recruit: false },
  joint: operating('joint'),
  useful: operating('useful'),
  opposite: operating('opposite'),
  single: operating('single'),
  banks: withdraw('world.network.quotient'),
  price: withdraw('reasoning.navigation.weighted'),
  payment: withdraw('world.flow.demand'),
  holders: withdraw('reasoning.factor.join'),
  allocation: withdraw('reasoning.constraints.inject'),
  attention: withdraw('mobilization.attention.coverage'),
  condition: withdraw('reasoning.evidence.certificate'),
  revision: withdraw('reasoning.revision.disprove'),
  fixed: { fixedDynamics: true }
});
const round = (_, v) => (Number.isFinite(v) && !Number.isInteger(v) ? +v.toFixed(6) : v);
const host = 'c2f2e6eadb548647da79754ceabc8930d12211c5';
function prior() {
  const saved = ['diagnostics', 'transfer'].flatMap((group) => {
    const file = new URL('../../../docs/knowledge/atlas/AC9c-' + group + '.json.gz', import.meta.url);
    const data = JSON.parse(gunzipSync(readFileSync(file)));
    assert.deepEqual(data.policy, earlier);
    assert.equal(data.protocol, 'AC9c');
    assert.equal(data.host, host);
    return data.rows;
  });
  assert.deepEqual(
    saved.map((r) => r.code),
    [...pilot, ...transfer]
  );
  return new Map(saved.map((v) => [v.code, v]));
}
function compare(run, known) {
  assert.equal(run.row.hash, known.hash);
  assert.deepEqual(run.row.cost, known.cost);
  assert.equal(run.row.stopped, known.stopped);
  assert.equal(run.row.proof.count, known.replay);
}
function inspect(run) {
  const samples = [];
  let active = false;
  for (const [i, d] of run.row.decisions.entries()) {
    const p = d.before.candidate?.proof;
    if (!p) continue;
    const start = !!p.project.support && !p.continuing;
    if (start) active = true;
    if (p.project.enlisted) {
      assert(p.project.investigation.edges <= 24000);
      assert(p.project.investigation.expanded <= 1800);
      assert(p.project.enlisted.projections <= 1024);
    }
    if (active)
      samples.push({
        at: i + 1,
        command: d.before.candidate.command,
        credit: d.credit,
        prior: p.laws,
        op: p.preview.op,
        participants: p.role,
        goal: p.goals[0],
        gap: p.gap,
        ...(start || !p.continuing
          ? { proposal: p.project, calculated: p.calculations, open: p.open, effort: p.effort }
          : {}),
        forecast: d.before.q?.forecast,
        result: d.replyA,
        revisedEffort: run.diagnostics[i].effort
      });
    if (d.credit) active = false;
  }
  return samples;
}
async function examine(code, known, cohort, arms) {
  const a = await execute(code, policy);
  assert.deepEqual(a.row.opening, known.opening);
  const row = {
    code,
    opening: a.row.opening,
    model: summarize(a, true),
    samples: inspect(a),
    withdrawals: {}
  };
  cohort.model.push(...a.diagnostics);
  const b = await execute(code, { ...policy, direct: true });
  equalDynamics(a, b);
  const interim = (run) =>
    run.row.decisions.map((d) =>
      d.before.candidate?.proof.calculations.filter((x) => x.carry != null).map((t) => [t.term, t.carry])
    );
  assert.deepEqual(interim(a), interim(b));
  row.direct = summarize(b, true);
  cohort.direct.push(...b.diagnostics);
  const fresh = await execute(code, policy, { fresh: true });
  equalDynamics(a, fresh);
  assert.deepEqual(a.row.decisions, fresh.row.decisions);
  row.fresh = summarize(fresh);
  const ordinary = await execute(code, {}, { mode: 'reference' }),
    cleared = await execute(code, {}, { mode: 'reference', resetBoth: true });
  compare(ordinary, known.ordinary);
  compare(cleared, known.cleared);
  const observer = await execute(code, policy, { mode: 'observe' });
  assert(!firstChange(ordinary.row, observer.row));
  assert.equal(observer.row.hash, ordinary.row.hash);
  assert.equal(observer.row.challenger.counts.selected, 0);
  const witness = (t) => [t.before.ordinary, t.before.w, t.replyB];
  assert.deepEqual(ordinary.row.decisions.map(witness), observer.row.decisions.map(witness));
  row.ordinary = { ...summarize(ordinary), difference: divergence(a, ordinary) };
  row.cleared = { ...summarize(cleared), difference: divergence(a, cleared) };
  row.observing = summarize(observer, true);
  for (const [name, delta] of Object.entries(arms)) {
    const run = await execute(code, { ...policy, ...delta });
    assert.deepEqual(run.row.opening, row.opening);
    const data = summarize(run, true);
    if (name === 'previous') {
      compare(run, known.model);
      assert.equal(data.decisionsHash, known.model.decisionsHash);
    }
    const evidence = inspect(run);
    row.withdrawals[name] = { ...data, difference: divergence(a, run), examples: evidence.slice(0, 4) };
  }
  return row;
}
export async function study(group, file) {
  const groups = { pilot, transfer, access: ['SS07', 'SS09', 'SS10'] };
  assert(Object.hasOwn(groups, group));
  const known = prior(),
    rows = [],
    cohort = { model: [], direct: [] };
  const arms =
    group === 'access'
      ? interventions
      : Object.fromEntries(
          ['previous', 'joint', 'single', 'holders', 'fixed'].map((k) => [k, interventions[k]])
        );
  for (const code of groups[group]) {
    const row = await examine(code, known.get(code), cohort, arms);
    rows.push(row);
    console.log(code, row.model.won, row.model.steps, row.model.hash);
  }
  const combined = Object.fromEntries(
    Object.entries(cohort).map(([key, clocks]) => [key, metrics(clocks)])
  );
  const report = {
    protocol: 'AC10a',
    host,
    previous: '91f400a250f00204866f843f81dcdc8cbda2605d',
    group,
    policy,
    interventions: arms,
    rows,
    combined,
    ...aggregate(rows)
  };
  console.log(JSON.stringify({ total: report.total, replayed: report.replayed }, round));
  if (file) {
    assert(file.endsWith('.json.gz'));
    writeFileSync(file, gzipSync(JSON.stringify(report, round) + '\n', { level: 9 }), { flag: 'wx' });
  }
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await study(process.argv[2], process.argv[3]);
