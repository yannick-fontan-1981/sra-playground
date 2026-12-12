import assert from 'node:assert/strict';
import test from 'node:test';
import {observedTerminalMark} from '../../../../src/sic/observed-terminal-mark.ts';
import {renderSentence} from '../../../../src/sic/reasoning-english.ts';
import {transitionReason} from '../../../../src/sic/check-transition-en.ts';
test('The stance motivates a route before any return is visible',()=>{
  const facts={push:false,nextPush:true,movesToPush:3,stance:[0,1],from:[1,1],to:[2,1],futureSite:[2,5]};
  const c={criterion:'transport-contact.push-stance-and-joint-occupation.v1',capturedAt:{stepIndex:0,observationRef:'here'},facts,evidence:['here']};
  assert.match(transitionReason(c,[]),/requires .*row 2, column 1.*first of 3 moves.*row 6, column 3/);
  facts.stance=[1,2];assert.equal(transitionReason(c,[]),undefined);
  facts.stance=[0,1];c.evidence=[];assert.equal(transitionReason(c,[]),undefined);
});
test('The mark can be covered without advancing the level',()=>{
  const frame=x=>Array.from({length:5},(_,j)=>Array.from({length:9},(_,i)=>
    j===1||j===2 ? i===x||i===x+1 ? 2 : i===5||i===6 ? 3 : 0 : 0));
  const b={before:frame(1),after:frame(5),frames:[frame(3),frame(5)]};
  const t={witness:{},op:'ACTION4',currentMotionWitness:true,before:'here',distance:1,from:[3,3],
    to:[11,3],goal:[11,3],site:[11,3],pitch:[8,8],contactBoxes:{piece:[1,1,2,2],marker:[5,1,6,2]}};
  const c={criterion:'prepared.test_terminal_contact',facts:{terminal:t,b:t.op},capturedAt:{observationRef:'here'},evidence:['here']};
  const r={command:4,fromLevel:2,toLevel:2,frameCount:2,nativeCheck:{reason:'measure_prepared_return',matched:null,family:'sic_test_prepared_effects'}};
  assert.match(renderSentence(observedTerminalMark(c,r,b)),/onto .*mark.*level did not advance/);
  for(const damage of [
    z=>z.r.toLevel++,z=>z.r.command=3,z=>z.b.frames[0]=z.b.before,z=>z.b.before[1][5]=1,
    z=>z.b.frames[0][2][3]=1,z=>z.b.frames[0][1][1]=z.b.frames[0][1][2]=z.b.frames[0][2][1]=z.b.frames[0][2][2]=2,
    z=>z.c.facts.terminal.contactBoxes.marker[0]++,z=>z.c.evidence=[],z=>z.r.nativeCheck.matched=true
  ]){
    const z=structuredClone({b,c,r});damage(z);
    assert.equal(observedTerminalMark(z.c,z.r,z.b),undefined,String(damage));
  }
});
