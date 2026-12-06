import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import type { NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { createSicOutlineService } from '../src/sic/outline-service.ts';
import { createSicObservedRouteIntervention } from '../src/sic/observed-route-intervention.ts';

test('an outlined piece can only approach a frame after its predicted translation is seen', async () => {
  const board = (shift: number, peer = true) => Array.from({ length: 30 }, (_, y) =>
    Array.from({ length: 34 }, (_, x) => {
      if (x >= 5 && x <= 10 && y >= 5 && y <= 10 && (x === 5 || x === 10 || y === 5 || y === 10)) return 8;
      if (x >= 10 && x <= 13 && y >= 18 + shift && y <= 21 + shift
        && (x === 10 || x === 13 || y === 18 + shift || y === 21 + shift)) return 3;
      if (peer && x >= 26 && x <= 29 && y >= 6 && y <= 9 && (x === 26 || x === 29 || y === 6 || y === 9)) return 5;
      return x === 3 && y >= 7 && y <= 9 ? 5 : 0;
    }));
  const inputs = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'].map(action_ref => ({ action_ref, data: {} }));
  const observe = (rows: NativeRows, revision: number) => measureNativeObservation({
    frame_rows: rows, frame_hash: String(revision), level: 1, levels_completed: 0,
    available_action_refs: inputs.map(command => command.action_ref), state: 'NOT_FINISHED',
  }, revision);
  const initial = board(0), first = await observe(initial, 1), changed = board(-4), second = await observe(changed, 2);
  const noPeer = board(0, false);
  assert.equal(await createSicOutlineService().propose(await observe(noPeer, 1), noPeer, inputs, 10), null);
  for (const translated of [true, false]) {
    const family = createSicOutlineService();
    const start = await family.propose(first, initial, inputs, 10);
    assert.ok(start);
    assert.equal(start.strategy, 'test_outline_motion');
    assert.match(start.steps?.[0]?.resolutionExplanation?.expected ?? '', /leaves board position.*appears at board position/);
    const rows = translated ? changed : initial;
    const next = translated ? second : await observe(initial, 2);
    const checked = await family.after(start, 0, first, next, initial, rows);
    assert.equal(checked.matched, translated);
    assert.match(checked.observed ?? '', translated ? /The outline left.*appeared/ : /proposed move.*unverified/);
    await family.record(first, next, start.actions[0]!, initial, rows, start, 0, []);
    assert.equal((await family.propose(next, rows, inputs, 9))?.strategy, translated ? 'approach_framed_locus' : undefined);
  }
});

test('outline contact credits a witnessed fill on the scoring scene', async () => {
  const inputs = [{ action_ref: 'ACTION5', data: {} }];
  const target = [8, 4, 11, 7] as const;
  const beforeRows = Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
    if (x >= 3 && x <= 6 && y >= 4 && y <= 7 && (x === 3 || x === 6 || y === 4 || y === 7)) return 2;
    if (x >= 8 && x <= 11 && y >= 4 && y <= 7 && !(x === 9 && y === 5)) return 6;
    return 0;
  }));
  const witnessRows = beforeRows.map(row => [...row]);
  witnessRows[5]![9] = 6;
  const differentScene = beforeRows.map(row => row.map(() => 6));
  const observe = (rows: NativeRows, revision: number, progress: number) => measureNativeObservation({
    frame_rows: rows, frame_hash: String(revision), level: 1 + progress, levels_completed: progress,
    available_action_refs: ['ACTION5'], state: 'NOT_FINISHED',
  }, revision);
  const before = await observe(beforeRows, 1, 0), after = await observe(differentScene, 2, 1);
  const family = createSicOutlineService();
  family.restore!({ state: { epoch: before.level_epoch, actor: { box: [3, 4, 6, 7], color: 2 },
    target: { box: target, color: 6 }, frame: { box: [1, 2, 6, 7], color: 8 }, locus: [2, 3, 5, 6],
    count: 3, opened: true, bound: true, turned: true, lastDirection: 'ACTION4', evidence: [] } });
  const proposal = await family.propose(before, beforeRows, inputs, 1);
  assert.equal(proposal?.strategy, 'verify_outline_contact');
  assert.ok(proposal);
  const credited = await family.record(before, after, inputs[0]!, beforeRows, differentScene, proposal, 0,
    [beforeRows, witnessRows, differentScene]);
  assert.deepEqual(credited.resolutionCompletion, { frameIndex: 1, bounds: target });
  const resetOnly = await family.record(before, after, inputs[0]!, beforeRows, differentScene, proposal, 0,
    [beforeRows, differentScene]);
  assert.equal(resetOnly.resolutionCompletion, undefined);
});

test('a rival cue drawn over the convoy does not erase either role', async () => {
  const size = 7, pitch = 4, span = size * pitch + 2;
  const rows = Array.from({ length: span }, (_, y) => Array.from({ length: span }, (_, x) =>
    x === 0 || y === 0 || x === span - 1 || y === span - 1 ? 7 : 0));
  const paint = (x: number, y: number, color: number, outline = false) => {
    for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) {
      if (!outline || dx === 0 || dy === 0 || dx === pitch - 1 || dy === pitch - 1) {
        rows[1 + y * pitch + dy]![1 + x * pitch + dx] = color;
      }
    }
  };
  paint(2, 3, 3);
  paint(2, 3, 2, true);
  paint(2, 2, 6);
  paint(3, 3, 4);
  paint(4, 3, 3, true);
  rows[3 * pitch + 3]![2 * pitch + 3] = 6;
  rows[3 * pitch + 2]![1 * pitch + 2] = 3;

  const inputs = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'].map(action_ref => ({ action_ref, data: {} }));
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'overlapping-cue',
    level: 5, levels_completed: 4, available_action_refs: inputs.map(command => command.action_ref), state: 'NOT_FINISHED' }, 1);
  const family = createSicObservedRouteIntervention(), cell = 3 * size + 2;
  family.restore!({ roles: { epoch: observation.level_epoch, score: 4, actor: 2, carrier: 3, wall: 4, pitch, refs: [] },
    state: { epoch: observation.level_epoch, grid: { bounds: [0, 0, span - 1, span - 1], pitch, width: size, height: size,
      floor: 0, inset: 1, frame: 7 }, cells: { walls: [], rails: [], exit: -1 }, visited: [], intercept: null, caged: [], refs: [],
      count: 1, shelter: { phase: 'meet', cell } } });
  const proposal = await family.propose(observation, rows, inputs, 8);
  assert.equal(proposal?.choice.kind, 'hold');
  assert.equal(proposal?.choice.rival?.cue, cell);
  assert.equal(proposal?.choice.carrier, cell);
  assert.equal(proposal?.actions[0]?.action_ref, 'ACTION5');
});
