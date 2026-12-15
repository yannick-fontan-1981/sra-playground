import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { read, save } from './archive.mjs';
import {
  scope,
  counters,
  masked,
  measureSubsetScene,
  subsetFeedback,
  readChoices,
  judgeExperiment,
  publicFrameHash,
} from './lecteur.mjs';

const clicks = (x, y) => 'ACTION6:' + x + ',' + y;
const counts = (arr) => arr.reduce((t, v) => ((t[v] = (t[v] ?? 0) + 1), t), {});
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const hash = (ref) => ref.split(':frame:')[1];

async function check(run) {
  const rows = JSON.parse(gunzipSync(readFileSync(new URL(run.code + '.json.gz', import.meta.url))));
  assert.equal(run.actions, rows.length);
  assert.deepEqual(run.current, run.prior);
  const tests = [],
    alternatives = [],
    changes = [];
  const measured = new Map();
  let unknown = 0,
    blocked = 0;
  for (const [i, { before: r, ticket: t, after: q }] of rows.entries()) {
    const { order, source, level, decision: d } = r;
    const action = clicks(t.data.x, t.data.y);
    assert.equal(t.at, source);
    assert.equal(t.actionIndex, r.index);
    assert.equal(t.action, 'ACTION6');
    assert.equal(order, i + 1);
    assert.equal(run.issued[i], action);
    const after = t.outcome.observation_ref;
    assert.equal(hash(source), await publicFrameHash(r.frame));
    if (q.done === level - 1) assert.equal(hash(after), await publicFrameHash(q.frame));
    if (r.index) continue;
    let plan, reading, effect, chosen, other, charge, modelValue, review;
    const alternativesForDecision = d.comparisons ?? [];
    alternatives.push(...alternativesForDecision);
    if (d.domain) {
      const remaining =
        run.current.levels[level - 1].limit - rows.slice(0, i).filter((z) => z.before.level === level).length;
      const propose = () => scope(r, remaining);
      const actual = await propose();
      assert.deepEqual(actual.choice, d.chosen);
      assert.deepEqual(actual.projection, d.projection);
      assert.deepEqual(actual.comparisons, d.comparisons);
      const counter = await masked(propose);
      chosen = clicks(...d.chosen.point);
      other = counter ? clicks(...counter.choice.point) : null;
      const scene = measureSubsetScene(r.frame),
        future = measureSubsetScene(q.frame);
      const feedback = subsetFeedback(r.frame, q.frames, scene);
      if (order === 3) {
        const marker = scene.controls.filter(
          (c) =>
            d.domain.navigation[JSON.stringify(c.shape)] &&
            same(scene.scope_members[c.color], d.chosen.group),
        );
        assert.equal(marker.length, 1);
        assert.equal(r.available, 1);
      }
      plan = actual.projection;
      if (plan) {
        const tested =
          feedback?.status === 'sealed_scope_feedback' &&
          same(
            [...feedback.tested].sort((a, b) => a - b),
            [...d.chosen.group].sort((a, b) => a - b),
          );
        const stable = future && future.universe_ref === scene.universe_ref && q.done === level - 1;
        effect = stable ? [+same(scene.focus, future.focus)] : null;
        reading = tested ? [+(feedback.label === 'GLOBAL')] : null;
        if (tested) {
          const prior = measured.get(plan.evidence[0]);
          if (plan.access === 'measured') {
            assert.ok(plan.evidence.length === 1 && r.proof.includes(plan.evidence[0]));
            assert.equal(prior?.shape, d.chosen.shape);
            assert.deepEqual(effect, [1]);
          }
          if (effect?.[0] === 1) measured.set(after, { shape: d.chosen.shape, order });
          charge = prior?.order ?? null;
        } else {
          assert.equal(plan.access, 'hypothetical');
          assert.equal(plan.effects, null);
          unknown++;
        }
      } else if (d.chosen.shape && d.domain.navigation[d.chosen.shape]) blocked++;
    } else {
      if (d.belief.models.length < 2) continue;
      assert.deepEqual(readChoices(r.frame), d.scene);
      const normal = counters(r),
        without = await masked(() => counters(r));
      assert.equal(normal.chosen.index, d.chosen);
      assert.deepEqual(
        normal.options.map((o) => o.projection ?? null),
        d.projections,
      );
      assert.deepEqual(normal.comparisons, d.comparisons);
      assert.ok(!without.options.some((o) => o.contrast));
      plan = normal.chosen.projection;
      chosen = plan.action;
      other = without.chosen.projection.action;
      modelValue = {
        wins: normal.chosen.wins,
        cost: normal.chosen.cost,
        withoutWins: without.chosen.wins,
        withoutCost: without.chosen.cost,
      };
      const f = readChoices(q.frame);
      assert.equal(f.energy, d.scene.energy - 1);
      assert.deepEqual(
        f.offers,
        d.scene.offers.filter((_, k) => k !== d.chosen),
      );
      reading = effect = f.values;
    }
    assert.equal(chosen, action);
    if (chosen !== other) changes.push({ order, level, action, other });
    if (!plan) continue;
    assert.equal(plan.action, action);
    assert.equal(plan.source, source);
    review = judgeExperiment(plan, { source, action, after, horizon: 1, effect, reading });
    assert.equal(review.contradiction, false);
    if (reading) {
      assert.ok(review.reading.length && review.reading.length <= plan.remaining);
      const following = rows[i + 1]?.before;
      assert.equal(following.level, level);
      if (d.domain) assert.deepEqual(following.decision.domain.possible, review.reading);
      else if (!following.index) assert.deepEqual(following.decision.belief.models, review.reading);
      else assert.equal(review.reading.length, d.belief.models.length);
    }
    tests.push({
      order,
      level,
      action,
      other,
      access: plan.access,
      acquired: charge,
      evidence: plan.evidence,
      models: plan.models.length,
      groups: plan.groups.map((g) => g.length),
      C13: !!plan.contrast,
      modelValue,
      effect,
      reading,
      kept: review.reading?.length ?? null,
      comparisons: counts(alternativesForDecision.map((q) => q.effect + '/' + q.information)),
    });
  }
  const pairs = counts(alternatives.map((q) => q.effect + '/' + q.information));
  const rescues = tests
    .filter((x) => x.modelValue && x.modelValue.wins > x.modelValue.withoutWins)
    .map((x) => x.order);
  console.log(run.code, rows.length, {
    pairs,
    rescues,
    tests: tests.length,
    unknown,
    blocked,
    changes: changes.length,
  });
  return { code: run.code, pairs, rescues, unknown, blocked, changes, tests };
}
const runs = read('parcours');
const recap = [];
for (const x of runs) recap.push(await check(x));
const withdrawal = read('retrait');
const dico = runs.find((t) => t.code === 'DICO');
assert.equal(withdrawal.code, dico.code);
assert.equal(withdrawal.changesAt, 2);
assert.equal(withdrawal.reason, 'level_action_budget');
assert.deepEqual(
  withdrawal.current.levels.map((l) => [l.won, l.actions]),
  [
    [true, 22],
    [true, 11],
    [true, 38],
    [true, 61],
    [false, 80],
  ],
);
assert.equal(withdrawal.actions, withdrawal.proof.length);
assert.equal(
  withdrawal.proof.every((p, i) => p.order === i + 1 && p.at !== p.after),
  true,
);
assert.deepEqual(
  withdrawal.current.levels.map((l) => l.limit),
  dico.current.levels.slice(0, 5).map((l) => l.limit),
);
assert.deepEqual(
  recap.map((r) => r.changes.length),
  [0, 0, 23],
);
assert.deepEqual(
  recap.map((r) => r.rescues.length),
  [3, 2, 0],
);
assert.equal(recap[2].unknown, 1);
assert.equal(recap[2].tests.filter((t) => t.access === 'measured' && t.acquired).length, 22);
if (process.argv.includes('--save')) save('conditions', recap);
else assert.deepEqual(JSON.parse(JSON.stringify(recap)), read('conditions'));
