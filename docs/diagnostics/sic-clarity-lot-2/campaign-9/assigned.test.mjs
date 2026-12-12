import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {observedAssignedFit} from '../../../../src/sic/observed-assigned-fit.ts';
import {renderSentence} from '../../../../src/sic/reasoning-english.ts';
test('Only an unambiguous preimage can cover an assigned position',()=>{
  const view=()=>Array.from({length:7},()=>Array(9).fill(1));
  const before=view(), after=view();
  for(const grid of [before,after])grid[3][5]=grid[1][6]=2;
  before[3][3]=after[3][4]=0;
  before[3][2]=before[3][4]=after[3][3]=2;
  const ref=(i,m)=>'x:epoch:1:revision:'+i+':frame:'+createHash('sha256').update(JSON.stringify(m)).digest('hex').slice(0,16);
  const f={mode:'move',from:[3,3],cursor:[3,3],next:[4,3],command:'ACTION4',acquiredControls:[['ACTION4',[1,0]]],
    display:{pieceInk:2,highlightInk:0,unobservedSupportPixels:0},assignment:{sites:[[5,3],[6,1]],ink:2},placement:{pose:[7,3],ink:2,markers:2}};
  const c={criterion:'marker_placement.follow_assigned_fit',facts:f,capturedAt:{level:1,sequence:0,observationRef:ref(1,before)}};
  const check={matched:true,family:'sic_verify_marker_placement',reason:'compare_frozen_joint_supports',observationRef:ref(2,after),boardFingerprint:ref(2,after).slice(-16)};
  const r={nativeCheck:check,sessionId:'x',fromLevel:1,toLevel:1,sequence:1,command:4};
  const measure=()=>observedAssignedFit(c,r,{before,after,frames:[after]});
  assert.match(renderSentence(measure()),/covered 1 of 2 assigned markers at pixel \(6, 4\)/);
  f.display.unobservedSupportPixels=1;assert.equal(measure(),undefined);
  f.display.unobservedSupportPixels=0;check.matched=false;assert.equal(measure(),undefined);
  check.matched=true;f.assignment.sites[1]=[4,3];assert.equal(measure(),undefined);
  before[3][4]=1;assert.equal(measure(),undefined);
});
