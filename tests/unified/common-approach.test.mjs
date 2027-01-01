import assert from 'node:assert/strict';
import test from 'node:test';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {approaches} from '../../src/gsa/knowledge/common/approach-supply.mjs';
const moving=sign=>({translation:true,axial:true,from:[sign,0],to:[1+sign,0]});
function task(){
  const x={places:Array(35),laws:[[moving(1)]],state:{agents:[15],crates:[16,19],turn:0,bridges:[]},
    pool:{w:7,walls:[],water:[3,10,24,31],gates:[{i:27}],conditions:[{plates:[20],op:'all',gates:[27]}]}};
  const g=geometry(x),need={sites:[27],plates:[20],gate:g.gates[0]};
  return {g,x,need};
}
function prepare(options={},template=task(),left=100000){
  const {x,g,need}=template;
  const paid=[],proof={},ledger={pay(k){paid.push(k);return (left-=k)>=0}};
  return {x,proof,rank:approaches(g,x,[need],ledger,options,proof),paid};
}
test('blocking a narrow dry approach creates a requirement for a second supply',()=>{
  const t=task();
  t.x.state.crates=[16,17];
  const a=prepare({},t),b=prepare({ignoreLoad:true},t);
  a.rank(t.x.state);b.rank(t.x.state);
  assert.equal(a.proof.examined.first.remaining,1);
  assert.equal(b.proof.examined.first.remaining,0);
  assert(a.proof.examined.first.goals.length>1);
  const opened={...t.x.state,crates:[17],bridges:[10]};
  assert(Number.isFinite(a.rank(opened)));
  assert.equal(a.proof.examined.regions,2);
  a.rank(opened);
  assert.equal(a.proof.examined.regions,2);
});
test('a pull and a push have distinct approach sides and agree with the direct calculation',()=>{
  const ranks=[];
  for(const polarity of [1,-1]){
    const t=task();
    t.x.laws=[[moving(polarity)]];
    t.x.state.crates=[19];t.x.state.agents=[18];
    const a=prepare({},t),b=prepare({direct:true},t);
    const s=a.rank(t.x.state);
    assert.equal(s,b.rank(t.x.state));assert.deepEqual(a.paid,b.paid);
    ranks.push(s);
  }
  assert(ranks[0]<ranks[1]);
});
test('refuse an unsupported joint law or an exhausted survey without changing the world',()=>{
  const t=task(),prior=structuredClone(t.x);
  assert.equal(prepare({},t,0).rank,undefined);
  assert.deepEqual(t.x,prior);
  t.x.laws=[[moving(-1),moving(1)]];
  assert.equal(prepare({},t).rank,undefined);
  t.x.laws=[[moving(1)]];
  t.g.conditions[0].op='some';
  assert.equal(prepare({},t).rank,undefined);
});