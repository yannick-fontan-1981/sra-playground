import test from 'node:test';
import assert from 'node:assert/strict';
import { framedChoiceRationale } from '../src/sic/choice-route-rationales.ts';
import { framedStepFinding, pairProbeFinding } from '../src/sic/framed-step-clarity.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const empty = () => Array.from({length:12},()=>Array(12).fill(0));
const paint = (rows,x,y,c) => { for (const row of rows.slice(y,y+2)) row.fill(c,x,x+2); };
test('fixed candidates and a unique third displacement require three independent readings',()=>{
  const before=empty(), after=empty(), boxes=[[4,0,5,1],[8,10,9,11]];
  for(const rows of [before,after]) { paint(rows,0,4,6); paint(rows,10,8,6); }
  paint(before,4,4,3); paint(after,4,2,3);
  after[4][4]=3; after[5][4]=7; // the vacated tile has its own pattern
  assert.match(renderSentence(pairProbeFinding(boxes,before,after)), /stayed in place.*different pattern moved from pixel \(5, 5\) to pixel \(5, 3\)/);
  paint(after,8,2,3);
  assert.equal(pairProbeFinding(boxes,before,after),undefined);
  paint(after,8,2,0); after[4][0]=0;
  assert.equal(pairProbeFinding(boxes,before,after),undefined);
});

const base = {kind:'cycle', purpose:'recharge', input:'ACTION3', known:{}, index:0, model:{at:[6,4]},
  step:{step:[4,4]},target:[2,4],distance:8,reserve:10, budget:{nextSteps:2,end:'exit',endAt:[8,6],
  refills:[{at:[2,4],steps:2,before:9,after:12}]}};
const choose = f => framedChoiceRationale(f,['before']);
test('a planned refill only supplies a deficit when one is measured',()=>{
  const why = reserve => renderSentence(choose({...base,reserve}).clause);
  assert.match(why(10),/in 2 moves.*in 8 moves.*covers 10 moves/);
  assert.doesNotMatch(why(10)+why(8),/additional/);
  assert.match(why(6),/2 additional moves/);
  const later=choose({...base,index:1,step:{step:[4,4],walk:[{step:[4,4]},{step:[2,4]}]}});
  assert.match(renderSentence(later.expected),/pixel \(3, 5\)/);
  assert.match(renderSentence(later.clause),/in 1 move.*in 7 moves.*covers 9 moves/);
});

test('changing the arrival projection cannot change the immediate check or observed reserve',()=>{
  const before=empty(), after=empty();
  paint(before,6,4,3); paint(after,4,4,3);
  before[0].fill(1,0,2); after[0].fill(1,0,10);
  const f={...base,kind:'fog',purpose:'rotation',reserve:2,distance:4,rotationContacts:1,
    model:{at:[6,4],carry:{memory:{pitch:2,actor:[3,3,3,3],reserve:{row:0,left:0,right:10,active:1,depleted:0,cost:1}},
      display:{box:[8,8,9,9]}}}, step:{to:[4,4],effect:'charge',target:[4,10],units:7}};
  const choice = {...choose(f),capturedAt:{observationRef:'before'}};
  assert.deepEqual(choice.expected,choose({...f,step:{...f.step,units:9}}).expected);
  const proof={family:'sic_framed_contact',schema:'sic.framed-step.v1',input:f.input,beforeRef:'before',afterRef:'after'};
  const receipt={command:3,nativeCheck:{family:proof.family,observationRef:'after',matched:true,observationFacts:proof}};
  const finding=()=>framedStepFinding(receipt,choice,{before,after});
  assert.match(renderSentence(finding()),/pixel \(5, 5\).*from 2 moves to 10 moves/);
  proof.beforeRef='foreign';
  assert.equal(finding(),undefined);
  proof.beforeRef='before'; after[0][1]=7;
  assert.equal(finding(),undefined);
});
