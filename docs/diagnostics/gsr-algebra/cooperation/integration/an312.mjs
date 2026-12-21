import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { replays } from './an289-receipts.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { recallMotion, describeMotion } from '../../../../../src/gsa/motion-memory.mjs';
import { readBranch, revisePair, testRevision } from '../../../../../src/gsa/motion-inquiry.mjs';
import { diagnose } from '../../../../../src/gsa/investigation-choice.mjs';
import planned from './AN309-plans.json' with { type: 'json' };
import survey from './AN309-survey.json' with { type: 'json' };
import registry from './AN306-register.json' with { type: 'json' };
import frozen from './AN300-transfer.json' with { type: 'json' };
import first from './AN292-plans.json' with { type: 'json' };
const save = process.argv.includes('--write'),
  file = (n) => new URL(n, import.meta.url);
const digest = (p) => createHash('sha256').update(JSON.stringify(p)).digest('hex');
const load = (n) => JSON.parse(gunzipSync(readFileSync(file(n))));
const older = load('AN293-arms.gz');
const experiments = save
  ? Object.keys(planned).map((code) =>
      JSON.parse(gunzipSync(readFileSync(join(process.argv[3], code + '.policy.gz')))),
    )
  : load('AN311-arms.gz');
assert.deepEqual(
  experiments.map((x) => x.code),
  Object.keys(planned),
);
const samples = load('AN297-episodes.gz');
const held = {},
  cases = [],
  checks = [],
  counts = {};
const inc = (k) => (counts[k] = (counts[k] ?? 0) + 1);
const live = (p, b) => p[2] === b[2] && p[3] === b[3] && p[4] === 'NOT_FINISHED';
const equal = (p, q) => p.every((v, i) => v === q[i]);
const actionKey = (packet, command) => digest([packet, command.id, command.data ?? null]);
const start = ({ effects, packets }, until) => {
  let tree = new MotionTree(packets[0][0]);
  for (let i = 0; i < until; i++) {
    if (!live(packets[i + 1], packets[i])) tree = new MotionTree(packets[i + 1][0]);
    else {
      tree.forecast(effects[i][1]);
      tree.observe(packets[i + 1][0]);
    }
  }
  return tree;
};
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const summarize = (plan, arms) => {
  const [control, probe] = arms.map((arm) =>
    readBranch(plan, arm.every((p) => live(p, arm[0])) ? arm.map((p) => p[0]) : []),
  );
  const predictions = plan.simulation;
  return {
    control,
    probe,
    reason: diagnose(probe),
    direct: revisePair(control, probe),
    reverse: plan.contained ? undefined : revisePair(control, probe, true),
    firstMatched: probe.trace?.length
      ? same([probe.trace[0].a, probe.trace[0].b], predictions.contact)
      : null,
  };
};
for await (const game of replays()) {
  const { code, effects, packets, fold } = game;
  const policy = experiments.find((x) => x.code === code),
    early = older.find((x) => x.code === code);
  const row = {
    code,
    fold,
    steps: effects.length,
    questions: survey.survey[code],
    tested: !!policy,
    actions: 0,
    controlCredits: 0,
    probeCredits: 0,
  };
  cases.push(row);
  if (!early && !policy) continue;
  const seen = new Set(effects.map((e, i) => actionKey(packets[i], e[1])));
  const recall = recallMotion(samples, fold);
  for (const exp of [early, policy].filter(Boolean)) {
    const { plan, arms } = exp;
    assert.deepEqual(plan, exp === policy ? planned[code] : first[code]);
    const baseline = packets[plan.i];
    assert.equal(digest(baseline), plan.from);
    assert.deepEqual(effects[plan.i][1], plan.drive);
    assert.deepEqual(packets[plan.i + 1], arms[0][1]);
    if (exp === policy) {
      const ids = exp.restore ?? [];
      assert.equal(arms.length, 2 + ids.length);
      if (ids.length)
        assert.deepEqual(
          ids,
          arms[1][1][5].filter((id) => id >= 1 && id <= 5),
        );
      row.actions = arms.slice(0, 2).flat().length - 2;
      row.extraSteps = arms.slice(2).flat().length - ids.length;
      row.controlCredits = arms[0].at(-1)[3] - baseline[3];
      row.probeCredits = arms[1].at(-1)[3] - baseline[3];
      row.repeat = early?.plan.from === plan.from && same(early.plan.perturb, plan.perturb);
      row.result = summarize(plan, arms.slice(0, 2));
      row.restoration = arms.slice(2).map((arm, j) => {
        assert.deepEqual(arm.slice(0, 2), arms[1].slice(0, 2));
        return {
          command: ids[j],
          ...testRevision(
            plan,
            row.result.control,
            row.result.probe,
            arm.every((p) => live(p, baseline)) ? arm.map((p) => p[0]) : [],
          ),
        };
      });
    }
    // Score only the second step, excluding every state/command already in the
    // recorded policy or a prior fork of the same game. No fitting on these labels.
    const extra = baseline[5].filter(
      (id) => id >= 1 && id <= 5 && ![plan.drive.id, plan.perturb.id].includes(id),
    );
    for (const [index, arm] of arms.entries()) {
      assert.equal(digest(arm[0]), plan.from);
      if (exp === policy && index >= 2) continue;
      if (arm.length !== 3 || !arm.every((p) => live(p, baseline))) continue;
      const key = actionKey(arm[1], plan.drive);
      if (seen.has(key)) {
        inc('duplicates');
        continue;
      }
      seen.add(key);
      inc('freshSteps');
      const tree = start(game, plan.i);
      const initial = [plan.drive, plan.perturb, ...extra.map((id) => ({ id }))][index];
      assert(arm[0][5].includes(initial.id) && arm[1][5].includes(plan.drive.id));
      tree.forecast(initial);
      tree.observe(arm[1][0]);
      const f = tree.forecast(plan.drive);
      const forecasts = f.questions.map((q) => {
        const { facts, positions: p } = describeMotion(tree, q, f.at);
        const r = recall(facts);
        return {
          individual: p.individual,
          link: p.follow,
          stay: p.stay,
          analogy: p[r.predict],
          border: facts.outside ? p.stay : p.individual,
          hybrid: facts.outside ? p.stay : p[r.predict],
        };
      });
      if (forecasts.length) inc('questionSteps');
      const actual = tree.observe(arm[2][0]).questions;
      for (const [i, q] of actual.entries()) {
        if (!q.actual.b) {
          inc('missing');
          continue;
        }
        inc('readable');
        for (const [name, p] of Object.entries(forecasts[i])) {
          const metric = (held[name] ??= { hits: 0, error: 0 });
          metric.hits += +equal(p, q.actual.b);
          metric.error += Math.abs(p[0] - q.actual.b[0]) + Math.abs(p[1] - q.actual.b[1]);
        }
        checks.push({ code, key, anchor: q.a, target: q.b, forecast: forecasts[i], actual: q.actual.b });
      }
    }
  }
}
assert.equal(cases.length, 137);
assert.equal(registry.contracts.length, 443);
const tested = cases.filter((x) => x.tested);
const total = (k) => tested.reduce((n, x) => n + x[k], 0);
const outcome = {
  games: cases.length,
  eligible: tested.length,
  steps: total('actions'),
  extraSteps: total('extraSteps'),
  controlCredits: total('controlCredits'),
  probeCredits: total('probeCredits'),
  repeated: tested.filter((x) => x.repeat).length,
  controlled: tested.filter((x) => x.result.direct.unconditional !== 'open').length,
};
const restoration = tested.flatMap((x) => x.restoration);
const measured = restoration.filter((x) => x.status === 'matched');
const recovered = measured.filter((x) => x.prediction.choice === 'restored');
const revision = {
  trials: restoration.length,
  matched: measured.length,
  restored: recovered.length,
  restoredHits: recovered.filter((x) => x.hit).length,
  conditional: measured.filter((x) => x.hit).length,
  unconditional: measured.filter((x) => x.always).length,
};
const score = {
  revision,
  outcome,
  counts,
  held,
  gameCount: new Set(checks.map((x) => x.code)).size,
  main: frozen.stats,
  cases,
  checks,
};
const body = JSON.stringify(score) + '\n';
if (save) {
  writeFileSync(file('AN311-arms.gz'), gzipSync(JSON.stringify(experiments)));
  writeFileSync(file('AN312.json'), body);
}
assert.equal(readFileSync(file('AN312.json'), 'utf8').trim(), body.trim());
console.log(outcome, revision, counts, held, score.gameCount);
