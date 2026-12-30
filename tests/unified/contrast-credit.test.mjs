import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {preparation,distinguish,polarity,distinguishingRules,infer,estimate,compatible} from '../../src/gsa/factors/contrast-credit.mjs';
import {review} from '../../scripts/unified/compose-preparations.mjs';
const table=[['context','action'],['context'],['action'],[]];
const signature=items=>distinguish(items);
const options=(rules,u)=>u.map(terms=>estimate(rules,terms));
test('two individually uninformative variables can have a reproducible joint effect',()=>{
  const tags=signature(table);
  assert.equal(polarity(tags.get('context')),0);
  assert.equal(polarity(tags.get('action')),0);
  assert.deepEqual([...distinguishingRules(tags,{pairs:false})],[]);
  assert.deepEqual([...distinguishingRules(tags)],[['action&context',1]]);
  const lesson={tags,outcome:1};
  assert.equal(infer([Array(9).fill(lesson)]).rules.length,0);
  assert.equal(infer([[lesson],[{...lesson,outcome:-1}]]).rules.length,0);
  const {rules}=infer([[lesson],[lesson]]);
  assert.equal(rules.length,1);
  const q=options(rules,table);
  assert(q[0]>q[1]&&q[0]>q[2]&&q[0]>q[3]);
  assert.deepEqual(q.toReversed(),options(rules,table.toReversed()));
});
test('swapping either context or action order cannot determine the credited pairing',()=>{
  const score=[.5,.2,.9,-.3],support=[1,0,0,0];
  const first=compatible(score,support);
  assert.equal(first.sign,1);
  assert.equal(first.scores.indexOf(Math.max(...first.scores)),0);
  for(const transform of [[2,3,0,1],[1,0,3,2],[3,2,1,0]]){
    const move=a=>transform.map(i=>a[i]);
    const next=compatible(move(score),move(support));
    assert.deepEqual(next.scores,move(first.scores));
  }
  assert.deepEqual(compatible(score,[1,2,3,4]).scores,score);
  assert.throws(()=>compatible([],support));
});
test('literal identity, including degrees of freedom encoded in an actor kind, stays local',()=>{
  const scene=(x,k)=>{
    const a=Array.from({length:8},()=>Array(13).fill(0));a[2][x]=k;a[2][8]=k+1;
    return scan(a);
  };
  const signals=k=>preparation(scene(6,k),{d:4},scene(7,k))({d:4});
  assert.deepEqual(signals(1),signals(7));
  assert(!signals(1).some(k=>/\d/.test(k)));
  const p=read(evidence+'U446b-transfer.json.gz');
  assert.equal(p.summary.modelProof,digest(p.models));
  for(const m of p.models){
    for(const h of m.trained.joint.rules){
      assert(h.support>=2&&Math.abs(h.net)<=h.support&&Math.abs(h.weight)<1);
      for(const v of h.alternatives)assert(v.tests.every(k=>!/[0-9]/.test(k)));
    }
  }
});
test('the entire receiving fold stays out of the training set, and all counters can be regenerated',()=>{
  const p=read(evidence+'U446b-transfer.json.gz');
  const groups=read(evidence+'U28-bank.json.gz').cohorts;
  for(const t of p.records){
    const held=groups[t.fold].test;
    assert(held.includes(t.code));
    assert(!p.models[t.index].inputs.some(x=>held.includes(x)));
  }
  assert.deepEqual(review(p),read(evidence+'U446c-cooperation.json'));
});
