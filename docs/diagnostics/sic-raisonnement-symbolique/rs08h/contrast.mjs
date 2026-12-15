// Reuse the executed commands once to reconstruct the public boundary. No
// search for a new L1 plan. Withdraw one premise at that very observation.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...m, source: String(m.source) + '\nexport {decode,fresh};' };
    if (!url.endsWith('/sic/motion-transfer.ts')) return m;
    const src = String(m.source),
      probe = '!dependencyQuestion(';
    assert.equal(src.split(probe).length, 2);
    return { ...m, source: src.replace(probe, 'globalThis.hideDependency || !dependencyQuestion(') };
  },
});
const { decode, fresh } = await import('../../../../src/sic/observed-actor-composition.ts');
const { transferMotion, preserveMotion } = await import('../../../../src/sic/motion-transfer.ts');
const { startMotionStudy, recordMotion, admitMotion, nextMotion } = await import(
  '../../../../src/sic/motion-study.ts'
);
const root = process.argv[2];
const lines = (p) =>
  readFileSync(join(root, '08H/start', p), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const results = [];
for (const game of ['SS15', 'SS13']) {
  const actions = lines(game + '.actions');
  const journal = lines(game + '.actions.study').filter((e) => e.kind === 'return');
  const { scene, source, shape, available } = JSON.parse(readFileSync(join(root, '08F', game + '.scene')));
  scene.tiles = new Map(scene.tiles);
  const host = createGameDispatcher(async () => {
    throw Error('unexpected backend');
  });
  let board = await host.dispatch({ type: 'load', code: game, level: 1 });
  const stamp = (i) => ({
    observation_ref: actions[i].ref,
    level_epoch: actions[i].level,
    revision: i + 1,
    frame_hash: actions[i].ref.split(':').at(-1),
    available_action_refs: available,
    levels_completed: actions[i].level - 1,
  });
  assert.equal(stamp(0).observation_ref, source);
  const m = startMotionStudy(scene, shape, stamp(0), board.frame, 240);
  const prefix = actions.filter((e) => e.level === 1);
  for (const [i, e] of prefix.entries()) {
    const t = journal[i];
    assert.equal(t.prior, e.ref);
    assert.ok(admitMotion(m, t.step, board.frame));
    board = await host.dispatch({ type: 'action', actionId: e.action.id, data: e.action.data });
    if (!board.levelsCompleted) recordMotion(m, t.step, stamp(i), stamp(i + 1), board.frame, board.frames);
    assert.deepEqual(m.candidates, t.models);
    assert.deepEqual(m.proofs, t.proofs);
  }
  assert.equal(board.level, 2);
  const o = stamp(prefix.length);
  const memory = preserveMotion(m, stamp(prefix.length - 1), o);
  const h = fresh(o.level_epoch);
  h.shape = shape;
  const current = decode(board.frame, shape, h);
  const rebind = (value) => transferMotion(value, current, shape, o);
  const live = rebind(memory);
  assert.ok(live);
  const before = structuredClone(memory);
  globalThis.hideDependency = true;
  try {
    assert.equal(rebind(memory), undefined);
  } finally {
    globalThis.hideDependency = false;
  }
  for (const [i] of memory.members.entries()) {
    const missing = structuredClone(memory);
    missing.members[i].proofs = [];
    assert.equal(rebind(missing), undefined);
  }
  assert.deepEqual(memory, before);
  const trial = await nextMotion(live, o, board.frame, 240);
  const audit = lines(game + '.actions.transfer')[0];
  assert.equal(audit.source, o.observation_ref);
  assert.deepEqual(audit.proofs, live.proofs);
  assert.deepEqual(audit.models, live.candidates);
  assert.equal(audit.kind, trial ? 'propose' : 'failed');
  if (trial) assert.equal(trial[0].input, 'ACTION' + actions[prefix.length].action.id);
  results.push({
    game,
    source: o.observation_ref,
    known: memory.members,
    gate: live.gates?.[0] ?? live.gate,
    first: trial?.[0]?.input ?? null,
    withoutDependency: false,
    withoutOneRoleProof: false,
  });
}
const f = new URL('contrast.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(f, JSON.stringify(results, null, 2) + '\n');
assert.deepEqual(readFileSync(f, 'utf8').replaceAll('\r', ''), JSON.stringify(results, null, 2) + '\n');
console.log(results.map((x) => [x.game, x.first, x.gate.source]));
