import assert from 'node:assert/strict';
import test from 'node:test';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {jointApproach} from '../../src/gsa/knowledge/common/joint-approach.mjs';
import {prerequisites} from '../../src/gsa/knowledge/common/approach-prerequisites.mjs';

function fixture(options={},water=[2,11,20,29,38,47,56],crates=[12,13,15],left=32,limit=50000){
  const g=geometry({places:Array(63),pool:{w:9,walls:[],water,gates:[],conditions:[]}});
  const state={agents:[22],crates,turn:0,bridges:[]};
  let cap=left,used=0;
  const proof={},budget={get available(){return cap},open(){return --cap>=0}};
  const ledger={pay:n=>(used+=n)<=limit,stats:{}};
  const plan=jointApproach(g,{state},[{plates:[14,10],sites:[]}],[54],1,options,budget,ledger,proof);
  return {g,proof,state,plan,rank:plan?.rank(state),used,cap};
}
test('rejecting an unfunded matching can expose a viable allocation hypothesis',()=>{
  const t=fixture(),direct=fixture({direct:true});
  assert.deepEqual(t.proof.trials.map(r=>r.missing),[1,1,undefined]);
  assert.equal(t.cap,29);
  assert.deepEqual(t.proof.goals,[14,10,20]);
  assert.deepEqual(t.proof.trials.at(-1).taken,[15,13]);
  assert.deepEqual(t.proof.trials.at(-1).rounds[0],[{goal:20,cargo:12,via:[]}]);
  assert(!fixture({firstMatch:true}).plan);
  assert.equal(t.used,direct.used);
  assert.equal(t.rank,direct.rank);
  assert.deepEqual(t.proof,direct.proof);
  assert(!t.plan.met({bridges:[11]}));
  assert(t.plan.met({bridges:[20]}));
});
test('neither a depleted budget nor the absence of an affordable candidate proves a solution',()=>{
  assert(!fixture({},undefined,undefined,6).plan);
  assert(!fixture({},undefined,undefined,32,100).plan);
  assert(!fixture({},undefined,[12,13]).plan);
});
test('changes of operating side cost travel even on entirely dry land',()=>{
  const {g,state,proof}=fixture({},[],[13,16]);
  assert(proof.placementOnly);
  const path=prerequisites(g,state,14,[],1,{}, {pay:()=>true});
  assert.equal(path.get(13).reposition,0);
  assert.equal(path.get(22).reposition,2);
  assert(!fixture({noDryAssignment:true},[],[13,16]).plan);
});
