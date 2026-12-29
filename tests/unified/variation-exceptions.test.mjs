import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {review} from '../../scripts/unified/variation-coding.mjs';
import {assignments,priority,provedPeriod,projectedEffects,reviewExceptions} from '../../scripts/unified/variation-exceptions.mjs';

test('review only the discrepancies, bound to both the source claim and measured cases',()=>{
  const r=review(),notes=JSON.parse(readFileSync('docs/unified/distillation/variation-exceptions.json'));
  const report=reviewExceptions(r,notes);
  assert.deepEqual(report.counts,{'prévision':47,cadre:22,lecture:8});
  assert.equal(report.missed,75);assert.equal(report.additional,44);
  assert.equal(report.missed+report.additional,Object.values(report.rows).flatMap(t=>t.changed).length);
  assert.equal(Object.keys(report.rows).length,r.total.diverge);
  assert.equal(Object.values(report.cases).flat().length,56);
  for(const [id,cases]of Object.entries(report.cases)){
    assert.deepEqual(cases.map(t=>t.size),[2,3,4,5,6,7,8]);
    for(const t of cases){
      assert(t.sufficient.meets&&!t.insufficient.meets);
      for(const sample of [t.sufficient,t.insufficient]){
        assert.equal(sample.reading.value,1);
        assert.equal(report.rows[id].actual[sample.reading.cell],'1');
      }
      assert.notDeepEqual(t.sufficient.evidence,t.insufficient.evidence);
    }
  }
  for(const key of ['proposal','evidence','category']){
    assert.throws(()=>reviewExceptions(r,notes.with(0,{...notes[0],[key]:'other'})));
  }
  assert.throws(()=>reviewExceptions(r,notes.slice(1)));
});

test('different receipt dates need not identify independent senders',()=>{
  assert.deepEqual(assignments([0,0],[0,1],[0,1]),[[0,1],[1,0]]);
  assert.deepEqual(assignments([0,3],[4,0],[0,1]),[[0,4]]);
  assert.deepEqual(assignments([0,3],[9,0],[0,1]),[]);
});
test('different seats can still break the priority constraint',()=>{
  const offered=[[2,3],[2,5]];
  assert.deepEqual(priority(offered,[1,0]),[3,2]);
  assert.deepEqual(priority(offered,[0,1]),[2,5]);
  assert.equal(priority([[1],[1]],[0,1]),undefined);
});
test('a repeated interval must predict an unseen date from observations alone',()=>{
  assert.equal(provedPeriod([2,4]),undefined);
  assert.equal(provedPeriod([0,0,0]),undefined);
  assert.equal(provedPeriod([6,7,9]),undefined);
  assert.equal(provedPeriod([5,13,21]),29);
});
test('a combined improvement does not identify a confound or interaction',()=>{
  assert.equal(projectedEffects([3,null,null,7]),undefined);
  assert.equal(projectedEffects([3,4,7]),undefined);
  assert.deepEqual(projectedEffects([3,6,2,5]),{a:3,b:-1,interaction:0});
  assert.deepEqual(projectedEffects([3,6,2,7]),{a:3,b:-1,interaction:2});
  assert.deepEqual(projectedEffects([3,6,2,4]),{a:3,b:-1,interaction:-1});
});
