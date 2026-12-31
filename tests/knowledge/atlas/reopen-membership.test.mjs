import assert from 'node:assert/strict';
import test from 'node:test';
import {actionableBinding} from '../../../src/gsa/knowledge/atlas/role-experiment.mjs';

function situation(){
  const cells=[{}, {}, {}, {source:[11,3]}];
  const group={missing:[9,10],members:[{site:1,original:false},{site:3,original:true}],options:[0,2]};
  const goal={missing:[9]};
  const budget={walks:3,edges:7,tests:20,probes:4,search:200};
  const tried=new Set([1]);
  const m={state:{turn:0,agents:[2,3]},candidates:[[0,1],[0,1,2]],live:[[0,1],[0,2]],
    forecast(s,d){
      assert.equal(s.turn,1);
      return {list:this.candidates[1],indices:[0,2],
        local:{status:d<3?'contrast':'same',different:[1,5]},projections:[{},{risk:true},{risk:d===1}]};
    }};
  return {cells,group,goal,budget,tried,m,menu:[1,2,3,6]};
}

function ask({cells,group,goal,budget,tried,m,menu}){
  return actionableBinding(m,cells,group,goal,menu,tried,budget);
}

test('Only a discriminating and safe follow-up merits reopening the deferred question',()=>{
  const s=situation(),before=structuredClone(s.m.state);
  const need=ask(s);
  assert.deepEqual(need,{product:4,walks:3,checks:[{site:3,d:2,possibilities:2,fields:[1,5]}]});
  assert.equal(s.budget.tests,11);
  assert.deepEqual(before,s.m.state);
  assert.equal(ask({...s,menu:[1,3,6]}),undefined);
});

test('A deferred question expires if its participant, uncertainty or purpose is gone',()=>{
  for(const change of [
    s=>s.m.state.agents[1]=0,
    s=>s.m.state.turn=1,
    s=>s.group.options=[0],
    s=>s.group.options=[2],
    s=>s.m.live[1]=[1],
    s=>s.goal.missing=[7],
    s=>s.group.members[1].original=false,
    s=>s.tried.add(3),
    s=>s.cells[3]=undefined,
    s=>s.menu=[1,2],
    s=>s.budget.walks=4,
    s=>s.budget.tests=8,
    s=>s.budget.edges=0,
    s=>s.budget.search=0,
    s=>s.budget.probes=1]){
    const s=situation();
    change(s);
    const before={...s.budget};
    assert.equal(ask(s),undefined,String(change));
    assert.deepEqual(s.budget,before);
  }
});
