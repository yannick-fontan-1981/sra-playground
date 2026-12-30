import test from 'node:test';
import assert from 'node:assert/strict';
import {commitment,classify,evaluate} from '../../scripts/unified/revision-scope.mjs';

const item=(primary,alternate)=>({
  modeling:{question:{relation:'example',hypotheses:[
    {id:'primary',relation:'predictedChange',projection:true},
    {id:'bystander',relation:'placement',position:true}]}},
  modelReceipt:{observed:[{id:'primary',matched:primary},{id:'bystander',matched:alternate}]}});
test('A rival position forecast neither grants nor denies fulfilment of the main promise',()=>{
  const yes=commitment(item(true,false));
  assert.equal(yes.state,'held');assert(yes.conflict&&yes.other);
  assert.equal(commitment(item(false,true)).state,'refuted');
  assert.equal(commitment(item(null,true)).state,'unmeasured');
  const p=item(true,false);
  p.modeling.question.hypotheses[0].relation='another';
  assert.equal(commitment(p).state,'mixed');
  p.modelReceipt.observed.reverse();assert.throws(()=>commitment(p));
});
test('Outcome of the next nomination cannot cross a boundary or erase the original failure',()=>{
  const row={code:'test',opening:'x',steps:[{level:1,action:1,after:'y'},{level:1,action:2,after:'y'},
    {level:2,action:2,after:'z'},{level:2,action:'undo',after:'k'}]};
  const x=classify(row,[item(false,true),item(false,false),item(false,null),{}]);
  assert.equal(x.states.refuted,3);
  assert.deepEqual(x.cases.map(t=>[t.changed,t.same,t.host]),[[true,true,false],[false,false,false],[true,false,true]]);
  assert.equal(x.cases[0].following,'refuted');
});
test('An unavailable input is not evidence of dependence',()=>{
  const t={host:false,index:4,stop:7,changed:true,following:'held',same:true,
    original:{reason:'credit',proof:'k',count:3,first:{changed:true}},
    omit:{reason:'unlicensed',proof:'k',count:0}};
  const s=evaluate([t]).changed;
  assert.equal(s.omit,0);assert.equal(s.credit,1);assert.equal(s.held,1);
  t.omit.proof='other';assert.throws(()=>evaluate([t]));
});
