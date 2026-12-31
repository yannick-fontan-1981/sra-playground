import test from 'node:test';
import assert from 'node:assert/strict';
import {ContactAdvisor,transferGuard} from '../../src/gsa/factors/contact-advisor.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const b={left:10,rows:[[1,2,3]],o:{available_action_refs:[1,2,3,4,6].map(d=>'ACTION'+d),
  levels_completed:0,state:'NOT_FINISHED',frame_hash:'current'},canReset:true,canUndo:true};
const raw=c=>c;
const action=(d,data={})=>({action:{action_ref:'ACTION'+d,data}});
const context={b,initial:{hash:'first'},previous:{hash:'prev'}};
const proposal={command:{d:2},proof:{subject:1,steps:2}};
const base={command:{d:4},relation:'response'};
function fixture(options,choice=proposal){
  const log=[];
  const advisor=new ContactAdvisor(options,undefined,settings=>({
    consider(input){log.push(input);return choice},
    commit(value){log.push(value)},
    receive(value){log.push(value);return {outcome:{confirmed:true}}},
    boundary(kind){log.push(kind)}
  }));
  return {advisor,log,t:advisor.stats};
}

test('Readers never see the decision or the plan before they offer a proposal',()=>{
  const {advisor,log,t}=fixture({});
  advisor.before(b);
  assert.deepEqual(log,[{frame:b.rows,menu:[1,2,3,4,6],remaining:10}]);
  assert.notEqual(log[0].frame[0],b.rows[0]);
  assert.equal(advisor.arbitrate(base,raw,context),undefined);
  advisor.commit(action(6,{x:1,y:0}));
  advisor.receive(b);
  assert.deepEqual(log[1],{command:{d:6,p:[1,0]}});
  assert.equal(t.withheld,1);
  assert.equal(t.selected,0);
  assert.equal(t.thirdParty,1);
  assert.equal(log[2].credit,false);
});
test('An active use respects another commitment and permits refusals',()=>{
  for(const key of ['trialInference','study','continued','movement','course','sequence','access','calculation','experiment'])
    assert.equal(transferGuard({...base,[key]:true},true),false);
  const {advisor,t}=fixture({actContact:true});
  advisor.before(b);
  assert.equal(advisor.arbitrate(base,raw,{...context,busy:true}),undefined);
  advisor.commit(action(4));advisor.receive(b);
  assert.equal(t.protected,1);
  advisor.before(b);
  assert.equal(advisor.arbitrate(base,raw,context).d,2);
  advisor.commit(action(1));advisor.receive(b);
  assert.equal(t.offered,1);
  assert.equal(t.selected,0);
  assert.equal(t.thirdParty,2);
});
test('Attribution requires the actual command, a public return and an advance prediction',()=>{
  const {advisor,log,t}=fixture({actContact:true});
  advisor.before(b);
  assert.equal(advisor.arbitrate(base,raw,context).d,2);
  advisor.commit(action(2));
  assert.equal(t.complete,0);
  advisor.receive({...b,o:{...b.o,levels_completed:1}});
  assert.deepEqual(log.slice(1),[{command:{d:2}},{credit:true},undefined]);
  assert.equal(t.complete,1);
  assert.equal(t.substituted,1);
  advisor.before(b);
  assert.equal(advisor.arbitrate(base,c=>({...c,d:2}),context),undefined);
  advisor.commit(action(2));advisor.receive(b);
  assert.equal(t.same,1);
  assert.equal(t.selected,1);
});
test('Host operations need a reachable earlier position and cost a channel step',()=>{
  const {advisor,log,t}=fixture({actContact:true},{host:'undo',proof:{steps:3}});
  advisor.before(b);
  assert.equal(advisor.arbitrate(base,raw,{...context,previous:undefined}),undefined);
  advisor.commit(action(3));advisor.receive(b);
  advisor.before(b);
  assert.equal(advisor.arbitrate(base,raw,context).host,'undo');
  advisor.commit({host:'undo'});advisor.receive(b);
  assert.deepEqual(log.at(-1),{host:'undo'});
  assert.equal(t.restored,1);
  assert.equal(t.issued,0);
  assert.equal(t.selected,1);
  assert.equal(t.credits,0);
});
test('The observer, arrangement authority and inquiry authority are separate',()=>{
  const modes=['stagedroles','contactobserver','contactauthority','contactsearch','contactexclusive'];
  const controls=modes.map(name=>configuration('factored'+name));
  assert.deepEqual(controls.map(t=>[t.readContact,t.actContact,t.tryContact,t.soleGround].map(Number).join('')),
    ['0000','1000','1100','1110','1111']);
  for(const [i,options]of controls.entries()){
    const {advisor}=fixture(options,{command:{d:1},proof:{site:[0,1]}});
    advisor.before(b);
    assert.equal(advisor.arbitrate(undefined,raw,context)?.d,i>=3?1:undefined);
    advisor.commit(undefined);
    assert.equal(advisor.channel.current,undefined);
  }
});
