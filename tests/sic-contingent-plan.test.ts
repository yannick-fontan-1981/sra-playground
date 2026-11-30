import assert from 'node:assert/strict';
import test from 'node:test';
import {planContingent} from '../src/sic/contingent-plan.ts';
import {frontierPlan,rememberFrontier,type FrontierEdges,type FrontierMap} from '../src/sic/causal-frontier.ts';
import {inputKey} from '../src/sic/element-test-battery.ts';
import {plannedConditionProbe,type ConditionLaw} from '../src/sic/condition-composition.ts';

test('an indistinguishable pair is uncertified until a delayed experiment has time to return',()=>{
  type State='start'|'pending'|'a'|'b'|'win'|'loss';
  const rivals=['a','b'].map(id=>({id,state:'start' as State}));
  const solve=(commands:number,states=100)=>planContingent<State,string>({
    rivals,observe:s=>s,key:s=>s,
    commands:state=>state==='start'?['commit-a','commit-b','query']:state==='pending'?['wait']:['commit-a','commit-b'],
    advance:({id,state},action)=>{
      if(action==='query')return 'pending';
      if(action==='wait')return id as State;
      if(action==='commit-'+id)return 'win';
      return state==='win'?'win':'loss';
    },
    won:s=>s==='win',lost:s=>s==='loss',budget:{commands,states},
  });
  assert.equal(solve(2).status,'no_policy');
  assert.equal(solve(3,1).status,'state_cap');
  const result=solve(3);
  assert.equal(result.status,'solved');
  assert.ok(result.policy);
  assert.equal(result.policy.action,'query');
  const wait=result.policy.branches.get('pending');
  assert.equal(wait?.action,'wait');
  assert.equal(wait?.branches.get('a')?.action,'commit-a');
  assert.equal(wait?.branches.get('b')?.action,'commit-b');
});

test('a known approach reaches the untested manipulation and drops a contradicted leg',()=>{
  const cmd=(action_ref:string)=>({action_ref,data:{}});
  const turn=cmd('ACTION1'), traverse=cmd('ACTION2'), testInput=cmd('ACTION5'), decoration=cmd('ACTION3');
  const states:FrontierMap={};
  rememberFrontier(states,'loop',{reference:'r20',inputs:[{command:turn,informative:false}]});
  rememberFrontier(states,'junction',{reference:'r16',inputs:[{command:traverse,informative:false}]});
  rememberFrontier(states,'mechanism',{reference:'r18',inputs:[{command:decoration,informative:false},{command:testInput,informative:true}]});
  const edges:FrontierEdges={
    loop:{[inputKey(turn)]:{command:turn,to:'junction',evidence:'r16'}},
    junction:{[inputKey(traverse)]:{command:traverse,to:'mechanism',evidence:'r18'}},
  };
  assert.equal(frontierPlan(states,edges,'loop',states.loop!.inputs,2),undefined);
  const plan=frontierPlan(states,edges,'loop',states.loop!.inputs,3);
  assert.deepEqual(plan?.approach.map(edge=>edge.command),[turn,traverse]);
  assert.deepEqual(plan?.trial.command,testInput);
  edges.junction![inputKey(traverse)]!.contradicted=true;
  assert.equal(frontierPlan(states,edges,'loop',states.loop!.inputs,3),undefined);
  assert.equal(frontierPlan(states,edges,'loop',[],3),undefined);
});

test('native condition selection can certify a two-test policy within an available probe domain',()=>{
  const laws:ConditionLaw[]=[{mode:'all',mask:1,polarity:true},{mode:'all',mask:2,polarity:true},
    {mode:'all',mask:3,polarity:true}];
  assert.equal(plannedConditionProbe(laws,[3,0,1],2),undefined);
  const planned=plannedConditionProbe(laws,[1,2],2);
  assert.ok(planned);
  assert.ok(planned.inputs===1||planned.inputs===2);
});

test('a partial policy spends the remaining budget on a proven branch and abstains on the unresolved one',()=>{
  const result=planContingent<string,string>({
    rivals:[{id:'a',state:'start'},{id:'b',state:'start'}],
    observe:s=>s,key:s=>s,
    commands:state=>state==='start'?['inspect','guess']:state==='a'?['use']:state==='b'?['prepare']:[],
    advance:({id},action)=>action==='inspect'?id:
      action==='use'?'won':action==='prepare'?'incomplete':'lost',
    lost:s=>s==='lost',won:s=>s==='won',bestEffort:true,budget:{commands:2,states:100},
  });
  assert.equal(result.status,'partial_policy');
  assert.ok(result.policy);
  assert.equal(result.policy.action,'inspect');
  assert.equal(result.policy.branches.get('a')?.action,'use');
  assert.equal(result.policy.branches.get('b'),null);
});

for(const recovery of ['undo','reset']){
  test(recovery+' restores the same observation while preserving evidence from the deadlock',()=>{
    const solve=(commands:number)=>planContingent<string,string>({
      rivals:[{id:'a',state:'start'},{id:'b',state:'start'}],
      observe:s=>s,key:s=>s,
      commands:state=>state==='start'?['apply-a','apply-b']:state==='blocked'?[recovery]:[],
      advance:({id},action)=>action===recovery?'start':action==='apply-'+id?'won':'blocked',
      lost:()=>false,won:s=>s==='won',pruneCycles:true,budget:{commands,states:100},
    });
    assert.equal(solve(2).status,'no_policy');
    const result=solve(3);
    assert.equal(result.status,'solved');
    assert.ok(result.policy);
    assert.equal(result.policy.action,'apply-a');
    assert.equal(result.policy.branches.get('blocked')?.action,recovery);
    assert.equal(result.policy.branches.get('blocked')?.branches.get('start')?.action,'apply-b');
  });
}
