import test from 'node:test';
import assert from 'node:assert/strict';
import {accessCatalog,accessForms,accessPlan} from '../../src/gsa/knowledge/access.mjs';
import {development,instance} from '../../scripts/unified/demand-scenes.mjs';
import {lanes,trial,compare} from '../../scripts/knowledge/access.mjs';
import {inspect} from '../../scripts/knowledge/returns.mjs';

test('vacating and holding are conditional roles; no switch for a useful or irrelevant occupant',()=>{
  for(const k of development){
    const r=compare(instance(k));
    assert(r.indexed.solved&&r.legacy.solved&&r.breadth.solved);
    assert.equal(r.indexed.steps.some(t=>t.select!=null),['release','make'].includes(k));
    assert.equal(r.noVacancy.solved,k!=='release');
    assert.equal(r.noHolder.solved,k!=='make');
  }
});

test('nested positive and negative gates, matched search and increased budgets',()=>{
  for(const seed of [1,7,31,67,103]){
    const scene=lanes('+-+-+-',{seed}),r=compare(scene);
    assert.equal(r.legacy.status,'open');
    assert.equal(r.breadth.status,'budget');
    assert.equal(r.indexed.expanded,14);
    assert.equal(r.indexed.steps.length,14);
    assert.equal(r.shallow.status,'budget');
    assert(!r.noVacancy.solved&&!r.noHolder.solved);
    assert(trial(scene,'breadth',128).solved);
    assert(!trial(scene,'indexed',13).solved);
  }
  assert.equal(trial(lanes('+-+-+-'),'breadth',128).expanded,107);
});

test('scoped graph, cuts and cycle, no permanent instances',()=>{
  const catalog=accessCatalog();
  for(const extra of [0,10,100,1000]){
    const scene=lanes('+-',{extra}),result=trial(scene,'indexed');
    assert(result.solved);
    assert.equal(result.expanded,6);
    assert.equal(catalog.size,5);
  }
  assert.throws(()=>accessCatalog([...accessForms,accessForms[0]]));
  assert.throws(()=>accessCatalog([{...accessForms[0],operator:'unlisted'}]));
  const {domain,state,remaining}=lanes('++',{cycle:true});
  assert.equal(accessPlan(domain,state,{remaining}).status,'open');
  assert.equal(accessPlan(domain,state,{remaining,relations:1}).status,'budget');
});

test('public return forecasts precede observations, controls joined only after replay',()=>{
  const runs=inspect();
  assert.equal(runs.reduce((n,r)=>n+r.count,0),407);
  for(const r of runs){
    assert.equal(r.first,158);
    assert.deepEqual(r.rows.map(t=>t.id),r.verified);
    assert(r.rows.every(t=>t.expected));
    assert.equal(r.rows.filter(t=>!t.free&&t.held===1).length,1);
  }
});
