import assert from 'node:assert/strict';
import test from 'node:test';
import { portPairingFinding } from '../src/sic/port-pairing-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('a selection reveals measured markers at an unchanged pose, a prediction alone does not', () => {
  const poses = [[0,1,1],[0,5,1]];
  const before = [[0,0,0,0,0,0,0],[0,2,2,0,0,3,0],[0,2,0,0,0,3,0]];
  const after = before.map(row => [...row]);
  after[1][2] = after[2][1] = 4;
  const facts = { strategy:'reveal_piece_connectors', part:0, input:'ACTION6', point:[1,1],
    poses, expected: poses, knownBodies:[false,false], connectionCounts:[0,0],
    pieceCell:[1,1], grid:{unit:1,phase:[0,0]} };
  const choice = { facts, criterion:'ports.reveal_unmeasured_connections', capturedAt:{observationRef:'a'}, evidence:['a'] };
  const observationFacts = { schema:'sic.port-pairing-return.v1', beforeObservationRef:'a', observationRef:'b',
    width:7, height:3, background:0, marker:4, ...facts.grid, prior:poses, next:poses,
    bodies:[{known:false,material:[[0,0],[1,0],[0,1]],ports:[]},{known:false,material:[[0,0],[0,1]],ports:[]}] };
  const receipt = { command:6,clickPosition:[1,1],nativeCheck:{family:'sic_port_pairing',observationRef:'b',matched:true,
    reason:'compare_visible_rigid_piece_poses',observationFacts} };
  const read = () => portPairingFinding(receipt,choice,false,{before,after});
  assert.ok(isReasoningClause(read()));
  const result = renderSentence(read());
  assert.match(result,/revealed 2 connections/);
  assert.match(result,/row 2, column 3/);
  assert.match(result,/row 3, column 2/);
  assert.match(result,/All pieces kept their positions.*remain unknown/);
  receipt.clickPosition = [5,1];
  assert.equal(read(),undefined);
  receipt.clickPosition = [1,1];
  after[1][2] = after[2][1] = 2;
  assert.equal(read(),undefined);
  after[1][2] = 4;
  before[1][2] = 4;
  assert.equal(read(),undefined);
});
