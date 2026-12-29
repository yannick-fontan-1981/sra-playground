import test from 'node:test';
import assert from 'node:assert/strict';
import {physical} from '../../scripts/unified/teacher-views.mjs';
import {reading} from '../../scripts/unified/control-views.mjs';
const row=actions=>({steps:actions.map(action=>({action,level:1})),view:'keyscadb',won:0,levels:3});
const decision=(intent,pressed,key,provisional=false)=>({
  modeling:{question:{meaning:{intent,pressed,key,provisional}}}
});
test('A missing interpretation, an incorrect one, and an exploratory action are counted separately',async()=>{
  const r=row([1,2,3,4,1,1,5,'reset',2]);
  const data=[decision(1,1),decision(1,2,2),decision(4,3,3,true),
    decision(1,4,4),{modeling:{question:{meaningTest:{pressed:1}}},modelReceipt:{keyStudy:{pressed:1}}},
    {modeling:{}},{},{modelReceipt:{keyStudy:{restart:true,exact:true}}},decision(1,2,2)];
  const t=reading(r,await physical(r),data);
  assert.equal(t.unnamed,1);assert.equal(t.tests,1);
  assert.equal(t.assigned,3);assert.equal(t.tentative,1);
  assert.equal(t.errors,1);assert.equal(t.mistaken,0);
  assert.equal(t.ordinary,1);assert.equal(t.contrary,1);
  assert.equal(t.afterReset,1);assert.equal(t.afterResetError,0);
  assert.equal(t.restored,1);
});
test('Compose the local basis with the real pressed key before checking the intended effect',async()=>{
  const r=row([2]);
  const d=decision(3,4,4);
  d.modeling.question.referenceFrame={right:[0,1],out:[1,0]};
  assert.equal(reading(r,await physical(r),[d]).errors,0);
  d.modeling.question.meaning.pressed=3;
  assert.throws(()=>reading(r,[[1,null,null]],[d]));
});
test('A commitment in the basis of physical controls cannot be charged as a failed direction',async()=>{
  const r=row([2]);
  const d=decision(3,2);d.modeling.question.meaning.input={control:2};
  const t=reading(r,await physical(r),[d]);
  assert.equal(t.direct,1);assert.equal(t.eligible,0);assert.equal(t.contrary,0);
});
test('Inquiry, missing testimony and turns can be withdrawn from the same base',async()=>{
  const {configuration}=await import('../../src/gsa/factors/agent.mjs');
  const fixed=configuration('factoredchoiceprior');
  const single=configuration('factoredrolecontrols');
  const joint=configuration('factoredjointcontrols');
  assert.deepEqual(single,{...fixed,functionInquiry:true});
  assert.deepEqual(joint,{...single,sparseInputs:true,turnInquiry:true});
  assert.deepEqual(configuration('factoredjointcontrolswithoutcoverageinputsfunctionquestionturnquestion'),fixed);
});
