// Public frames only. Reset between experiments. Family labels and the full
// origin graph belong to the evaluator, opaque receipts to the predictor.
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { methodEffects } from '../../../../../src/sic/algebra/method-effect.ts';
import { scorePredictions } from '../../../../../src/sic/algebra/risk.ts';
import { learnField } from '../../../../../src/sic/algebra/field-memory.ts';
import { revise } from '../../../../../src/sic/algebra/revision.ts';
import { heldSources } from '../held-methods.mjs';
import {
  inferDisplacement,
  projectDisplacement,
  observeContinuation,
  recallContinuation,
  sameImage,
} from '../../../../../src/sic/algebra/displacement.ts';
const digest = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const families = {
  layers: ['DIMS', 'DIM2', 'DIM3', 'DIM4'],
  path: ['HDLE', 'HDL2', 'HDL3'],
  constellation: Array.from({ length: 18 }, (_, i) => 'SS' + String(i + 1).padStart(2, '0')),
};
const catalogue = Object.fromEntries(
  Object.entries(families).flatMap(([family, games]) => games.map((game) => [game, { game, family }])),
);
export const reserve = new Set(['DIM4', 'SS02', 'SS03', 'SS05', 'SS06', 'SS08', 'SS09', 'SS10']);
export async function trajectories(code, paths) {
  const rows = [];
  const game = createGameDispatcher();
  for (const [j, path] of paths.entries()) {
    let state = await game.dispatch({ type: 'load', code, level: 1 });
    const history = [state.frame];
    for (const actionId of path) {
      assert.ok(state.availableActionIds.includes(actionId));
      const next = await game.dispatch({ type: 'action', actionId, data: {} });
      if (next.level !== 1 || next.levelsCompleted) break;
      history.push(next.frame);
      if (next.state !== 'NOT_FINISHED') break;
      state = next;
    }
    const token = digest([code, j]);
    for (let i = 1; i < history.length - 1; i++)
      if (path[i] === path[i - 1]) {
        const [a, b, after] = history.slice(i - 1, i + 2);
        const input = digest([token, path[i]]),
          receipt = digest([token, i - 1, a, b]);
        const step = inferDisplacement(a, b, input, receipt);
        const scene = step && projectDisplacement(step, b);
        const query = scene && {
          frames: [a, b],
          sites: step.patch.map(({ x, y }) => [x, y]),
          step: step.offset,
        };
        rows.push({
          token,
          i,
          stationary: sameImage(a, b),
          query,
          scene,
          after,
          receipt: digest([token, i, b, after]),
        });
      }
  }
  return rows;
}
function route(included, records) {
  const history = included.flatMap(({ origin, group }) =>
    records[origin.source].flatMap((t) => {
      const s = t.scene;
      if (!s) return [];
      const forecasts = { stay: s.b, step: s.slide()?.frame };
      return [
        {
          role: 'project',
          facts: { exposure: s.exposure },
          receipt: t.receipt,
          prefix: t.receipt,
          group,
          limit: 1,
          version: 'one',
          attempts: Object.entries(forecasts).map(([method, frame]) => ({
            method,
            expanded: 1,
            length: frame && sameImage(frame, t.after) ? 1 : null,
          })),
        },
      ];
    }),
  );
  const choose = methodEffects(history, 'one');
  const method = new Map();
  return (exposure) => {
    if (!method.has(exposure)) {
      const choice = choose({
        role: 'project',
        when: { exposure },
        baseline: 'stay',
        alternative: 'step',
        limit: 1,
        budget: 10000,
      });
      const support = history.filter((t) => t.facts.exposure === exposure);
      const successes = support.filter((t) =>
        t.attempts.some((a) => a.method === choice.method && a.length !== null),
      ).length;
      // Fixed Laplace smoothing on other games. Descriptive only; repeated
      // commands in a trajectory are correlated.
      method.set(exposure, { ...choice, estimate: (successes + 1) / (support.length + 2) });
    }
    return method.get(exposure);
  };
}
const models = [
  { id: 'uniform', replaces: 'direct', predict: (r) => r.uniform },
  { id: 'layer', replaces: 'substrate', predict: (r) => r.layer },
];
const empty = () => ({ issued: 0, exact: 0, motion: 0, wrong: 0 });
function count(r, frame, { scene, after }) {
  if (!frame) return;
  r.issued++;
  if (!sameImage(frame, after)) {
    r.wrong++;
    return;
  }
  r.exact++;
  if (!sameImage(scene.b, after)) r.motion++;
}
function fitBank(included, records) {
  const donors = included.flatMap(({ origin, group }) =>
    records[origin.source].flatMap((t) =>
      t.scene ? observeContinuation(t.scene, t.after, group, t.receipt) : [],
    ),
  );
  const training = included.flatMap(({ origin }) =>
    records[origin.source]
      .filter((t) => t.scene?.exposure === 'same')
      .map((t) => ({
        sample: t.query,
        source: t.scene.premises[0].sources[0],
        input: t.scene.role.input,
        after: t.receipt,
        value: JSON.stringify(t.query.sites.map(([x, y]) => t.after[y][x])),
        provenance: 'observation',
      })),
  );
  const field = learnField(training, 2, 100000);

  return { memory: recallContinuation(donors), field, select: route(included, records) };
}
// The reserved cross-family cohort is removed before any source reset.
export async function fitOutside(target) {
  const origins = Object.keys(catalogue)
    .filter((k) => !reserve.has(k))
    .map((source) => ({ source, id: digest(source) }));
  const { included } = heldSources({ catalogue, target, origins });
  const records = {};
  for (const {
    origin: { source },
  } of included)
    records[source] = await trajectories(
      source,
      Array.from({ length: 4 }, (_, i) => Array(8).fill(i + 1)),
    );
  return fitBank(included, records);
}
export async function study(paths = Array.from({ length: 4 }, (_, i) => Array(8).fill(i + 1))) {
  const ids = Object.keys(catalogue);
  const origins = ids.filter((k) => !reserve.has(k)).map((source) => ({ source, id: digest(source) }));
  const records = Object.fromEntries(
    await Promise.all(ids.map(async (c) => [c, await trajectories(c, paths)])),
  );
  const results = [];
  const banks = new Map();
  for (const code of ids) {
    const { included } = heldSources({ catalogue, target: code, origins });
    assert.ok(
      included.every(({ origin: { source } }) => catalogue[source].family !== catalogue[code].family),
    );
    const bank = digest(included.map((x) => x.group));
    if (!banks.has(bank)) {
      banks.set(bank, fitBank(included, records));
    }
    const { memory, field, select } = banks.get(bank);
    const methods = Object.fromEntries(
      [
        'rest',
        'constantFloor',
        'restore',
        'fixed',
        'local',
        'prefixes',
        'donors',
        'induced',
        'strategy',
        'plain',
      ].map((x) => [x, empty()]),
    );
    const examples = [],
      reviews = [],
      receipts = [],
      ratings = [];
    const report = {
      code,
      batch: reserve.has(code) ? 'reserved' : 'development',
      family: catalogue[code].family,
      donors: included.length,
      opportunities: records[code].length,
      visible: 0,
      stationary: 0,
      conflicts: 0,
      selector: field.candidates,
      examplesUsed: field.observations,
      methods,
      examples,
      reviews,
    };
    const local = new Map(),
      prefixes = [];
    for (const t of records[code]) {
      const { scene: s, after, token } = t;
      if (t.stationary) report.stationary++;
      if (!s) continue;
      report.visible++;
      const history = local.get(token) ?? [];
      const guess = memory(s, 100000),
        noRecall = recallContinuation(history)(s, 100000);
      if (guess.status === 'conflict') report.conflicts++;
      const restore = s.slide()?.frame;
      const values = field.forecast(t.query);
      const induced =
        guess.kind === 'rest' ? s.b : guess.kind === 'slide' && values ? s.slide(values)?.frame : undefined;
      const decision = select(s.exposure);
      const strategy = decision.method === 'stay' ? s.b : decision.method === 'step' ? restore : undefined;
      if (strategy) ratings.push({ probability: decision.estimate, success: sameImage(strategy, after) });
      const forecasts = {
        strategy,
        plain: s.exposure === 'same' ? s.slide(false)?.frame : s.b,
        induced,
        rest: s.b,
        constantFloor: s.slide(false)?.frame,
        restore,
        fixed: s.exposure === 'same' ? restore : s.b,
        local: noRecall.frame,
        prefixes: recallContinuation(prefixes)(s, 100000).frame,
        donors: guess.frame,
      };
      for (const [model, frame] of Object.entries(forecasts)) count(methods[model], frame, t);
      if (
        examples.length < 3 &&
        guess.frame &&
        (!sameImage(guess.frame, after) ||
          (restore && !sameImage(forecasts.constantFloor, after) && sameImage(restore, after)))
      ) {
        examples.push({
          step: t.i,
          exposure: s.exposure,
          guess: guess.kind,
          exact: sameImage(guess.frame, after),
          receipt: t.receipt,
          source: guess.prediction.matches[0].receipt,
        });
      }
      // Evaluate a *pre-declared* pair of laws. Each comparison is on the
      // same slide hypothesis. Only here may the current return enter memory.
      if (s.exposure === 'same' && restore) {
        const entry = {
          sample: { uniform: digest(forecasts.constantFloor), layer: digest(restore) },
          source: s.premises[0].sources[0],
          input: s.role.input,
          after: t.receipt,
          value: digest(after),
          provenance: 'observation',
        };
        receipts.push(entry);
        const revision = revise('frame', models, receipts, 1000);
        if (revision.revisions.at(-1)?.receipt === entry.after) {
          reviews.push({
            previous: revise('frame', models, receipts.slice(0, -1), 1000).active,
            replacement: revision.active,
            replayed: revision.observations,
            step: t.i,
          });
        }
      }
      history.push(...observeContinuation(s, after, token, t.receipt));
      local.set(token, history);
      prefixes.push(...observeContinuation(s, after, token, t.receipt));
    }
    report.calibration = scorePredictions(ratings);
    results.push(report);
  }
  return results;
}
if (import.meta.main) {
  const results = await study();
  writeFileSync(process.argv[2], JSON.stringify(results, null, 2) + '\n');
  for (const batch of ['development', 'reserved']) {
    const group = results.filter((r) => r.batch === batch);
    const sum = (f) => group.reduce((n, r) => n + f(r), 0);
    console.log(
      batch,
      sum((r) => r.opportunities),
      sum((r) => r.visible),
      sum((r) => r.conflicts),
    );
    for (const k of Object.keys(results[0].methods))
      console.log(k, ...Object.keys(empty()).map((key) => sum((r) => r.methods[k][key])));
  }
}
