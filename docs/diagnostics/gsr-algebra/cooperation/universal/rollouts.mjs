import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { proposeContinuation, validateContinuation } from '../../../../../src/sic/algebra/continuation.ts';
import { sampleField } from '../../../../../src/sic/algebra/field-memory.ts';
import {
  sameImage,
  observeContinuation,
  recallContinuation,
} from '../../../../../src/sic/algebra/displacement.ts';
import { fitOutside, reserve, trajectories } from './motion-worlds.mjs';

const digest = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const options = [1, 2, 3, 4],
  limit = 6;
export function turns(length) {
  let paths = [[]];
  for (let j = 0; j < length; j++)
    paths = paths.flatMap((p) => options.filter((x) => x !== p.at(-1)).map((x) => [...p, x]));
  return paths;
}
const starts = turns(3);
const empty = () => ({
  exactStops: 0,
  premature: 0,
  refuted: 0,
  unknown: 0,
  budget: 0,
  gestures: 0,
  matched: 0,
});
export async function* experiments(code, transform, paths, predict, seen = new Set()) {
  const game = createGameDispatcher();
  const play = (actionId) => game.dispatch({ type: 'action', actionId, data: {} });
  for (const [i, commands] of paths.entries()) {
    let state = await game.dispatch({ type: 'load', code, level: 1 });
    const read = (f) => (transform ? f[0].map((_, x) => f.map((row) => 100 - row[x])) : f);
    for (const x of commands.slice(0, -1)) state = await play(x);
    if (state.level !== 1) continue;
    const input = commands.at(-1);
    const a = read(state.frame);
    const b = read((await play(input)).frame);
    const receipt = digest([a, b, input]);
    if (seen.has(receipt)) continue;
    seen.add(receipt);
    if (sameImage(a, b)) {
      yield { i, receipt, stationary: true };
      continue;
    }
    const opaque = digest([transform, code, input]);
    const plans = predict(a, b, opaque, receipt, limit);
    // Only now is the environment allowed to respond. Subsequent readings
    // after a cut are the evaluator's holdout, not feedback to the policy.
    const future = [];
    let before = b,
      contact = null;
    for (let j = 0; j <= limit; j++) {
      const next = await play(input);
      if (next.level !== 1 || next.levelsCompleted) break;
      const frame = read(next.frame);
      future.push(frame);
      if (sameImage(frame, before)) {
        contact = j;
        break;
      }
      before = frame;
    }
    yield { i, receipt, plans, contact, future };
  }
}

async function runOne(code, prior, transform) {
  const results = { code, inputs: starts.length, distinct: 0, moved: 0, ends: 0, models: {}, rivals: [] };
  const predict = (a, b, opaque, receipt, limit) =>
    Object.entries(prior).map(([key, bank]) => [
      key,
      proposeContinuation(a, b, opaque, receipt, bank, limit),
    ]);
  for await (const { i, receipt, plans, contact, future, stationary } of experiments(
    code,
    transform,
    starts,
    predict,
  )) {
    results.distinct++;
    if (stationary) continue;
    results.moved++;
    if (contact !== null) results.ends++;
    for (const [key, plan] of plans) {
      const r = (results.models[key] ??= empty());
      const responses = future.slice(0, plan.frames.length);
      const v = validateContinuation(plan.frames, responses);
      const count = v.status === 'refuted' ? v.step : responses.length;
      r.gestures += count + Number(v.status === 'refuted');
      r.matched += count;
      if (v.status === 'refuted') r.refuted++;
      else if (plan.status === 'budget') r.budget++;
      else if (plan.status !== 'contact' || v.status !== 'verified') r.unknown++;
      else if (contact === plan.frames.length) r.exactStops++;
      else r.premature++;
    }
    if (
      results.rivals.length < 2 &&
      plans[0][1].frames.length &&
      contact === plans[0][1].frames.length &&
      plans[0][1].status === 'contact' &&
      validateContinuation(plans[0][1].frames, future.slice(0, contact)).status === 'verified'
    )
      results.rivals.push({ i, receipt, contact });
  }
  return results;
}

export async function rollouts(transform = false) {
  // All seven held games belong to one family. The same blinded library is
  // frozen for all of them before the first target interaction.
  const { memory, field } = await fitOutside([...reserve][0]);
  assert.ok(field.candidates.length);
  const lookup = (q) => sampleField(q, { lag: 1, along: 0, across: 0 });
  const choose = (s) => memory(s, 100000).kind;
  const prior = {
    borrowed: { choose, read: field.forecast },
    fixed: { choose: (s) => (s.exposure === 'same' ? 'slide' : 'rest'), read: lookup },
    momentum: { choose: () => 'slide', read: lookup },
    withoutTurn: { choose, read: field.forecast, translationOnly: true },
  };
  const data = [];
  for (const code of reserve) {
    // Additional local-only control. Same games receive 32 calibration
    // commands. The other policies cannot observe these data.
    const local = await trajectories(
      code,
      options.map((k) => Array(8).fill(k)),
    );
    const within = recallContinuation(
      local.flatMap((t) => (t.scene ? observeContinuation(t.scene, t.after, 'own', t.receipt) : [])),
    );
    data.push(
      await runOne(
        code,
        { ...prior, local: { choose: (s) => within(s, 100000).kind, read: lookup } },
        transform,
      ),
    );
  }
  const total = (key) => data.reduce((sum, row) => sum + row[key], 0);
  const models = Object.fromEntries(
    Object.keys(data[0].models).map((k) => [
      k,
      Object.fromEntries(
        Object.keys(empty()).map((c) => [c, data.reduce((v, r) => v + (r.models[k]?.[c] ?? 0), 0)]),
      ),
    ]),
  );
  return { data, distinct: total('distinct'), moved: total('moved'), ends: total('ends'), models };
}
if (import.meta.main) {
  const base = await rollouts(),
    changed = await rollouts(true);
  assert.deepEqual(base.models, changed.models);
  writeFileSync(process.argv[2], JSON.stringify({ base, changed }, null, 2) + '\n');
  console.log(base.distinct, base.moved, base.ends, base.models);
}
