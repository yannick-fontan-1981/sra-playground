import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progressFinding } from '../src/sic/field-progress-return.ts';
import { isReasoningClause,renderSentence } from '../src/sic/reasoning-english.ts';

function example(family:string,schema:string,criterion:string,facts:any,observation:any,command=6){
  const choice:any={criterion,capturedAt:{observationRef:'before'},facts};
  const check:any={family,matched:true,observationRef:'after',
    observationFacts:{schema,beforeRef:'before',afterRef:'after',...observation}};
  const receipt:any={nativeCheck:check,command,clickPosition:[5,8],fromLevel:3};
  const show=(win=false,frames:number[][][]=[])=>{
    const clause=progressFinding(receipt,choice,win,{frames});
    if(!clause)return '';
    assert.ok(isReasoningClause(clause));
    return renderSentence(clause,['#000000','#00ffff','#0070ff']);
  };
  return {show,check,f:check.observationFacts};
}
test('A measured extension keeps earlier connections and needs an old-board frame at the boundary',()=>{
  const path=[[0,0],[0,1],[1,1]];
  const {show,f}=example('sic_verify_trace_coverage','sic.trace-extension.v1','trace-coverage.single-visit-and-endpoint-constraints.v1',
    {path,covered:2,total:3,chosen:path[2],endpoint:path[2]},
    {from:path[1],to:path[2],covered:3,earlierPreserved:true,click:[5,8]});
  assert.match(show(),/1 earlier connection stayed visible/);
  assert.equal(show(true),'');
  f.frameIndex=0;
  assert.equal(show(true),'');
  assert.match(show(true,[[[1]]]),/marked endpoint.*all 3 cells in frame 1/);
  f.earlierPreserved=false;
  assert.equal(show(true,[[[1]]]),'');
});
test('The edit binds the old and new values to one control, independently of the desired value',()=>{
  const {show,f}=example('sic_window_coverage','sic.receiver-edit.v1','window-coverage.covering-configuration.v1',
    {edit:{field:'filter',receiver:2,current:1,expected:2,desired:0,point:[5,8]}},
    {field:'filter',receiver:2,point:[5,8],previous:1,current:2,sequenceAndOtherSettingsUnchanged:true});
  assert.match(show(),/receiver 3 at pixel \(6, 9\) changed from cyan to blue/);
  f.current=0;assert.equal(show(),'');
  f.current=2;f.afterRef='future';assert.equal(show(),'');
});
test('A return to the initial arrangement excludes one timing and clears only measured badge changes',()=>{
  const badge=[3,2,6,4];
  const {show,check,f}=example('sic_reception_access','sic.request-return.v1','support.shortest_unserved_receiver',
    {kind:'sequence',command:'ACTION4',stage:'route',from:[3,0],to:[4,0],target:[8,0],receiptRequests:[badge]},
    {stage:'route',reset:{site:[4,0],turn:9,cleared:[badge]}},4);
  assert.equal(show(),'');check.matched=false;
  assert.match(show(),/initial arrangement.*badge at pixel \(4, 3\).*disappeared.*pixel \(5, 1\) on turn 9/);
  f.reset.site=[5,0];assert.equal(show(),'');
});
