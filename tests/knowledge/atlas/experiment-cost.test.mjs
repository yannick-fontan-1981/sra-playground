import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {commitments,contrastInPlan,reuseAfter,priceExperiment} from '../../../src/gsa/knowledge/atlas/experiment-cost.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';

const book=compileAtlas();
const state=(agents,crates=[],bridges=[])=>({agents,crates,bridges,turn:0,mirrors:[],threats:[]});
const question={role:'agents',missing:[4],access:'support'};
const probe={path:[1],intent:'contrast'};
function setup(){
  const rules=[{},{},{}];
  const original=state([0],[1,2]);
  const make=(...states)=>({indices:[0,1,2],projections:states.map(state=>({state}))});
  const forecast=make(original,state([1],[2],[3]),state([1],[2,3]));
  const arranged=make(state([1],[1,2]),state([4],[1],[3]),state([1],[1,2]));
  const m={state:original,candidates:[rules],live:[rules],g:{sites:[4]},forecast:()=>arranged};
  const offer={intent:'complete',path:[3],assumptions:[1]};
  return {m,forecast,offer,arranged};
}
test('A role lost in one surviving forecast can threaten an alternative use of the stock',()=>{
  for(const q of [account(book),directAccount({limit:32})]){
    const {m,forecast}=setup(),budget=initialEffort();
    const v=commitments(m.state,forecast,question,q,{},budget);
    assert.equal(v.status,'threatened');
    assert.deepEqual(v.threats,[[0,1,2,1]]);
    assert.equal(budget.tests,initialEffort().tests-3);
    assert.equal(v.loss.rows[2].moved,true);
    forecast.indices=[0,2];
    assert.equal(commitments(m.state,forecast,question,q,{},budget).status,'preserved');
    assert.equal(commitments(m.state,forecast,question,q,{priceAnyShift:true},budget).status,'threatened');
    assert.equal(commitments(m.state,forecast,{...question,access:'present'},q,{},budget),undefined);
  }
});
test('The pre-action counterfactual never turns a blocked suffix into a general impossibility',()=>{
  const {m,forecast,offer}=setup();
  assert.deepEqual(reuseAfter(m,offer,forecast,initialEffort(),1),{
    status:'disrupted',replace:{completed:false,steps:1},prepend:{expired:true,steps:2},edges:0});
  assert.equal(reuseAfter(m,offer,forecast,{edges:0},4).status,'insufficient');
  forecast.projections[1].state.agents=[4];
  assert.equal(reuseAfter(m,offer,forecast,initialEffort(),1).status,'available');
  m.live[0]=m.live[0].slice(2);
  assert.equal(reuseAfter(m,offer,forecast,initialEffort(),2).status,'unsupported');
});
test('A projected action must still separate all rivals this reading excluded under the selected law',()=>{
  const {m,forecast,offer,arranged}=setup(),b=initialEffort();
  const check=(menu=[3],avoid)=>contrastInPlan(m,offer,probe,forecast,menu,avoid,b);
  assert.equal(check().status,'embedded');
  assert.equal(check([1]).status,'unavailable');
  assert.equal(check([3],new Set([3])).status,'unavailable');
  arranged.projections[0].risk='unknown';
  assert.equal(check().status,'unsupported');
  delete arranged.projections[0].risk;
  arranged.projections[0].state=arranged.projections[1].state;
  assert.equal(check().status,'different-question');
  b.tests=0;
  assert.equal(check().status,'unpriced');
});
test('Withdrawal and observation share the same input without transferring a right to act',()=>{
  const check=(options,withdraw=[],walks=8)=>{
    const {m,forecast,offer}=setup(),b=initialEffort();b.walks=walks;
    let cost=0;
    const r=priceExperiment(m,question,probe,forecast,[3,1],undefined,b,account(book,{withdraw}),options,
      ()=>{cost++;b.search-=9;return offer},1);
    return [cost,r];
  };
  assert.equal(check({})[1].proposal.path[0],3);
  const [cost,t]=check({auditStock:true});
  assert.equal(cost,1);
  assert.equal(t.record.alternative.expanded,9);
  assert.equal(t.proposal,undefined);
  assert.equal(check({},['reasoning.planning.threats'])[0],0);
  assert.equal(check({},[],1)[0],0);
});
