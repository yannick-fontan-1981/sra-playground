import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {PreferenceRecall,recallMetrics,chooseEcho} from '../../src/gsa/factors/preference-recall.mjs';

const proposal=c=>({command:c,utility:.6,relation:'responseTo'});
function set(swapped=false){
  const rows=Array.from({length:19},()=>Array(21).fill(0));
  const marks=swapped?[9,8,8,8]:[5,5,5,1];
  const sites=[3,7,11,15];
  for(const [i,c]of marks.entries()){
    const x=sites[i];
    for(let y=6;y<8;y++)rows[y].fill(c,x,x+2);
  }
  const candidates=sites.map(x=>proposal({d:6,p:[x,6]}));
  return {s:scan(rows),candidates,preferred:candidates[swapped?0:3]};
}
const keep=c=>c;
const untried=()=>false;
function train(){
  const t=new PreferenceRecall();
  const {s,candidates,preferred}=set(false);
  t.prepare(s,[6]);
  assert.equal(t.propose(candidates[1],candidates,untried,keep),undefined);
  t.observe(preferred.command,undefined,true,false);
  t.boundary();
  assert.equal(t.counts.credits,1);
  return t;
}
test('A successful role can redirect an unrelated proposal from another organ',()=>{
  const t=train(),{s,candidates,preferred}=set(true);
  t.prepare(s,[6]);
  const r=t.propose(candidates[3],candidates,untried,keep);
  assert.equal(r.choice,preferred);
  assert(r.proof.witnesses.length>0);
  t.observe(preferred.command,undefined,true,false);
  assert.equal(t.counts.sustained,1);assert.equal(t.counts.won,1);
});
test('Only actual execution can earn credit, and an interruption clears the unfinished path',()=>{
  const t=train(),{s,candidates}=set(true);
  t.prepare(s,[6]);const plan=candidates[3];
  assert(t.propose(plan,candidates,untried,keep));
  t.observe(plan.command,s,false,false);
  assert.equal(t.counts.interrupted,1);assert.equal(t.counts.sustained,0);
  assert.equal(t.memory.path.length,1);t.boundary();
  assert.equal(t.memory.path.length,0);assert.equal(t.memory.completed,1);
});
test('Preserve a committed plan, an unavailable option and a tried address',()=>{
  const t=train(),{s,candidates,preferred}=set(true);
  t.prepare(s,[6]);
  const p=candidates[1];
  assert.equal(t.propose({...p,route:[1]},candidates,untried,keep),undefined);
  assert.equal(t.propose(p,candidates,c=>c===preferred.command,keep),undefined);
  t.prepare(s,[1,2,3,4]);
  assert.equal(t.propose(p,candidates,untried,keep),undefined);
});
test('Recall is secondary to a strict prior and cannot break a tie arbitrarily',()=>{
  const signal=scores=>({scores,leaders:[],considered:1,distinct:1});
  const q={general:signal([0,1]),specific:signal([0,1]),final:signal([0,0]),composed:[0,2]};
  const items=[{price:0},{price:0}],counts=recallMetrics();
  assert.equal(chooseEcho(items,[.9,.7],q,counts),undefined);
  assert.equal(chooseEcho(items,[.2,.7],q,counts),undefined);
  assert.equal(chooseEcho(items,[.9,.9],q,counts).i,1);
  assert.equal(chooseEcho(items,[.9,.9],{...q,final:signal([1,0])},counts),undefined);
  assert.equal(chooseEcho(items,[.9,.9],{...q,composed:[1,1]},counts),undefined);
});
test('Both versions can be withdrawn independently',()=>{
  assert.deepEqual(configuration('factoredpreferencerecallwithoutpreferencerecall'),configuration('factoredchoiceprior'));
  assert.deepEqual(configuration('factoredcenteredrecallwithoutcenteredrecall'),configuration('factoredpreferencerecall'));
});
