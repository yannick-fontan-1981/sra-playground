import test from 'node:test';
import assert from 'node:assert/strict';
import { FactoredMotion,logicalEffects } from '../../src/gsa/factored-motion.mjs';

function ask(at,site={}){
  return {at,frame:'image/'+at,track:'s/a',law:['move',1,'origin'],claim:'indicator',coherence:'C11',
    schema:{path:['expect','C11','alone','key','change'],coherence:'C11',
      indicator:'réponseLiée',families:['cause'],when:{probe:'répéter'}},facts:site};
}

test('one positive aspect does not validate an entire vector',()=>{
  const yes={expected:true},no={expected:false};
  assert.equal(logicalEffects({motion:yes}),undefined);
  assert.equal(logicalEffects({motion:yes,heading:yes,extent:yes}),true);
  assert.equal(logicalEffects({motion:no}),false);
  assert.equal(logicalEffects({motion:yes,extent:no}),false);
  assert.equal(logicalEffects({heading:no}),false);
});

test('a stopped track supplies no negative lesson for direction or extent',()=>{
  const model=new FactoredMotion();
  model.propose(ask(2,{x:0}),[0,2]);
  model.record([0,2],'proof/2');
  model.propose(ask(3,{x:1}),[0,2]);
  const result=model.record([0,0],'proof/3');
  assert.deepEqual(result.outcome,{motion:false,heading:null,extent:null});
  assert(result.review.motion.created);
  for(const k of ['heading','extent'])assert.deepEqual(result.review[k],{});
  const next=model.propose(ask(4,{x:0}),[0,2]);
  assert.equal(next.questions.heading.last,true);
  assert.equal(next.questions.motion.last,false);
  assert.equal(next.expected,undefined);
  model.record(null);
  assert.throws(()=>model.propose(ask(5),[1,2]));
});

test('a longer motion only refutes the magnitude of a predicted forward step',()=>{
  const model=new FactoredMotion();
  model.propose(ask(2,{x:0}),[3,0]);
  model.record([3,0],'proof/2');
  model.propose(ask(3,{x:1}),[3,0]);
  const d=model.record([9,0],'proof/3');
  assert.deepEqual(d.outcome,{motion:true,heading:true,extent:false});
  assert(d.review.extent.created);
  const p=model.propose(ask(4,{x:1}),[3,0]);
  assert.equal(p.expected,false);
  assert.equal(p.questions.motion.expected,undefined);
  assert.equal(p.questions.heading.expected,undefined);
  model.record([3,0],'proof/4');
  assert.equal(model.propose(ask(5,{x:1}),[3,0]).expected,undefined);
});
