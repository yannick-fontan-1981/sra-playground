import test from 'node:test';
import assert from 'node:assert/strict';
import { travelChoice, coveragePlanChoice } from '../src/sic/choice-transport-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { transportStepReturn } from '../src/sic/transport-step-return.ts';

const grid={pitch:2,phase:[0,0] as const,floor:0,ink:8};
const evidence=['test:epoch:2:revision:3:frame:abc'];
const facts={actor:'2,0',departure:'2,0',target:'4,0',patternCount:2,command:'ACTION3',grid,landing:'0,0'};
const trial=travelChoice('test_separation',facts,evidence);
const choice={...trial,capturedAt:{level:2,stepIndex:0,sequence:4,observationRef:evidence[0]!}};
const r={command:3,sequence:5,sessionId:'test',fromLevel:2,toLevel:2,
  nativeCheck:{family:'sic_public_input_exploration',matched:false,observationRef:'test:epoch:2:revision:4:frame:def'}} as any;
const before=[[0,0,8,8,3,5],[0,0,0,0,3,5]];
const after=[[8,8,0,0,3,5],[0,0,0,0,3,5]];
test('departure and following are separate predictions, refuted only by a witnessed departure',()=>{
  assert.match(renderSentence(trial.expected!),/pixel \(1, 1\).*pixel \(5, 1\).*into pixel \(3, 1\)/);
  assert.match(renderSentence(transportStepReturn(choice,r,false,{before,after})!),/stayed in place.*did not follow/);
  for(const returned of [before,[[8,8,8,8,3,5],[0,0,0,0,3,5]],[[8,8,3,5,0,0],[0,0,3,5,0,0]]])
    assert.equal(transportStepReturn(choice,r,false,{before,after:returned}),undefined);
  assert.equal(transportStepReturn(choice,{...r,sequence:8},false,{before,after}),undefined);
  assert.equal(transportStepReturn(choice,r,true,{before,after}),undefined);
  assert.equal(travelChoice('test_separation',{...facts,grid:undefined},evidence).expected,undefined);
});
test('first step of a route checks pressure separately from access',()=>{
  const plan={actor:'0,0',marks:['4,0'],motion:'push' as const,command:'ACTION4',bodyCount:1,held:0,
    verify:false,exit:'6,0',routeCommands:2,retained:false};
  const projection={before:{actor:'0,0',arrangement:'2,0'},after:{actor:'2,0',arrangement:'4,0'}};
  const check=coveragePlanChoice({...plan,projection},evidence).expected;
  assert.match(renderSentence(check!),/pixel \(3, 1\).*pixel \(5, 1\).*1 of 1 mark.*Check whether the passage opens/);
  assert.equal(coveragePlanChoice(plan,evidence).expected,undefined);
});
