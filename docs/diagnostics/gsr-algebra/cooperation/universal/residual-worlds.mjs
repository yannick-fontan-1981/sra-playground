// Local revision of an externally trained predictor. Calibration is
// disjoint from the forward test. No new forecast sees its own response.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { proposeContinuation, validateContinuation } from '../../../../../src/sic/algebra/continuation.ts';
import { learnResidual } from '../../../../../src/sic/algebra/residual.ts';
import { sameImage } from '../../../../../src/sic/algebra/displacement.ts';
import { experiments, turns } from './rollouts.mjs';
import { fitOutside, reserve } from './motion-worlds.mjs';
const budget = 2000000;
const empty = () => ({
  distinct: 0,
  contacts: 0,
  stops: 0,
  premature: 0,
  unresolved: 0,
  refuted: 0,
  gestures: 0,
  matched: 0,
});
function evaluate(trial, frames, tally) {
  const {
    future,
    contact,
    plans: { status },
  } = trial;
  const responses = future.slice(0, frames.length);
  const v = validateContinuation(frames, responses);
  tally.distinct++;
  tally.contacts += Number(contact !== null);
  tally.gestures += v.step + Number(v.status === 'refuted');
  tally.matched += v.step;
  if (v.status === 'refuted') tally.refuted++;
  else if (status !== 'contact' || v.status !== 'verified') tally.unresolved++;
  else if (contact === frames.length) tally.stops++;
  else tally.premature++;
  return v;
}
function batch() {
  return {
    base: empty(),
    revised: empty(),
    fixed: 0,
    broken: 0,
    edits: 0,
    stalled: 0,
    abstained: 0,
    witnesses: [],
  };
}
function compare(trial, predictions, r) {
  const frames = predictions.map((p, i) => p ?? trial.plans.frames[i]);
  const { plans, receipt, future } = trial;
  const v = evaluate(trial, plans.frames, r.base),
    u = evaluate(trial, frames, r.revised);
  for (let i = 0; i < Math.min(future.length, plans.frames.length, frames.length); i++) {
    if (predictions[i] === undefined) r.abstained++;
    if (sameImage(frames[i], plans.frames[i])) continue;
    r.edits++;
    const before = sameImage(future[i], plans.frames[i]),
      after = sameImage(future[i], frames[i]);
    if (before && !after) r.broken++;
    if (!before && after) r.fixed++;
    if (!before && !after) r.stalled++;
    if (r.witnesses.length < 2) r.witnesses.push({ receipt, i, before, after, v, u });
  }
}
function predict(bank, learn) {
  return (a, b, input, receipt, limit) => {
    const sites = [],
      steps = [];
    const plan = proposeContinuation(
      a,
      b,
      input,
      receipt,
      {
        choose: bank.choose,
        read: (q) => {
          steps.push(q.step);
          sites.push(q.step.map((d, i) => d + Math.min(...q.sites.map((t) => t[i]))));
          return bank.read(q);
        },
      },
      limit,
    );
    const anchors = sites.slice(0, plan.frames.length);
    const revised = plan.frames.map((p, j) =>
      learn?.status === 'model' ? learn.predict('here', anchors[j], steps[j], p) : p,
    );
    return { ...plan, anchors, steps, revised };
  };
}
function calibration(trial) {
  const {
    plans: { frames, anchors, steps },
    future,
    receipt,
  } = trial;
  const samples = [];
  for (let i = 0; i < Math.min(frames.length, future.length); i++) {
    samples.push({
      scope: 'here',
      receipt: receipt + '/' + i,
      anchor: anchors[i],
      step: steps[i],
      projected: frames[i],
      observed: future[i],
    });
    if (!sameImage(frames[i], future[i])) break;
  }
  return samples;
}
async function experiment(code, transform, bank, depths) {
  const train = [],
    seen = new Set(),
    held = batch(),
    fresh = batch(),
    reserved = batch();
  for await (const t of experiments(code, transform, turns(3), predict(bank), seen)) {
    if (!t.stationary) train.push({ ...t, samples: calibration(t) });
  }
  // Cross validation at a spatial site. Exclude all paths predicting this
  // site, even those cut before the site. The other samples are local.
  const models = new Map(),
    fit = (a) => {
      const key = String(a);
      if (!models.has(key)) {
        const excluded = train.filter((t) => t.plans.anchors.every((x) => String(x) !== key));
        const evidence = excluded.flatMap((t) => t.samples);
        assert.ok(evidence.every((t) => String(t.anchor) !== key));
        models.set(key, learnResidual(evidence, budget));
      }
      return models.get(key);
    };
  for (const t of train) {
    const f = t.plans.frames.map((p, i) => {
      const a = t.plans.anchors[i];
      const law = fit(a);
      return law?.status === 'model' ? law.predict('here', a, t.plans.steps[i], p) : p;
    });
    compare(t, f, held);
  }
  const evidence = train.flatMap((t) => t.samples);
  const law = learnResidual(evidence, budget);
  const calibrationInputs = seen.size;
  for (const depth of depths) {
    for await (const t of experiments(code, transform, turns(depth), predict(bank, law), seen)) {
      if (t.stationary) continue;
      compare(t, t.plans.revised, depth > 5 ? reserved : fresh);
    }
  }
  return {
    code,
    calibrationInputs,
    additionalInputs: seen.size - calibrationInputs,
    evidence: evidence.length,
    law: law?.status ?? 'empty',
    axis: law?.axis,
    guards: law?.guards,
    choices: law?.choices,
    work: law?.work,
    folds: models.size,
    held,
    fresh,
    reserved,
  };
}
export async function testResiduals(transform = false, depths = [4, 5, 6]) {
  const { memory, field } = await fitOutside([...reserve][0]);
  const bank = { choose: (s) => memory(s, 100000).kind, read: field.forecast };
  const rows = [];
  for (const code of reserve) rows.push(await experiment(code, transform, bank, depths));
  const totals = {};
  for (const stage of ['held', 'fresh', 'reserved']) {
    const r = batch();
    delete r.witnesses;
    for (const row of rows)
      for (const key of Object.keys(r)) {
        if (typeof r[key] === 'number') r[key] += row[stage][key];
        else for (const k of Object.keys(r[key])) r[key][k] += row[stage][key][k];
      }
    totals[stage] = r;
  }
  return { depths, rows, totals };
}
if (import.meta.main) {
  const base = await testResiduals(),
    changed = await testResiduals(true);
  writeFileSync(process.argv[2], JSON.stringify({ base, changed }, null, 2) + '\n');
  assert.deepEqual(base.totals, changed.totals);
  console.log(base.rows.map((t) => [t.code, t.law, t.evidence, t.held.fixed, t.fresh.fixed, t.fresh.broken]));
  console.log(base.totals);
}
