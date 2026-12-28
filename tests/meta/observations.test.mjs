import test from 'node:test';
import assert from 'node:assert/strict';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {ObservationMemory} from '../../src/gsa/observation-episode.mjs';
import {sense,search,benefit,predicts} from '../../src/gsa/observation-space.mjs';
import M50 from '../../docs/meta/M50.json' with {type:'json'};
import M51 from '../../docs/meta/M51-checkpoint.json' with {type:'json'};

const data=M51.observations,events=data.events;
const at=n=>new ObservationLab({...data,events:events.slice(0,n)});
test('no search before a contradiction and no confusion of near misses with exact collisions',()=>{
  assert.equal(at(5).audit().tested,0);
  assert.equal(at(6).audit().pairs.length,5);
  const lab=at(13);
  assert.deepEqual(lab.state(),M50.state);
  assert.equal(lab.audit().pairs.length,11);
  assert.equal(lab.state().phase,'shadow');
  const changed=structuredClone(events.slice(0,6));
  changed[5].facts.complete=false;
  assert.equal(search(changed).tested,0);
});
test('autonomous order challenges ties, revises twice and confirms only one of two predicates',()=>{
  const lab=at(13);
  const menu=events.slice(13).map(({source,view})=>({source,view})).reverse();
  const choice=lab.choose(menu);
  assert.equal(choice.split,10);
  for(const e of events.slice(13,15))assert.equal(lab.record(e).changed,true);
  const {after,expected,gain}=lab.record(events[15]);
  assert.ok(expected&&gain);
  assert.equal(after.phase,'adopted');
  assert.equal(after.confirmed.length,1);
  assert.equal(after.rule.length,2);
  assert.ok(predicts(after.confirmed,events[15].view));
  assert.equal(predicts(after.confirmed,events[10].view),false);
  assert.deepEqual(new ObservationMemory(M51).checkpoint(),M51);
});
test('old votes, mixed starts and incomplete returns cannot promote a lens',()=>{
  const lab=at(15);
  assert.equal(lab.record(events[5]).stored,false);
  for(const alter of [e=>e.view.pop(),e=>e.facts.score=true,e=>e.alternative.shift(),
    e=>e.alternative[0].source='other',e=>e.usual[1].command=e.usual[0].command]){
    const copy=structuredClone(events[15]);
    alter(copy);
    assert.throws(()=>lab.record(copy));
  }
  assert.equal(lab.state().phase,'shadow');
});
test('colour renaming preserves every proposed observation',()=>{
  const rows=Array.from({length:21},(_,i)=>Array.from({length:21},(_,j)=>(i*i+j)%7));
  const rename=rows=>rows.map(row=>row.map(k=>9-k));
  const h={dest:[10,10],centre:[7,10],d:3,command:'ACTION4',carried:[2,1,2,2,2]};
  const side='ACTION1';
  assert.deepEqual(sense({h,side,rows,before:rows}),sense({side,rows:rename(rows),before:rename(rows),
    h:{...h,carried:h.carried.map(k=>9-k)}}));
});
test('a public failure withdraws the learned procedure and persists across restart',()=>{
  const event=events[15];
  assert.ok(benefit(event));
  const failed={...data,failure:{source:event.source,facts:event.facts,view:event.view,refs:['next']}};
  assert.equal(new ObservationLab(failed).state().phase,'withdrawn');
  const tampered=structuredClone(failed);
  tampered.failure.view=events[0].view;
  assert.throws(()=>new ObservationLab(tampered));
});
