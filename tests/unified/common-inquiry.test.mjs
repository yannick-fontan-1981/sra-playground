import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cases,world,draw} from '../../scripts/unified/order-world.mjs';
import {watched,arms} from '../../scripts/unified/inquiry-study.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/inquiry.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const specs=draw('demo');
function run(i,arm,changes={},book=new Map(),make=createInquiry){
  const m=specs[i];
  const expected={cue:'initial',bar:0,sign:1,control:'jump',spare:1,...changes};
  const rule=cases(m).find(x=>Object.entries(expected).every(([k,v])=>x[k]===v));
  return watched(()=>{
    const game=world(m,rule);
    return {show:game.show,send:game.act};
  },()=>make(arms[arm]),book,true);
}
test('a question is born from incompatible public readings and its answer can revise the project',()=>{
  const table=new Map(),episodes=[];
  for(const sign of [1,-1])for(const control of ['call','jump']){
    const row=run(0,'model',{sign,control},table);
    const [e,after]=row.events;
    assert.equal(e.details[0].need,'orientation-before-irreversible-placement');
    assert.equal(e.command.d,5);
    assert.equal(e.updates[0].sign,sign);
    assert.equal(e.proof.project.evidence.paths.length,2);
    const node=e.proof.project.evidence.tree.after.find(t=>t.reading===JSON.stringify([sign]));
    assert.deepEqual(node.then.command,after.command);
    assert.equal(row.credit,true);
    assert.equal(row.commands,8);
    episodes.push(e);
  }
  assert.equal(new Set(episodes.map(x=>x.current)).size,1);
  assert.equal(new Set(episodes.map(x=>x.input)).size,1);
});
test('the joint witness, the cost and the missing signal all matter',()=>{
  const decisive=run(0,'model'),first=decisive.events[0];
  const quiet=run(0,'model',{cue:'silent'});
  assert.deepEqual(quiet.events[0].input,first.input);
  assert.deepEqual(quiet.events[0].command,first.command);
  assert.equal(quiet.events[0].updates[0].revision,'no-end-measured');
  assert.equal(quiet.events.filter(t=>t.tests.includes('distinguish-end')).length,1);
  assert.equal(run(0,'model',{spare:0}).events[0].command.d,6);
  assert.equal(run(0,'blind').events[0].command.d,6);
  assert.equal(run(0,'tail').events[0].command.d,6);
  assert.equal(run(0,'cautious',{spare:0}).commands,0);
  const joint=run(1,'model');
  assert(joint.credit);
  assert.equal(joint.events[0].details[0].need,'joint-arrangement');
  assert.equal(joint.events[0].command.d,6);
  const removed=run(0,'unlinked');
  assert.equal(removed.events[0].command.d,6);
  assert.equal(removed.credit,false);
  assert.deepEqual(removed.events[0].before,first.before);
  assert.equal(removed.events[0].width,first.width);
  assert.deepEqual(removed.events[0].proof.candidates,first.proof.candidates);
  assert.equal(run(0,'model').history,decisive.history);
});
test('same obligations after removal of the old code, direct computation and inverse enumeration',async()=>{
  const {createCommon,receipt}=await detached('inquiry');
  assert.equal(Object.keys(receipt).some(k=>k.includes('legacy-schedules')),false);
  const r=run(0,'model',{},new Map(),createCommon);
  for(const arm of ['model','direct','permuted']){
    const s=run(0,arm);
    assert.equal(r.history,s.history);
    assert.deepEqual(r.events.map(t=>t.current),s.events.map(t=>t.current));
  }
  assert.throws(()=>createInquiry({variation:{nominate:1}}));
  assert.throws(()=>createInquiry({variation:{question:'now'}}));
});
