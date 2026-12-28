import test from 'node:test';
import assert from 'node:assert/strict';
import {requirements,testRequirements,separate} from '../../src/gsa/factors/requirements.mjs';
import {induceCases,infer,isolateCase} from '../../src/gsa/factors/cases.mjs';
import {conditionsOfOrder,settingStudy} from '../../src/gsa/factors/sequence-conditions.mjs';
import {perturbations} from '../../src/gsa/factors/plan-tests.mjs';

const bools=n=>Array.from({length:2**n},(_,i)=>Array.from({length:n},(_,k)=>!!(i&(1<<k))));
const examples=(n,accept)=>bools(n).map((facts,ref)=>({ref,facts,accepted:accept(facts)}));

test('a new result can separate formerly indistinguishable causes',()=>{
  const items=examples(3,([x,y,z])=>x&&!y&&z);
  const evidence=items.filter(({facts:[x,,z]})=>x===z);
  const first=requirements(evidence);
  assert.equal(first.width,2);
  assert.equal(testRequirements(first,[true,false,false]),undefined);
  assert.equal(testRequirements(first,[true,true,null]),false);
  const full=requirements(items);
  assert.equal(full.width,3);
  assert(full.alternatives[0].every(t=>t.exceptions.length===1));
  for(const {facts,accepted}of items)assert.equal(testRequirements(full,facts),accepted);
  assert.equal(requirements(items,{width:2}).status,'beyond-width');
  assert.equal(requirements(items,{limit:1}).status,'unfinished');
  assert.equal(requirements([{facts:[true],accepted:true}]).status,'insufficient');
});
test('unobserved data cannot be used as an exclusion',()=>{
  const mixed=[{ref:'x',facts:[true,true],accepted:true},{ref:'y',facts:[null,true],accepted:false}];
  assert.deepEqual(requirements(mixed),{status:'unexplained',uncovered:['y']});
  assert(!separate(mixed,[0])[0].witness);
  assert.equal(testRequirements(requirements(mixed),[true,true]),undefined);
});
test('preserve tied covers with different assignments, and reject an inconsistent vocabulary',()=>{
  const rows=[[1,1,1,1],[0,0,1,1],[1,1,0,0],[0,1,1,0],[1,0,0,1]]
    .map((facts,ref)=>({facts:facts.map(Boolean),accepted:!ref,ref}));
  const out=requirements(rows);
  assert.equal(out.alternatives.length,2);
  assert.equal(testRequirements(out,[true,false,true,false]),undefined);
  assert.throws(()=>requirements(rows.concat({facts:[],accepted:true})));
});
test('a program can require at least four independent attributes across different fields',()=>{
  const fields=a=>Object.fromEntries(a.map((on,i)=>['side/'+i,[on?'plus':'minus']]));
  const cases=bools(5).map(a=>({fields:fields(a),label:a[1]&&!a[2]&&a[3]&&a[4]?'open':'shut'}));
  assert(!induceCases(cases));
  const study=induceCases(cases,{products:true});
  const p=study.solutions[0];
  assert.equal(p.product.width,4);
  const checks=isolateCase(p,cases,fields([false,true,true,false,true]));
  assert(checks.complete);
  for(const t of cases)assert.equal(infer(study,t.fields).label,t.label);
  assert.equal(infer(study,{}),undefined);
});
test('relative order can matter without requiring the presence of an optional occurrence',()=>{
  const value=s=>s.includes(0)&&s.includes(2)&&s.indexOf(0)<s.indexOf(2);
  const data=perturbations(3).map(seq=>({seq,value:value(seq)}));
  const h=conditionsOfOrder(3,data);
  for(const t of data)assert.equal(h.predict(t.seq),t.value);
  assert.equal(h.predict([0,2]),true);assert.equal(h.predict([2,0]),false);
});
test('the equality of formal endpoints does not prove the intervening states were reachable',()=>{
  const result=settingStudy(0,[0,1],i=>[false,false,null,true][i]);
  assert(result.endpoint.reverse);assert.equal(result.path.proof.reverse,null);
  assert.equal(result.path.proof.reference,true);
});

import {edition,withdrawals} from '../../src/gsa/factors/editions.mjs';
test('a new policy must preserve the meaning of all earlier names',()=>{
  assert(!edition('factoredconditions').componentTests);
  assert(!edition('factoredprograms').componentTests);
  const {componentTests,...newer}=edition('factoredclauses');
  assert(componentTests);
  assert.deepEqual({...newer,componentTests:false},edition('factoredprograms'));
  assert.deepEqual(withdrawals('factoredclauseswithoutcomponentproof'),['componentproof']);
});
