import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Revision,initiative} from '../../src/gsa/factors/revision.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {questions} from '../../src/gsa/factors/substrate.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

const roles={source:.88,destination:.82,shift:.75,point:.1};
const packet=Object.fromEntries(questions.map(k=>[k,{belief:.7,yes:3,no:4}]));
test('a probe is sensitive to the weakest role, even when addressing was frequent',()=>{
  for(const k of ['shift','destination','source']){
    assert.equal(initiative({...roles,point:1,[k]:.46}),0);
    assert.equal(initiative({...roles,[k]:undefined}),0);
  }
  assert.equal(initiative(roles),.25);
  assert.equal(initiative(roles,{plainVote:true}),0);
  assert(initiative({...roles,shift:.1},{noChangeRole:true})>0);
});
test('the same untested appearance only gets one chance, across different locations',()=>{
  const rows=Array.from({length:30},()=>Array(30).fill(0));
  for(let y=4;y<25;y+=6)for(let x=4;x<25;x+=6)
    for(let i=0;i<4;i++)rows[y+Math.floor(i/2)][x+i%2]=2;
  const s=scan(rows),rev=new Revision(packet,{initiative:true});
  const offer=p=>{
    const t={command:{d:6,p},utility:.4,field:{cell:{belief:roles}}};
    rev.offer(s,[t]);return t;
  };
  const probe=offer([4,4]);assert.equal(probe.utility,.65);
  rev.observe({plan:probe,s,c:probe.command},s);
  assert.equal(offer([10,10]).utility,.4);
  rev.restore();assert.equal(offer([16,10]).utility,.4);
  rev.boundary();assert.equal(offer([16,10]).utility,.65);
});
test('the four intervention arms share the same anonymous lessons',async()=>{
  const c=read(evidence+'U28-bank.json.gz').cohorts[0].test[0];
  const prior=await trainingPacket('factoredrewrite',c);
  for(const a of [false,true])for(const b of [false,true]){
    const policy='factoredinitiative'+(a&&b?'':'without'+(b?'':'vote')+(a?'':'initiative'));
    const o=configuration(policy);
    assert.equal(o.initiative,a);
    assert.equal(!o.observing,b);
    assert.deepEqual(await trainingPacket(policy,c),prior);
  }
});
import {crossings} from '../../scripts/unified/factored-results.mjs';
test('two levels of downstream benefit need not be two independent joint wins',()=>{
  const make=(won,after='same')=>({levels:3,won,opening:'x',
    steps:Array.from({length:Math.min(3,won+1)},(_,i)=>({level:i+1,after}))});
  const all=crossings([make(1),make(1),make(1),make(3)]);
  assert.deepEqual(all.map(t=>t.common),[true,false]);
  assert.equal(all[0].status,'joint');
  assert.equal(crossings([make(1,'changed'),make(1),make(1),make(2)])[0].common,false);
  const conflict=crossings([make(1),make(2),make(2),make(1)]);
  assert.equal(conflict[0].status,'interference');assert.equal(conflict[0].interaction,-2);
});
