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
    if (url.endsWith('/sic/motion-study.ts'))
      return {
        ...m,
        source:
          String(m.source).replace(
            '  if (model.gates.length > 1) model.guidingControls = model.gates.map((g) => g.control!);',
            '',
          ) + '\nexport {modelFor};',
      };
    if (!url.endsWith('/sic/motion-transfer.ts')) return m;
    const src = String(m.source),
      probe = 'return releaseQuestion(';
    assert.equal(src.split(probe).length, 2);
    return {
      ...m,
      source: src.replace(probe, 'if(globalThis.withoutRelease)return; return releaseQuestion('),
    };
  },
});
const { decode, fresh } = await import('../../../../src/sic/observed-actor-composition.ts');
const { transferMotion, preserveMotion } = await import('../../../../src/sic/motion-transfer.ts');
const { modelFor, readMotion, startMotionStudy, recordMotion, admitMotion, nextMotion } = await import(
  '../../../../src/sic/motion-study.ts'
);
const root = process.argv[2];
const lines = (p) =>
  readFileSync(join(root, '08I', p.startsWith('SS13') ? 'covered' : 'start', p), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const { findRelayPlan } = await import('../../../../src/sic/observed-relay-plan.ts');
async function estimate(study, held) {
  const m = modelFor(
    study,
    study.candidates.map((c) => c[0]),
  );
  if (held) m.guidingControls = m.gates.map((g) => g.control);
  const { state, active } = study.position;
  let batches = 0;
  const steps = await findRelayPlan(m, state, {
    singleStep: true,
    maxNodes: 48000,
    yieldControl: async () => {
      batches++;
    },
  });
  if (!steps) return null;
  const selections = steps.filter((s, i) => s.actor !== (steps[i - 1]?.actor ?? active)).length;
  return { steps: steps.length, selections, gestures: steps.length + selections, batches };
}
async function bothHeld(study, game) {
  if (study.gates.length > study.position.state.loads.length) return null;
  const controls = study.gates.map((g) => g.control);
  const pilot = JSON.parse(
    readFileSync(join(root, game === 'SS15' ? 'V/confirm' : 'Y/complete', game + '-observe.json')),
  );
  const host = createGameDispatcher(async () => {
    throw Error('backend');
  });
  let b = await host.dispatch({ type: 'load', code: game, level: 1 }),
    i = 0;
  for (const { level, action } of pilot.maintenance.tickets) {
    if (level > 3) break;
    b = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
    if (level === 3) {
      i++;
      const pos = readMotion(study, b.frame);
      if (pos && controls.every((c) => pos.state.loads.includes(c))) return i;
    }
  }
  return null;
}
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
  let memory = preserveMotion(m, stamp(prefix.length - 1), o);

  const byRef = new Map(journal.map((e) => [e.prior, e]));
  const transfers = lines(game + '.actions.transfer');
  let comparison;
  let study,
    checked = 0;
  for (let n = prefix.length; n + 1 < actions.length && actions[n].level <= 3; n++) {
    const before = stamp(n),
      after = stamp(n + 1),
      entry = byRef.get(before.observation_ref);
    if (actions[n - 1].level !== actions[n].level) {
      const h = fresh(before.level_epoch);
      h.shape = shape;
      const current = decode(board.frame, shape, h);
      study = transferMotion(memory, current, shape, before);
      if (!entry) study = undefined;
      if (before.level_epoch === 3) {
        const actual = transfers.find((e) => e.source === before.observation_ref && e.kind === 'propose');
        assert.ok(actual);
        assert.deepEqual(study.gates, actual.gates);
        assert.deepEqual(study.candidates, actual.models);
        assert.deepEqual(study.proofs, actual.proofs);
        const deployed = journal
          .filter((e) => e.prior.includes(':epoch:3:'))
          .findIndex((e) => study.gates.every((g) => e.position.state.loads.includes(g.control)));
        comparison = {
          initial: await estimate(study, false),
          favorHeld: await estimate(study, true),
          firstStable: { pilot: await bothHeld(study, game), native: deployed < 0 ? null : deployed + 1 },
        };
      }
    }
    if (study) {
      assert.ok(entry);
      assert.ok(admitMotion(study, entry.step, board.frame));
      if (entry.step.trial && before.level_epoch === 3) {
        assert.equal(entry.step.trial.question.id, 'C25');
        const propose = () => nextMotion(structuredClone(study), before, board.frame, 240 - checked);
        const real = await propose();
        assert.deepEqual(real, [entry.step]);
        globalThis.withoutRelease = true;
        try {
          assert.equal(await propose(), undefined);
        } finally {
          globalThis.withoutRelease = false;
        }
        results.push({
          game,
          source: before.observation_ref,
          action: actions[n].action,
          comparison,
          withRelease: real[0].trial,
          withoutRelease: null,
        });
        break;
      }
    }
    const { action } = actions[n];
    board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
    if (before.level_epoch === 3) checked++;
    if (study) {
      if (before.level_epoch !== after.level_epoch) memory = preserveMotion(study, before, after);
      else recordMotion(study, entry.step, before, after, board.frame, board.frames);
    }
  }
}
const f = new URL('contrast.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(f, JSON.stringify(results, null, 2) + '\n');
assert.deepEqual(readFileSync(f, 'utf8').replaceAll('\r', ''), JSON.stringify(results, null, 2) + '\n');
console.log(results.map((r) => [r.game, r.action, r.source]));
