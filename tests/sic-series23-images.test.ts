import test from 'node:test';
import assert from 'node:assert/strict';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import { unchangedBoardProof, recropDifference } from '../src/sic/resolution-summary.ts';
import { action, site } from '../src/sic/reasoning-english.ts';

const receipt: DirectionalReturn = { sessionId: 'test', sequence: 5, command: 3, fromLevel: 2, toLevel: 2,
  frameCount: 1, translation: null, stationary: null, changes: { totalPixels: 0, regionCount: 0, samples: [] },
  publicResponse: { commandsUnchanged: true, available: [], unavailable: [] } };
const before = [[0,1,2,3],[4,5,6,7]];
const window = { origin: [1,0] as const, rows: [[1,2],[5,6]], focus: [{ label: 'Piece', box: [0,0,1,1] as const }] };
test('the only returned frame independently supplies the unchanged detail', () => {
  const image = unchangedBoardProof(receipt, window, before, structuredClone(before))!;
  assert.deepEqual(image.before, window.rows);
  assert.deepEqual(image.after, window.rows);
  assert.notEqual(image.before, image.after);
  assert.match(image.afterLabel!, /only returned frame/);
});
test('a difference outside the window, missing data or an intervening frame disallows the comparison', () => {
  assert.equal(unchangedBoardProof(receipt, window, before, [[0,1,2,3],[4,5,6,8]]), undefined);
  assert.equal(unchangedBoardProof(receipt, window, before), undefined);
  assert.equal(unchangedBoardProof(receipt, {...window, origin:[0,0]}, before, before), undefined);
  for (const changes of [{toLevel:3}, {frameCount:2}, {gameOver:true as const}, {changes:null},
    {publicResponse: {...receipt.publicResponse!, commandsUnchanged:false}}])
    assert.equal(unchangedBoardProof({...receipt,...changes}, window, before, before), undefined);
});
test('a click can highlight the outer rim of two measured sites', () => {
  const board = [Array(15).fill(0)], returned = structuredClone(board);
  returned[0]![1] = 9;
  const finding = action('move', { origin:site(5,1,'pixel'), destination:{preposition:'to', term:site(10,1,'pixel')} });
  const image = recropDifference({...receipt,command:6,changes:{totalPixels:1,regionCount:1,samples:[]}},
    {goal:action('test'),evidenceRef:'frame',finding,findingCoversObservation:true},
    {before:[[0]],after:[[0]]}, board,returned);
  assert.equal(image?.after?.[0]?.[0],9);
});
