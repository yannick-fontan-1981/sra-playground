import test from 'node:test';
import assert from 'node:assert/strict';
import { Diagnosis } from '../../src/gsa/diagnosis.mjs';
import { diagnoseContacts,restorePlan,validateSteps } from '../../src/gsa/engagement.mjs';
import * as system from '../../src/gsa/joint-lab.mjs';

function sample(w=7,k=1) {
  const p=3*w+3;
  const m={w,n:1,size:2,deltas:[-w,w,-1,1],turns:new Map(),boxes:[p],actors:[p-w,p+2*w],
    active:1,walk:new Set(Array.from({length:w*7},(_,i)=>i)),inks:[k],effort:[2],
    fixtures:new Map([[p+2*w,{k:w,style:'pin',tab:true}]]),
    forms:[[{k:w,style:'pin',tab:true}],[],[-w,w].map(d=>({k:d,style:'pin',tab:false}))],
    goals:[{ink:k,p:p+1}]};
  const s=system.initial(m);
  const problem=diagnoseContacts(m,s,system);
  const diagnosis=new Diagnosis();
  const forecast=(left,flags={})=>restorePlan(m,s,left,'r',system,
    {diagnosis,options:{adaptFaces:true,prepareContacts:true,...flags}},problem);
  return {m,s,problem,diagnosis,forecast};
}

test('Dual occupation implies a missing opposite face, without changing the original',()=>{
  for(const [w,k]of [[7,3],[10,12]]){
    const {m,s,problem,forecast}=sample(w,k);
    assert.deepEqual(problem.missing,[{load:2,face:0,value:6}]);
    assert.equal(problem.variants.length,1);
    const out=forecast(4);
    assert.equal(out.path.length,3);
    assert.deepEqual(out.path.map(t=>t.d),[5,1,4]);
    assert.equal(m.fixtures.get(s.p[1]).k,w);
    assert.equal(out.model.fixtures.get(s.p[1]).k,-w);
    assert(validateSteps(out.model,s,out.path,system.jointMove));
    assert(!validateSteps(m,s,out.path,system.jointMove));
    assert(!validateSteps(out.model,s,out.path.slice(1),system.jointMove));
    assert(!validateSteps(out.model,s,out.path.slice(0,2),system.jointMove));
  }
});

test('A revised contact cannot spend the diagnostic horizon or ignore its control',()=>{
  const {forecast,diagnosis}=sample();
  assert.equal(forecast(2),undefined);
  assert(diagnosis.counts.exhausted);
  assert.equal(forecast(6,{adaptFaces:false}),undefined);
});

test('Known rotation keeps another physical explanation open',()=>{
  const {m,s}=sample();
  m.turns.set(0,1);
  const problem=diagnoseContacts(m,s,system);
  assert.deepEqual(problem.missing,[]);
  assert.deepEqual(problem.variants,[]);
});
