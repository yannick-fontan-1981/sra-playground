import assert from 'node:assert/strict';
import test from 'node:test';
import { interactionFinding } from '../src/sic/clarity-interactions.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

const beforeRef = 'guard:epoch:1:revision:4:frame:abcd', afterRef = 'guard:epoch:1:revision:5:frame:bcde';
const before = [[0,1,0,2]], after = [[0,1,2,0]];
const capturedAt = { observationRef:beforeRef, sequence:4, level:1, stepIndex:0 };
function show(criterion:string, facts: Record<string,unknown>, body:Record<string,unknown>, reason:string, won=false){
  const receipt = {sessionId:'guard',sequence:5,fromLevel:1,toLevel:won?2:1,command:1,
    nativeCheck:{reason,matched:true,observationRef:afterRef,observationFacts:{beforeRef,afterRef,...body},
      experimentVerdict:'supported'}} as unknown as DirectionalReturn;
  const c = {criterion,capturedAt,facts:{command:'ACTION1',...facts},evidence:[beforeRef]} as unknown as CapturedChoiceRationale;
  const clause=interactionFinding(receipt,c,won,{before,after,frames:[before,after]});
  return clause? renderSentence(clause):undefined;
}
test('a crossing changes separately from the stationary piece and the reserve',()=>{
  const point=[4,7], crossing=[5,7];
  const output=(change:Record<string,unknown>)=>show('grid_detail.hold_observed_period',
    {kind:'wait',from:point,target:crossing,charges:3},{schema:'sic.crossing-wait.v1',from:point,to:point,
      crossing,charges:3,changed:true,occupied:true,...change},'verify_stationary_control_return');
  assert.match(output({})!,/stayed at row 8, column 5.*row 8, column 6 remained occupied.*3 pulses/);
  assert.match(output({occupied:false})!,/obstacle left/);
  for(const change of [{charges:2},{to:crossing},{crossing:point},{changed:false}])assert.equal(output(change),undefined);
});
test('a marker entry precedes its landing and leaves the next cell to check',()=>{
  const entry=[5,6];
  const output=(change:Record<string,unknown>)=>show('grid_detail.timed_route',{entry},
    {schema:'sic.marker-landing.v1',entry,entryFrame:0,frame:1,landing:[5,3],next:[4,3],available:false,...change},
    'check_directional_marker_landing');
  assert.match(output({})!,/entered.*row 7, column 6.*slid to row 4, column 6.*check.*row 4, column 5/);
  for(const change of [{entryFrame:1},{landing:entry},{next:[4,7]},{available:true},{afterRef:beforeRef}])assert.equal(output(change),undefined);
});
test('a win without the recorded exit or the receiver frame supplies no physical statement',()=>{
  const exit=[7,2],from=[7,3];
  const output=(change:Record<string,unknown>)=>show('grid_detail.reach_next_measured_exit',{from,exit,target:exit},
    {schema:'sic.exit-arrival.v1',from,exit,frame:0,...change},'official_boundary',true);
  assert.match(output({})!,/marked exit at row 3, column 8 in frame 1/);
  for(const change of [{exit:from},{frame:2},{afterRef:'unrelated'}])assert.equal(output(change),undefined);
  const receivers=(frame:number)=>show('reception_detail.reception.match_position_and_color',{},
    {schema:'sic.receivers-full.v1',total:5,frame},'official_boundary',true);
  assert.match(receivers(1)!,/All 5 receivers.*required colors in frame 2/);
  assert.equal(receivers(2),undefined);
});
test('a direction competes with clicks without promising control over a shape',()=>{
  const choice={probe:'ACTION1',alternative:'ACTION6:2,3',criterion:'encounter_order' as const,
    witnessedReturns:0,alternativeReturns:0,otherInputs:7,nearestAlternatives:[{action:'ACTION6:2,3',returns:0,deferred:false}]};
  const expected=inputChoiceRationale(choice,0,null,undefined,[beforeRef])!.expected!;
  assert.match(renderSentence(expected),/positions and the appearance of the visible shapes after Up.*animation.*settled board.*available commands/);
  assert.equal(inputChoiceRationale(choice,1,null,undefined,[beforeRef])!.expected,undefined);
});
