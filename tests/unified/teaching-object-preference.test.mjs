import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ObjectPreference} from '../../src/gsa/factors/object-preference.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const world=(a,b)=>scan([[0,0,0,0,0,0,0],[0,a,0,0,0,b,0],[0,0,0,0,0,0,0]]);
const probe=(x,utility)=>({command:{d:6,p:[x,1]},relation:'responseTo',utility});
const pair=[probe(1,.67),probe(5,.66)];
test('recipient preferences require evidence and retain the more valuable experiment',()=>{
  for(const scene of [world(1,1),world(3,7),world(6,4)]){
    const agent=new ObjectPreference({experience:[['site.reacts',2]]});
    const pick=()=>agent.compare(scene,pair);
    assert(!pick().selection.switch);
    assert.equal(agent.learn(scene,[5,1],true,false),undefined);
    const newPlan=pick();
    assert(newPlan.selection.switch);
    assert.deepEqual(newPlan.command,pair[1].command);
    assert.deepEqual(newPlan.selection.item.proof,[['site.reacts',2]]);
    assert(newPlan.margin>0);
    assert.deepEqual(agent.learn(scene,[5,1],false,true,newPlan.selection),
      {executed:true,respond:true,credit:true});
    assert(!agent.compare(scene,[pair[0],probe(5,.29)]).selection.switch);
    agent.interrupt();
    assert(pick().selection.switch);
    agent.boundary();
    assert(!pick().selection.switch);
  }
});
test('a plan with a route or a different purpose never participates in these votes',()=>{
  const s=world(1,5),local=new ObjectPreference({},'local');
  local.observe(s,[5,1],true,false);
  assert(local.compare(s,pair).selection.switch);
  for(const partial of [{route:[1]},{relation:'contact'},{command:{d:1}}]){
    assert.equal(local.compare(s,[pair[0],{...pair[1],...partial}]),undefined);
    assert.equal(local.compare(s,[{...pair[0],...partial},pair[1]]),undefined);
  }
});
test('observations can be held fixed with or without lessons from other games',()=>{
  for(const [flag,name]of [['localorders','local'],['previousorders','previous'],['imageorders','image'],['','experience']]){
    const config=configuration('factoredobjectvotes'+(flag?'withoutitinerary'+flag:''));
    assert.equal(config.orderPrior,name);
    assert(config.priorityVotes);
    assert(!config.peerEffects&&!config.branchAccess);
  }
});
