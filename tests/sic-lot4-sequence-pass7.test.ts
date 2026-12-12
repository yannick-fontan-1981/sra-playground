import assert from 'node:assert/strict';
import test from 'node:test';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { progressFinding } from '../src/sic/field-progress-return.ts';
test('a hold only reports unchanged badges when both full boxes are stable',()=>{
  const before=[[2,2,3,3],[2,2,3,3],[0,1,1,0]];
  const q={capturedAt:{observationRef:'a'},criterion:'support.observe_outstanding_request',facts:{
    command:'ACTION5',target:[1,2],kind:'sequence',stage:'hold',from:[1,2],to:[1,2],
    pendingRequests:[[0,0,1,1],[2,0,3,1]],remainingRequests:2}};
  const receipt={command:5,nativeCheck:{family:'sic_reception_access',observationRef:'b',matched:true,observationFacts:{
    beforeRef:'a',afterRef:'b',stage:'hold',position:[1,2],schema:'sic.request-return.v1'}}};
  const explain=(after?:number[][])=>renderSentence(progressFinding(receipt as never,q as never,false,{before,after})!);
  assert.match(explain(before),/2 pending badges remained unchanged/);
  assert.doesNotMatch(explain(),/unchanged/);
  const changed=structuredClone(before); changed[1]![3]=8;
  assert.doesNotMatch(explain(changed),/unchanged/);
  assert.doesNotMatch(explain(before.slice(0,1)),/unchanged/);
});
