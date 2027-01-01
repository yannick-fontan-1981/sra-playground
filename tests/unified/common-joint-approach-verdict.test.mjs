import assert from 'node:assert/strict';
import test from 'node:test';
import {results,asset} from '../../scripts/unified/joint-approach-verdict.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

test('joint preparations keep the acquired service live through the three arrivals',()=>{
  const b=read(asset),r=results(b);
  assert.equal(digest(r),digest(b.report));
  assert.deepEqual(b.linkage['gsa/factors/permutation.mjs'].parts,[[36,66]]);
  assert.deepEqual(b.linkage['gsa/knowledge/atlas/projects.mjs'].parts,[[11,18]]);
  assert(!Object.keys(b.linkage).some(t=>/\/(substances|learner|coexistence|coupled-operations)\.mjs$/.test(t)));
  const select=(arm,code='SS02')=>b.items.find(t=>t.arm===arm&&t.result.code===code).result;
  const model=select('model'),episodes=r.trials.model.SS02;
  assert.deepEqual(episodes.map(q=>q.at),[303,371,411]);
  assert.deepEqual(episodes.map(q=>q.length),[68,40,92]);
  assert(model.finished&&model.won===8&&model.steps.length===502);
  assert.deepEqual(model.hash,'ffe9ac7fdf2562bef4796adf29b96ea8ba4d07a81b2ccd1158f0b53e67b45ec0');
  for(const t of episodes){
    assert(t.used&&t.intact&&t.held&&t.covered);
    assert.equal(t.seals,t.resume-1);
  }
  const [first,dry,last]=episodes;
  assert.equal(first.construction.trials[0].rounds.length,2);
  assert(dry.construction.placementOnly);
  const [deficit,admitted]=last.construction.trials;
  assert.equal(deficit.missing,1);
  assert.equal(deficit.refused,'shortfall');
  assert.equal(admitted.approach.length,6);
  for(const [arm,n]of Object.entries({prior:5,pass:5,free:5,both:5,dry:6,straight:6,initial:7,borrow:7})){
    const t=select(arm);
    assert.equal(t.won,n);
    assert.deepEqual(t.steps,model.steps.slice(0,t.steps.length));
  }
  for(const {arm,result:t}of b.items)if(['permuted','direct'].includes(arm))
    assert.equal(t.hash,select('model',t.code).hash);
});
