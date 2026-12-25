import assert from 'node:assert/strict';
import test from 'node:test';
import {compareResponses,Response} from '../../src/gsa/factors/reaction.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {crossings} from '../../scripts/unified/forecast-results.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {trainingPacket,checkPacket} from '../../scripts/unified/panel.mjs';

const rank=(points,options)=>compareResponses(new Map(points.map((score,i)=>[i+1,{score}])),options);
test('a single comparison is insufficient and a vote never forbids a direction',()=>{
  const single=rank([.15,.95]);
  assert.equal(single.get(2).rank,0);
  const mixed=rank([.15,.45,.45,.6]);
  assert.deepEqual([...mixed.values()].map(x=>x.rank),[-.5,0,0,.5]);
  assert.equal(rank([0,1],{untrimmed:true}).get(1).rank,-.5);
  const plan={command:{d:4},utility:1};
  new Response().consider(mixed,plan);
  assert.equal(plan.utility,1.08);
  assert.equal(plan.response.rivals.length,3);
  assert.equal(plan.response.direction,4);
  const frozen={...plan};
  new Response(null,{silentResponse:true}).consider(mixed,frozen);
  assert.equal(frozen.utility,plan.utility);
});
test('held-out responses and passages travel independently through the gate',async()=>{
  const code='AS66',load=async suffix=>{
    const policy='factoredresponse'+suffix,examples=await trainingPacket(policy,code);
    const factorModules=['gsa/factors/agent.mjs'];
    const r={policy,code,factorModules,modules:digest(factorModules),donors:1,memoryDigest:digest(examples)};
    checkPacket(r);
    assert.throws(()=>checkPacket({...r,memoryDigest:digest([])}));
    return agent(configuration(policy),examples);
  };
  const full=await load('');
  assert(full.response.model&&full.mobility.root);
  assert.equal((await load('withoutmobility')).mobility.root,undefined);
  assert.equal((await load('withoutimpacttrim')).response.model,undefined);
  assert.notDeepEqual((await load('withoutchoice')).response.model,full.response.model);
  assert.notDeepEqual((await load('withoutchanged')).response.model,full.response.model);
  assert.equal((await load('withoutinfluence')).options.silentResponse,true);
  assert.equal((await load('withoutmotionhistory')).options.fixedMotion,true);
});
function trial(values,yes=0,no=0,ref){
  const plan={command:{d:1},utility:1};
  new Response().consider(rank([.4,.3,.2]),plan);
  const value=(.7+yes)/(1+yes+no),expect=value>.5;
  const hypotheses=values.map((_,id)=>({id,expect,relation:'passage'}));
  const observed=values.map((actual,id)=>({id,actual,matched:actual===expect}));
  const passage=values.map((_,id)=>({id,index:id,permit:true,forecast:{key:1,prior:.7,value,yes,no,ref}}));
  return {after:'from'+yes+no,modeling:{question:{hypotheses,passage,response:{...plan.response,local:true}}},
    modelReceipt:{observed}};
}
test('the audit checks simultaneous votes, restorations, new episodes and invented history',()=>{
  const a={level:1,action:1},start=trial([false,false]),end=trial([false],0,1,'from00');
  const result=crossings([a,{level:1,action:'undo'},a],[start,{},end]);
  assert.deepEqual([result.n,result.actions,result.votes,result.priorMiss,result.miss],[3,2,2,3,2]);
  assert.throws(()=>crossings([a,a],[start,trial([false],0,2,'from00')]));
  assert.throws(()=>crossings([a,{...a,level:2}],[start,end]));
  const changed=structuredClone(start);
  changed.modeling.question.response.score=1.1;
  assert.throws(()=>crossings([a],[changed]));
});
