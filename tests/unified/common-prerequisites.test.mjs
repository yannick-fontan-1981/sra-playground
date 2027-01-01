import assert from 'node:assert/strict';
import test from 'node:test';
import {prerequisites,prerequisitesFor} from '../../src/gsa/knowledge/common/approach-prerequisites.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';

const generous=()=>({pay:n=>Number.isFinite(n)&&n>=0});
const sketch=(water=[2])=>{
  const state={agents:[0],turn:0,crates:[1,3],bridges:[]};
  const g=geometry({places:Array(7),pool:{w:7,walls:[],water,gates:[],conditions:[]}});
  return {g,state};
};
function propose(settings={},input=sketch(),end=1,ledger=generous()){
  const proof={};
  const {g,state}=input;
  const program=prerequisitesFor(g,{state},[{sites:[5],plates:[4]}],[end],1,settings,ledger,proof);
  return {proof,program};
}
test('invent a second use of a load when a delivery needs a standing place',()=>{
  const {state}=sketch();
  const a=propose(),d=propose({direct:true});
  assert.deepEqual(a.proof.steps[0].causes,[{goal:4,cargo:3,via:[2]}]);
  assert.deepEqual(a.proof.goals,[4,2]);
  assert.deepEqual(a.proof.steps[1].causes.map(t=>[t.goal,t.cargo]),[[2,1],[4,3]]);
  const start=a.program.rank(state);
  assert.equal(d.program.rank(state),start);
  assert.deepEqual(a.proof,d.proof);
  assert(a.program.rank({...state,agents:[1],bridges:[2],crates:[3]})<start);
  a.program.rank({...state,agents:[1]});
  assert.equal(a.proof.priced,2);
  assert(!propose({omitSupport:true}).program);
  assert(!propose({omitSide:true}).program);
});
test('two obligations may share an improvement but never consume the same unit twice',()=>{
  const x=propose({},sketch(),6);
  assert.deepEqual(x.proof.goals,[4,2]);
  assert(!x.program.met({bridges:[]}));
  assert(x.program.met({bridges:[2]}));
  const scarce=propose({},sketch([2,6]),6);
  assert.equal(scarce.proof.shortfall,1);
  assert(!scarce.program);
  assert(!propose({},sketch(),6,{pay:()=>false}).program);
});
test('a side can be necessary for pushing and unnecessary for pulling, or vice versa',()=>{
  for(const p of [2,5]){
    const {g,state}=sketch([p]);
    const reach=sign=>prerequisites(g,state,4,[],sign,{},generous()).get(3);
    assert.deepEqual(reach(1).via,p===2?[2]:[]);
    assert.deepEqual(reach(-1).via,p===5?[5]:[]);
  }
});
