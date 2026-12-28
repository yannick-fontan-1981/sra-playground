import test from 'node:test';
import assert from 'node:assert/strict';
import {ContinuationTests} from '../../src/gsa/factors/continuation-tests.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

const symbols=[1,2,3];
const proposals=symbols.map((d,i)=>({command:{d},utility:1-i/10}));
const input=values=>({rows:[values],w:values.length,h:1});
const a=input([0,1,2]),b=input([2,0,1]),c=input([1,1,1]),z=input([0,0,0]);
const positive={mark:true,effect:false},negative={mark:false,effect:false};
const trial=(f,from,n=4,offers=proposals)=>f.compare(from,symbols,offers,n);
function record(f,x,y,d=1,facts=positive,proof,credit=false){
  return f.observe(x,symbols,y,symbols,{d},facts,credit,'witness',proof);
}
function episode(){
  const f=new ContinuationTests();
  trial(f,b);
  record(f,b,c,2);
  trial(f,a);
  record(f,a,c);
  return f;
}
test('the comparison operates as an opt-in arm and its ablation is exactly the common reference',()=>{
  const base=configuration('factoredrivalgoals');
  assert.deepEqual(configuration('factoredcontinuations'),{...base,continuationTests:true});
  assert.deepEqual(configuration('factoredcontinuationswithoutcontinuationtrials'),base);
  assert(supportedPolicy('counted-factoredcontinuations'));
});

test('two identical coarse readings may be distinguished by an actual common operation',()=>{
  const f=episode();
  const t=trial(f,a);
  assert.equal(t.choice.command.d,2);
  assert.equal(t.proof.path.length,0);
  assert.equal(t.proof.reference,'witness');
  assert.deepEqual(t.proof.expected,[['effect',false],['mark',true]]);
  const r=record(f,a,z,2,negative,t.proof);
  assert.equal(r.changed,true);assert.equal(f.counts.tested,1);
  assert.equal(f.counts.different,1);
  assert(!trial(f,a));
  assert(!trial(new ContinuationTests(),a));
});

test('a prior preparation is reused, with a fresh public check before the final test',()=>{
  const f=episode();
  trial(f,c);record(f,c,a);
  assert(!trial(f,c,1));
  const start=trial(f,c,2);
  assert.equal(start.choice.command.d,1);
  assert.equal(start.proof.path.length,1);
  assert(record(f,c,a,1,positive,start.proof).restored);
  const next=trial(f,a,1);
  assert(next.proof.continued);
  assert.equal(next.choice.command.d,2);
  const final=record(f,a,c,2,positive,next.proof);
  assert(final.comparable&&!final.changed);
  assert.equal(f.counts.restored,1);
  assert.equal(f.counts.same,1);
  assert.equal(f.counts.selected,1);
});

test('no equivalence is inferred from an interrupted, contradictory or unreadable response',()=>{
  const f=episode();trial(f,c);record(f,c,a);
  const t=trial(f,c);
  assert(!record(f,c,z,1,positive,t.proof).restored);
  assert(!f.pending&&!trial(f,c));
  assert.equal(f.counts.conflicts,1);
  const g=episode(),u=trial(g,a);
  assert(!record(g,a,c,2,{},u.proof).comparable);assert.equal(g.counts.tested,0);
  const h=episode();trial(h,c);record(h,c,a);
  const q=trial(h,c);
  record(h,c,a,1,positive,q.proof);
  h.interrupt();
  assert(!h.pending);assert.equal(h.counts.cancelled,1);
  assert(!trial(episode(),a,3,[{...proposals[0],route:[1,2]},...proposals.slice(1)]));
});
