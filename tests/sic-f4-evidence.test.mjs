import assert from 'node:assert/strict';
import test from 'node:test';
import * as core from '../experiments/sinking-star-ss10/src/core.ts';
import { sha256, replayF4Operations, validateNativeEnvelope } from '../scripts/sic-f4/evidence.mjs';
import { adjacentWitness, completeWitness, indexHistory } from '../scripts/sic-ordered-checkpoints.mjs';

function fixture(shift = 0) {
  const rows = Array.from({ length: 20 }, () => Array(20).fill('#'));
  const put = (x, y, glyph) => { rows[y + shift][x] = glyph; };
  for (const [x, glyph] of [[1, 'W'], [2, 'o'], [3, '.'], [4, '~'], [5, 'g']]) put(x, 2, glyph);
  put(1, 4, 'T'); put(2, 4, 'g');
  return { id: 'unit-bridge-' + shift, roster: ['thief', 'warrior'], spec: {
    id: 'unit-bridge-' + shift, title: 'New synthetic evidence control', rows: rows.map(row => row.join('')),
  } };
}
const selectThief = { id: 6, data: { x: 6, y: 15 } };
const win = [{ id: 4 }, { id: 4 }, { id: 4 }, { id: 4 }, selectThief, { id: 4 }];
const replay = (operations, room = fixture()) => replayF4Operations(core, core.DuoPuzzleSession, room, operations);

test('F4 independently reproduces a native terminal and preserves stone identity through support conversion', () => {
  const result = replay(win);
  assert.equal(result.nativeWon, true);
  assert.deepEqual(result.resourceLineage, [{ id: 'stone-0', kind: 'support', at: { x: 4, y: 2 }, status: 'available' }]);
  assert.equal(result.events.length, 6);
  assert.equal(result.events[1].lineageBefore[0].kind, 'stone');
  assert.equal(result.events[1].lineageAfter[0].kind, 'support');
});

test('F4 undo restores a consumed material and retracts exactly the physical event annulled', () => {
  const result = replay([{ id: 4 }, { id: 4 }, { method: 'undo' }]);
  assert.deepEqual(result.events[2].invalidatedOperations, [2]);
  assert.deepEqual(result.effectiveOperations, [1]);
  assert.deepEqual(result.resourceLineage, [{ id: 'stone-0', kind: 'stone', at: { x: 3, y: 2 }, status: 'available' }]);
});

test('F4 reset does not carry physical acquisition into a new winning trajectory', () => {
  const result = replay([{ id: 4 }, { id: 4 }, { method: 'reset' }, ...win]);
  assert.equal(result.nativeWon, true);
  assert.deepEqual(result.events[2].invalidatedOperations, [1, 2]);
  assert.deepEqual(result.effectiveOperations, [4, 5, 6, 7, 8, 9]);
  assert.equal(result.operationCount, 9);
});

test('F4 undo follows native snapshots, including changed refusals and selections', () => {
  const operations = [{ id: 1 }, selectThief, { method: 'undo' }, { method: 'undo' }, ...win];
  const result = replay(operations);
  assert.equal(result.nativeWon, true);
  assert.deepEqual(result.events[2].invalidatedOperations, [2]);
  assert.deepEqual(result.events[3].invalidatedOperations, [1]);
  assert.deepEqual(result.effectiveOperations, [5, 6, 7, 8, 9, 10]);
});

test('F4 rejects a transcript spliced from another world even when population and command shapes agree', () => {
  const original = replay(win);
  const bound = original.events.map(row => ({ ...row.operation, before: row.before, after: row.after }));
  assert.throws(() => replay(bound, fixture(1)), /wrong public predecessor/);
});

test('F4 local pair witnesses cannot be unioned into a complete witness', () => {
  const state = (thief, warrior, stone) => ({ heroes: { thief, warrior }, pressure: [], facing: {},
    materials: { stones: [stone], supports: [], monsters: [], mirrors: [] } });
  const steps = [
    { moved: [], resources: { stones: { appeared: 1, disappeared: 1 } }, rotated: 0, pressureOn: [], pressureOff: [] },
    { moved: ['thief'], resources: {}, rotated: 0, pressureOn: [], pressureOff: [] },
    { moved: ['warrior'], resources: {}, rotated: 0, pressureOn: [], pressureOff: [] },
  ];
  const runs = [
    indexHistory({ id: 'local-first', states: [state(1, 2, 3), state(1, 2, 4), state(5, 2, 4)] }),
    indexHistory({ id: 'local-last', states: [state(1, 2, 3), state(5, 2, 3), state(5, 6, 3)] }),
  ];
  assert.ok(adjacentWitness(steps[0], steps[1], runs));
  assert.ok(adjacentWitness(steps[1], steps[2], runs));
  assert.equal(completeWitness({ observedRoles: ['thief', 'warrior'], pressureHeld: [] }, steps, runs), null);
});

test('F4 refuses to credit an authored win as autonomous using empty authority objects', () => {
  const room = fixture();
  const physical = replay(win, room);
  const budget = { actions: 96, activeTimeMs: 85000 };
  const manifest = { budget, ruleKernel: { sha256: 'kernel' }, comparison: { previous: 'old', reference: 'published' } };
  const receipt = { schema: 'sic-f4-native-receipt-v1', fixture: room.id, manifestHash: 'seal',
    worldHash: sha256(room.spec), kernelHash: 'kernel', roster: room.roster, engine: 'published', budget,
    episodeId: 'forged-authorship-negative-control', nativeWon: true, terminalAcknowledged: true,
    operationCount: win.length, activeMs: 10, executed: true, computations: [],
    initialPublicHash: physical.events[0].before, finalPublicHash: physical.events.at(-1).after,
    confinement: { nodePermissions: true, experimentsReadable: false, manifestReadable: false,
      generatorReadable: false, filesystemWritable: false, childProcessAllowed: false, workerThreadsAllowed: false },
  };
  let parent = sha256({ episodeId: receipt.episodeId, worldHash: receipt.worldHash, engine: receipt.engine,
    budget, initialPublicHash: receipt.initialPublicHash, manifestHash: receipt.manifestHash });
  receipt.operations = physical.events.map((event, i) => {
    const row = { episodeId: receipt.episodeId, worldHash: receipt.worldHash, engine: receipt.engine,
      index: i + 1, cost: 1, command: event.operation, before: event.before, after: event.after,
      cumulativeActiveMs: i + 1, authority: {}, parentReceiptHash: parent };
    row.receiptHash = sha256(row); parent = row.receiptHash; return row;
  });
  receipt.finalReceiptHash = parent;
  const result = validateNativeEnvelope(manifest, room, receipt, physical, 'seal');
  assert.equal(result.nativeWinInBudget, false);
  assert.ok(result.reasons.includes('native_authority_at_1'));
  assert.ok(result.reasons.includes('native_computation_at_1'));
  assert.ok(result.reasons.includes('terminal_advance_evidence'));
});
