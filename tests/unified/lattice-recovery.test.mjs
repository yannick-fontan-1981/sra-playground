import test from 'node:test';
import assert from 'node:assert/strict';
import {twoFactors,cohort} from '../../scripts/unified/lattice-recovery.mjs';

test('select only complete native gains which also finish without frames in a transformed view',()=>{
  const record=(code,without,withFrames=3)=>({code,levels:3,without,with:withFrames});
  const baseline=[record('p',1),record('q',0),record('r',3),record('s',1,2)];
  const rows=[record('p',1),record('q',2),record('p',3),record('r',3),record('s',3)];
  assert.deepEqual(cohort({baseline,rows}),['p']);
});
test('shared evidence can matter for one route but be redundant for another',()=>{
  const trials=[0,0,1,8,8,8];
  assert.deepEqual(twoFactors(trials,0),{levels:0,effect:'independent'});
  assert.deepEqual(twoFactors(trials,2),{levels:-7,effect:'redundant'});
});
