import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PeerPreferences} from '../../src/gsa/factors/peer-preferences.mjs';
import {ConnectPlans} from '../../src/gsa/factors/connect-plans.mjs';
import {catalogue} from '../../src/gsa/factors/recipient-effect.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {linear,factors} from '../../src/gsa/factors/recipient-model.mjs';
function form(x){
  const rows=Array.from({length:9},()=>Array(9).fill(0));rows[3][x]=2;
  return scan(rows);
}
const start=form(1),end=form(5),menu=[1,2,3,4,5,6];
const a={d:4},b={d:6,p:[5,3]},c={d:6,p:[1,3]},prior={s:start,a,menu};
const options=catalogue(start,a,end,menu,menu);
const row=q=>factors(options.find(t=>sameCommand(t.command,q)).record,'observed');
const lead=r=>linear(r.weights(),row(b))-linear(r.weights(),row(c));
test('one process can learn from another before and after an independent public credit',()=>{
  const frozen=new PeerPreferences(),live=new PeerPreferences({continuous:true});
  for(const m of [frozen,live]){
    assert.equal(lead(m),0);
    m.feedback(prior,end,b,menu,false,false);
    assert.equal(m.stats.revisions,1);
  }
  assert.equal(lead(frozen),0);assert(lead(live)>0);
  frozen.feedback(undefined,end,a,menu,false,true);
  assert.equal(lead(frozen),lead(live));assert.equal(frozen.stats.learned,1);
  live.feedback(prior,end,b,menu,false,true);
  assert(lead(live)>lead(frozen));
  assert.equal(live.committed,2);
});
test('do not train on self-issued commands, missing targets, repeats or a discontinuity',()=>{
  const m=new PeerPreferences({continuous:true});
  m.feedback(prior,end,b,menu,true,false);
  m.feedback(prior,end,a,menu,false,false);
  m.feedback(prior,end,{d:6,p:[0,0]},menu,false,false);
  m.feedback(undefined,end,b,menu,false,true);
  assert.equal(m.stats.opportunities,3);assert.equal(m.stats.self,1);assert.equal(m.stats.outside,1);
  assert.equal(m.stats.repeated,1);assert.equal(m.stats.revisions,0);
  assert.equal(m.stats.learned,0);assert.equal(lead(m),0);
});
test('credit preserves the weights across boundaries and restoration invalidates the pair',()=>{
  const m=new ConnectPlans({models:[],learn:true,apply:true});
  m.observe(start,a,end,false,true,menu);
  m.observe(end,b,start,true,true,menu);
  m.clear();assert(lead(m.peer)>0);assert.equal(m.peer.memory.episodes,1);
  assert(!m.prior);
  m.observe(start,a,end,false,true,menu);
  const items=[b,c].map(command=>({command,utility:0}));
  const picked=m.decide(end,items[1],items,x=>x,()=>false);
  assert.equal(picked.choice,items[0]);assert.equal(picked.proof.pastUpdates,1);
  assert.equal(m.peer.stats.onlyLocal,1);
  m.observe(end,b,start,false,true,menu);assert.equal(m.peer.stats.self,1);
  assert.equal(m.peer.stats.revisions,1);
  m.clear(true);
  const count=m.peer.stats.opportunities;
  m.observe(start,a,end,false,true,menu);assert.equal(m.peer.stats.opportunities,count);
  assert.equal(m.stats.reset,1);assert(lead(m.peer)>0);
});
