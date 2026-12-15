// Controlled counterfactuals. Only the simulator knows the hidden constraint.
// The controller sees transformed public tiles, remapped inputs and effects.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import './native.mjs';
const [dir, name] = process.argv.slice(2);
const negative = name === 'refusal';
const flip = name === 'mirror';
const unknown = name === 'occlusion';
let injected = false;
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (negative && url.endsWith('/sinking-star-ss13/src/core.ts')) {
      const s = String(r.source),
        token = 'if(actor)moves.push({actor,from,to:hero.at});';
      assert.equal(s.split(token).length, 2);
      r.source = s.replace(
        token,
        "if(actor&&(!globalThis.separateActors||actor!=='hero'))moves.push({actor,from,to:hero.at});",
      );
      injected = true;
    }
    return r;
  },
});
const { DuoPuzzleSession } = await import('../../../../experiments/sinking-star-ss13/src/core.ts');
const { SS13_LEVELS } = await import('../../../../experiments/sinking-star-ss13/src/levels.ts');
hook.deregister();
assert.equal(injected, negative);
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
const actions = JSON.parse(readFileSync(dir + '/SS13.json'));
const family = createObservedActorComposition();
const palette = flip
  ? [8, 10, 4, 6, 0, 9, 3, 5, 12, 11, 7, 13, 2, 1, 15, 14]
  : [6, 7, 9, 8, 10, 12, 14, 13, 5, 4, 3, 2, 1, 0, 11, 15];
const remap = flip ? [0, 4, 2, 1, 3, 5, 6] : [0, 2, 4, 3, 1, 5, 6];
const transform = (rows) =>
  rows.map((row) => {
    const line = row.map((n) => palette[n]);
    return flip ? line.reverse() : line;
  });
const session = new DuoPuzzleSession(SS13_LEVELS);
let board = session.observe(),
  t = 0;
const observation = async (rows) =>
  measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      level: board.level,
      levels_completed: board.levelsCompleted,
      state: board.state,
      available_action_refs: board.availableActionIds.map((i) => 'ACTION' + remap[i]),
    },
    t + 1,
    name,
  );
let frame = transform(board.frame),
  obs = await observation(frame);
await family.propose(obs, frame, {}, 240);
for (const x of actions.slice(0, 150)) {
  assert.ok(x.ref.endsWith(await publicFrameHash(board.frame)));
  board = session.action(x.action.id, x.action.data);
  t++;
  const next = transform(board.frame),
    a = await observation(next);
  globalThis.reuse.record(obs, a, { action_ref: 'ACTION' + remap[x.action.id] }, frame, next);
  frame = next;
  obs = a;
}
// Both environments share the same past. Only the held-out response law varies.
globalThis.separateActors = negative;
const offered = [];
while (board.levelsCompleted === 2 && t < 390) {
  const p = await family.propose(obs, frame, {}, 390 - t);
  if (!p?.steps[0]?.common) break;
  for (const [i, step] of p.steps.entries()) {
    assert.ok(family.before(p, i, { frame_rows: frame }, obs).admitted);
    const id = remap.indexOf(Number(step.action.action_ref.slice(6)));
    const data = step.action.data;
    board = session.action(id, id === 6 && flip ? { ...data, x: 63 - data.x } : data);
    t++;
    const next = transform(board.frame);
    if (step.trial && unknown) next.forEach((row) => row.fill(row[0]));
    const a = await observation(next);
    const result = family.after(p, i, obs, a, frame, next);
    family.record(obs, a, step.action, frame, next, p, i);
    offered.push({
      order: t - 150,
      source: obs.observation_ref,
      action: step.action,
      matched: result.matched,
    });
    frame = next;
    obs = a;
    if (result.seal_prefix || !result.matched) break;
  }
}
const e = globalThis.reuse.log.episodes[0];
console.log(
  JSON.stringify({
    name,
    offered: offered.length,
    first: offered.slice(0, 3),
    credit: board.levelsCompleted,
    evidence: e?.roles,
    decision: e?.policies,
    reading: e?.reading,
    stop: e?.stop,
    uses: e?.plans.filter((p) => p.trial || p.reuse),
    cost: e?.cost,
  }),
);
