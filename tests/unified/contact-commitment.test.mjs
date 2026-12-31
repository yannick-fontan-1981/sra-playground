import test from 'node:test';
import assert from 'node:assert/strict';
import {ContactAdvisor,sequenceSupport,sameTrajectory,compareCommitment} from '../../src/gsa/factors/contact-advisor.mjs';

const proposal={command:{d:1},proof:{steps:3,subject:1,target:[5,6],continued:true}};
const past={...proposal.proof,steps:4};
const baseline={relation:'response',command:{d:2},sequence:{accepted:false,verified:false,gain:0}};
const judge=(plan,options={},prior=past,busy=false)=>compareCommitment(plan,proposal,options,prior,busy,false);
test('Diagnostic scoring alone does not establish a predecessor obligation',()=>{
  assert.equal(sequenceSupport(baseline),false);
  assert.equal(judge(baseline).accepted,false);
  assert.equal(judge(baseline,{weighSequence:true}).accepted,true);
  for(const item of [{accepted:true},{verified:true},{gain:0.1}]){
    const plan={...baseline,sequence:item};
    assert(sequenceSupport(plan));
    assert.equal(judge(plan,{weighSequence:true,pursueContact:true}).accepted,false);
  }
});
test('Only the matching reduced suffix can justify continuation',()=>{
  assert(sameTrajectory(proposal.proof,past));
  for(const change of [{subject:2},{target:[6]},{target:[5,7]},{steps:5},{relay:true}]){
    assert.equal(sameTrajectory(proposal.proof,{...past,...change}),false);
  }
  const option={pursueContact:true};
  assert.equal(judge(baseline,option).cause,'verified transition');
  for(const key of ['movement','experiment','transactionProof','classification','calculation','course','continued']){
    assert.equal(judge({...baseline,[key]:true},option).accepted,false);
  }
  assert.equal(judge(baseline,option,past,true).accepted,false);
});
test('A public effect can authorize a suffix even when someone else issued the prior command',()=>{
  let prior,realized=true;
  const advisor=new ContactAdvisor({actContact:true,recordContact:true,pursueContact:true},undefined,()=>({
    consider:()=>({command:{d:1},proof:prior}),commit(){},
    receive:()=>({outcome:{realized}}),boundary(){}
  }));
  const b={o:{levels_completed:0,available_action_refs:[1,2,3,4].map(k=>'ACTION'+k)},left:9,rows:[[0]]};
  function call(p){
    prior=p;
    advisor.before(b);
    const response=advisor.arbitrate(baseline,c=>c,{b});
    const decision={action:{action_ref:'ACTION1'},modeling:{question:{}}};
    advisor.commit(decision);advisor.receive(b);
    return {response,review:decision.modeling.question.contactReview};
  }
  const first=call(past);
  assert.equal(first.response,undefined);
  assert.equal(first.review.admitted,false);
  assert.equal(advisor.stats.thirdParty,1);
  realized=false;
  const second=call(proposal.proof);
  assert(second.response);
  assert.equal(second.review.comparison.cause,'verified transition');
  assert.equal(advisor.stats.selected,1);
  const third=call({...proposal.proof,steps:2});
  assert.equal(third.response,undefined);
  assert.equal(third.review.comparison.continued,false);
});

test('A projected destination is a different proposition from an achievable route',()=>{
  const option={corroborateContact:true,compareStakes:true};
  const history={...past,earlier:true};
  const plan={...baseline,relation:'correspondence',agreement:{},route:[2,1],
    tested:{models:3,agreement:3,legal:3}};
  const all=judge(plan,option,history);
  assert.equal(all.accepted,true);
  assert.deepEqual(all.destination,{basis:'observed convergence',length:2,tentative:true,split:false});
  assert.equal(judge(plan,option,past).accepted,false);
  assert.equal(judge(plan,option,{...history,steps:7}).accepted,false);
  assert.equal(judge(plan,{...option,compareStakes:false},history).accepted,false);
  const split={...option,requireSplit:true};
  assert.equal(judge(plan,split,history).accepted,false);
  assert.equal(judge({...plan,tested:{models:3,agreement:2}},split,history).accepted,true);
  assert.equal(judge({...plan,tested:{models:3,agreement:0}},split,history).accepted,false);
  assert.equal(judge({...plan,tested:{}},split,history).accepted,false);
  for(const reason of [{instrumental:true},{field:{receipt:{target:1},corroborated:true}},
    {allocation:{}},{agreement:null},{sequence:{gain:1}},{trialInference:{}},{movement:{}},{transaction:{}}])
    assert.equal(judge({...plan,...reason},option,history).accepted,false);
  for(const relation of ['coincidence','contact']){
    assert.equal(judge({...plan,agreement:null,relation},option,history).accepted,true);
    assert.equal(judge({...plan,agreement:null,relation,field:{receipt:{target:1},corroborated:true}},
      option,history).accepted,false);
  }
});
