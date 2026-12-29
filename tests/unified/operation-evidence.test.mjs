import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {controlEvidence} from '../../src/gsa/factors/plan-evidence.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

function setup(){
  return {study:{review:true,lastIntent:4,measurements:[4,2]},counts:{available:0,failed:0,unsettled:0,fulfilled:0,postponed:0}};
}
test('suspend only the outstanding input review when a predicted operation already succeeded',()=>{
  const {study,counts}=setup();
  assert(controlEvidence(study,{moved:true,matched:true},counts));
  assert.equal(study.review,false);assert.equal(counts.postponed,1);
  assert.deepEqual(study.measurements,[4,2]);assert.equal(study.lastIntent,4);
  study.review=true;
  assert.equal(controlEvidence(study,{matched:false},counts),false);
  assert.equal(counts.failed,1);assert.equal(study.review,true);
});
test('an unreadable or donated outcome cannot silence a control question, nor interrupt a paid trial',()=>{
  const {study,counts}=setup();
  for(const q of [undefined,{modified:true},{matched:true,refuted:true},{matched:true,donated:true},{matched:true,layout:false}]){
    assert(!controlEvidence(study,q,counts));assert(study.review);
  }
  for(const key of ['trial','active'])assert(!controlEvidence({...study,[key]:{}},{matched:true},counts));
  assert.equal(counts.unsettled,5);assert.equal(counts.postponed,0);
});
test('an anchored experiment differs in a single variable from the two control inquiries',()=>{
  const control=configuration('factoredjointcontrolswithoutcoverageinputs');
  const planned=configuration('factoredanchoredcontrols');
  assert.deepEqual(planned,{...control,operationEvidence:true});
  assert(supportedPolicy('counted-factoredanchoredcontrols'));
});
