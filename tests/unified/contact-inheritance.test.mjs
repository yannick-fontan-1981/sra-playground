import test from 'node:test';
import assert from 'node:assert/strict';
import {ContactAdvisor,InheritedEvidence} from '../../src/gsa/factors/contact-advisor.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('Only the dedicated overlay asks for transmission to the following episode',()=>{
  function settings(k){
    const actor=new ContactAdvisor(configuration('factored'+k));
    return actor.channel.reader.options;
  }
  assert.equal(settings('contactweigh').inherit,undefined);
  assert.equal(settings('contactlessons').inherit,'mechanism');
  assert.equal(settings('contactmaps').inherit,'perception');
  assert.equal(settings('contactfixedscale').fixedScale,true);
  assert.equal(settings('contactlessonswithoutborrowcontacts').inherit,undefined);
});
test('An inherited proposal can match a third party and must survive the return',()=>{
  const x=new InheritedEvidence();
  const candidate={proof:{subject:3,recall:{subject:3,scale:[4,5],accepted:true}}};
  x.receive({stored:true},true);
  x.open(candidate);x.issued(false,false,true);
  x.receive({analogy:{check:'consistent displacement'}},false);
  x.open(undefined);
  x.receive({outcome:{confirmed:true}},true);
  assert.equal(x.totals.recognized,1);
  assert.equal(x.totals.changedScale,1);
  assert.equal(x.totals.effective,1);
  assert.equal(x.totals.selected,0);
  assert.equal(x.totals.repeatCredit,1);
  assert.equal(x.totals.forecastCredit,1);
  x.open(candidate);
  x.issued(true,true,true);
  x.receive({analogy:{check:'miss',revoked:true}},false);
  x.receive({outcome:{confirmed:true}},true);
  assert.equal(x.totals.contradicted,1);
  assert.equal(x.totals.revoked,1);
  assert.equal(x.totals.repeatCredit,1);
});
test('A skipped episode cannot pass a stale analogy to a later frame',()=>{
  const reader=new ContactAdvisor({borrowContacts:true});
  reader.channel.reader.nextLesson={};
  reader.channel.reader.boundary();
  const state={o:{levels_completed:1,available_action_refs:['ACTION6']},rows:[[1]],left:12};
  reader.before(state);
  reader.commit({action:{action_ref:'ACTION6',data:{x:0,y:0}}});
  reader.receive({o:{...state.o,levels_completed:2},rows:[]});
  assert.equal(reader.channel.reader.lesson,undefined);
  assert.equal(reader.stats.considered,0);
});

test('Earlier success only supports an uninterrupted, currently verified plan',()=>{
  const settings={actContact:true,recordContact:true,borrowContacts:true,
    weighSequence:true,corroborateContact:true};
  const state={o:{levels_completed:0,available_action_refs:[1,2,3,4].map(k=>'ACTION'+k)},left:12,rows:[[0]]};
  const recall={accepted:true,subject:2,scale:[4,4]};
  let proposed,realized;
  const reader=new ContactAdvisor(settings,undefined,()=>({
    consider:()=>proposed,commit(){},receive:()=>({outcome:{realized}}),boundary(){}
  }));
  function transition(proof,success=true,plan={}){
    realized=success;
    proposed={command:{d:1},proof};
    reader.before(state);
    reader.arbitrate({command:{d:2},relation:'contact',sequence:{gain:0},...plan},c=>c,{b:state});
    const record={action:{action_ref:'ACTION1'},modeling:{question:{}}};
    reader.commit(record);reader.receive(state);
    return record.modeling.question.contactReview;
  }
  const claim={subject:2,target:[1,3],steps:5,continued:false};
  const follow=n=>({...claim,steps:n,continued:true});
  assert.equal(transition(claim).admitted,false);
  assert.equal(transition(follow(4)).admitted,false);
  assert.equal(transition({...claim,recall}).admitted,false);
  assert.equal(transition(follow(4)).admitted,true);
  assert.equal(transition(follow(3),true,{sequence:{verified:true}}).admitted,false);
  assert.equal(transition(follow(2),false).admitted,true);
  assert.equal(transition(follow(1)).admitted,false);
  transition({...claim,recall});
  assert.equal(transition({...follow(4),target:[2,3]}).admitted,false);
  transition({...claim,recall});
  assert.equal(transition(follow(4),true,{trialInference:{}}).admitted,false);
});
