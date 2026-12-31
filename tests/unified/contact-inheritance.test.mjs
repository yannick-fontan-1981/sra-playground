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
