import assert from 'node:assert/strict';
import test from 'node:test';
import {separateEffects,enableContrast} from '../../src/gsa/factors/separating-experiments.mjs';
import {opening,bind,propose,check} from '../../scripts/unified/widening-informative.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

const question=enabled=>({initial:[0,0],inputs:[0,1],observe:s=>s,
  transition:(s,a,i)=>!a?0:s===2&&i&&enabled?3:(s+1)%3});
test('an intervention can make a coarse outcome informative, without a target',()=>{
  const base=separateEffects(question(false));
  assert.equal(base.status,'exhausted');
  assert.equal(base.visited,3);
  const q=enableContrast([{cost:0},{cost:2},{cost:1},{cost:1}],t=>question(t.cost>0));
  assert.equal(q.cut,false);assert.equal(q.ranked.length,2);assert.equal(q.cost,4);
  assert.deepEqual(q.ranked[0].probe.word,[1,1,1]);
  assert.deepEqual(q.ranked[0].probe.effects,[0,3]);
  assert.equal(enableContrast([{cost:0}],()=>question(true),{limit:1}).cut,true);
  assert.equal(separateEffects({...question(true),horizon:1}).status,'horizon');
  assert.equal(separateEffects({...question(true),allowed:s=>s<3}).excluded,1);
  assert.throws(()=>separateEffects({...question(true),initial:[0,1]}));
});

test('a hidden difference does not count until it changes an observation',()=>{
  const result=separateEffects({initial:[0,1],inputs:['tick'],observe:x=>x>=4,
    transition:x=>x+1});
  assert.deepEqual(result.word,['tick','tick','tick']);
  assert.deepEqual(result.effects,[false,true]);
});

test('only initial public probes are used. All four contrasts are reproduced after verified rollback',()=>{
  const {block}=opening();
  const data=bind(block);
  const declared=read(evidence+'U253e-probes.json.gz');
  const {experiment,findings,proof}=read(evidence+'U253f-probes.json.gz');
  assert.deepEqual(propose(data),declared);
  assert.equal(digest([experiment,findings]),proof);
  assert.deepEqual(check(data,declared,experiment,block.signature),findings);
  assert.deepEqual(findings.comparison.map(t=>t.observed),[23,null,11,7]);
  assert(findings.comparison.every(t=>t.predicted===t.observed&&t.rival===null));
  assert(findings.trials.every(t=>t.prepared&&t.retained&&t.selected.first===null));
  assert.equal(findings.trials.reduce((n,t)=>n+t.selected.correct,0),128);
  assert.equal(experiment.costs.undo,168);
  assert.equal(experiment.costs.undo,experiment.costs.attempted);
  assert.equal(experiment.costs.rebuild,0);
  assert(declared.plan.questions.every(t=>!t.cut));
  assert.equal(declared.plan.questions[0].visited[0].status,'exhausted');
});
