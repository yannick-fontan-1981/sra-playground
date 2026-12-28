import test from 'node:test';
import assert from 'node:assert/strict';
import {preferResponse} from '../../src/gsa/factors/action-evidence.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {supportFor} from '../../scripts/unified/teach-action-evidence.mjs';

test('change and its independent withdrawal receive identical anonymous evidence',async()=>{
  const policy='factoredactionlessons';
  const cut=policy+'withoutlearnedinputs';
  const packet=await trainingPacket('counted-'+policy,'HANO');
  const disabled=await trainingPacket('counted-'+cut,'HANO');
  assert.deepEqual(packet,disabled);
  const previous=await trainingPacket('counted-factoredresidualtests','HANO');
  const {change,...remainder}=packet[0];
  assert.deepEqual([remainder],previous);
  assert.deepEqual(change,supportFor('HANO').access);
  assert.deepEqual(agent(configuration(policy),packet).change,change);
  assert.equal(agent(configuration(cut),disabled).change,undefined);
  assert.throws(()=>agent(configuration(policy),[{...packet[0],change:{...change,choice:{}}}]));
});
test('a visible difference can arbitrate exploratory choices but cannot override a plan or pay arbitrary costs',()=>{
  const scene=scan(['0000000','0100020','0000000','0000000','0000000'].map(t=>[...t].map(Number)));
  const tree={belief:.5,yes:10,no:10,test:'samePlace',then:{belief:.1,yes:1,no:9},else:{belief:.9,yes:9,no:1}};
  const probe=(x,utility)=>({relation:'responseTo',command:{d:6,p:[x,1]},utility});
  const a=probe(1,1),b=probe(5,.95),prior={old:scene,command:a.command};
  const compare=plans=>preferResponse(tree,scene,prior,plans);
  const selection=compare([a,b]);
  assert.deepEqual(selection.command,b.command);
  assert(selection.responseLesson.changed);
  assert.deepEqual(selection.responseLesson.paths,[['samePlace'],['!samePlace']]);
  assert.equal(compare([a,probe(5,.2)]),undefined);
  assert.deepEqual(compare([a,probe(5,.4)]).command,a.command);
  assert.equal(compare([{...a,relation:'contact'},b]),undefined);
  assert.equal(compare([a,{...b,relation:'access'}]),undefined);
  assert.deepEqual(preferResponse(tree,scene,undefined,[a,b]).command,a.command);
});
