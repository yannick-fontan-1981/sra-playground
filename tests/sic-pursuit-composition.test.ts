import test from 'node:test';
import assert from 'node:assert/strict';
import {captureRanks,observePursuit,type PursuitMemory} from '../src/sic/pursuit-composition.ts';
import type {VisualLayout} from '../src/sic/witnessed-preview-transfer.ts';
import type {XY} from '../src/sic/access-terrain.ts';
import { planPursuit, pursuitDirections, pursuitTrialKey, type PursuitState, type PursuitTerrain } from '../src/sic/pursuit-forecast.ts';

test('works backwards through every escape in a corridor and distinguishes a loop in which only some replies permit contact',()=>{
  const line:XY[]=[[0,0],[1,0],[2,0],[3,0],[4,0]];
  const paths=[[1],[0,2],[1,3],[2,4],[3]];
  assert.equal(captureRanks(line,paths,paths,true)[2],4);
  const loop:XY[]=[[0,0],[1,0],[1,1],[0,1]],ring=[[1,3],[0,2],[1,3],[0,2]];
  assert.equal(captureRanks(loop,ring,ring,true)[2],0);
  assert.equal(captureRanks(loop,ring,ring,false)[2],2);
});
test('tracks the identifiable response of one copy without treating the stationary copy as a second movement',()=>{
  const layout=(a:XY,bs:XY[]):VisualLayout=>{
    const p=(at:XY,form:string)=>({at,box:[at[0],at[1],at[0],at[1]],form});
    return {a:[p(a,'one')],b:bs.map(b=>p(b,'two'))};
  };
  const m:PursuitMemory={pairs:{}};
  observePursuit(m,layout([0,0],[[4,0],[4,4]]),layout([2,0],[[6,0],[4,4]]),'ACTION4','r1');
  const r=m.pairs['a/b/2']!;assert.equal(r.away,1);assert.equal(r.toward,0);
  assert.equal(r.samples.length,2);assert.deepEqual(r.responses,['2,0']);
});

test('the pursuit explanation records the selected contact path and the actual first directions checked', () => {
  const terrain: PursuitTerrain = { actor: 1, peer: 2, pitch: 1, size: 1, cells: {
    '0,1': true, '1,1': true, '2,1': true, '3,1': true, '4,1': true, '1,2': true, '4,3': true,
  } };
  const start: PursuitState = { actor: [1, 1], peers: [[3, 1]], obstacles: [[4, 3]] };
  const rejected = new Set([pursuitTrialKey(start, 'ACTION3')]);
  const plan = planPursuit(start, terrain, [...pursuitDirections], rejected, 3);
  assert.ok(plan);
  assert.equal(plan.input, 'ACTION4');
  assert.equal(plan.contactIn, 3);
  assert.deepEqual(plan.contactAt, [4, 1]);
  assert.deepEqual(plan.path, [[1, 1], [2, 1], [3, 1], [4, 1]]);
  assert.deepEqual(plan.consideredStarts, [
    { input: 'ACTION1', landing: [1, 0], status: 'no_projection' },
    { input: 'ACTION2', landing: [1, 2], status: 'projected' },
    { input: 'ACTION3', landing: [0, 1], status: 'previously_contradicted' },
    { input: 'ACTION4', landing: [2, 1], status: 'projected' },
  ]);
});
