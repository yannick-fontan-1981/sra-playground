import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
const result=read('docs/unified/evidence/U899b-report.json.gz');
const {cases,runs:r,pairs,tables}=result;

test('all exposures and all unavailable questions are preserved',()=>{
  assert.equal(digest(result),'58d31c4d29557b735190578089401cf326c9ba03e50b9d34cf727cb779d3d495');
  assert.deepEqual(cases,{lines:240,distinctInputs:24,applications:12,later:12,
    arms:89,paths:21360,restored:45600});
  for(const x of Object.values(r)){
    assert.deepEqual(x.absent,{'invariant-demand':120,'no-measurement-rule':24});
    assert(x.metrics.peak<=32&&x.next.peak<=32);
    assert.equal(x.next.spent.probes,0);
  }
});
test('changing law, changing indices and failing to bind are different events',()=>{
  assert.equal(r.prior.firstInvalid,0);
  assert.equal(r.priorShift.firstInvalid,64);
  assert.equal(r.priorShift.outcomes.error,16);
  assert.equal(r.priorShift.future.error,80);
  assert.equal(r.unbound.outcomes.error,32);
  assert.equal(r.unboundShift.misplaced,80);
  for(const name of ['studyShift','directShift','checkedShift','stableShift','reversedShift']){
    assert.equal(r[name].identified,96);
    assert.equal(r[name].future.solved,192);
    assert.equal(r[name].stale,0);
  }
  assert(r.directShift.metrics.spent.edges>r.studyShift.metrics.spent.edges);
  assert.equal(r.studyShift.optional,64);
  assert.equal(r.width7.identified,32);
  assert.equal(r.beforeShift.future.solved,128);
  assert.equal(r.firstShift.future.error,80);
  assert.equal(r.coldShift.future.solved??0,0);
});
test('a forecast which is useful only for further learning can change a later decision',()=>{
  const a=r.questionedReverse,b=r.myopicReverse;
  assert.equal(a.outcomes.solved,96);
  assert.equal(b.outcomes.solved,96);
  assert.deepEqual(a.future,{unresolved:288,solved:192});
  assert.deepEqual(b.future,{unresolved:352,solved:128});
  const diff=pairs.questionedReverse.myopicReverse;
  assert.equal(diff.changedSecond,64);
  assert.deepEqual(diff.future,{gain:64,loss:0});
  assert.equal(a.metrics.spent.probes,b.metrics.spent.probes);
  assert.equal(a.metrics.spent.investigations,b.metrics.spent.investigations);
  for(const [i,row]of tables.questionedReverse.entries())if(row.entered){
    const other=tables.myopicReverse[i];
    assert.equal(row.paid.probes,11);
    assert.equal(row.paid.probes,other.paid.probes);
    assert.equal(row.paid.investigations,other.paid.investigations);
  }
  assert(a.metrics.spent.edges>b.metrics.spent.edges);
  assert.equal(pairs.questionedReverse.rawReverse.changed,0);
  for(const k of ['firstValid','lastValid','high','low'])for(const suffix of ['','Reverse']){
    assert.equal(r[k+suffix].identified,64);
    assert.equal(r[k+suffix].future.solved,160);
  }
});
test('unreliable observations can justify withdrawal of all conclusions',()=>{
  for(const suffix of ['Mute','Silent']){
    const x=r['questioned'+suffix];
    assert.equal(x.outcomes.unresolved,96);
    assert.equal(x.future.unresolved,480);
    assert.equal(x.identified,0);
    assert.equal(r['invertible'+suffix].future.error,96);
  }
  assert.equal(r.corruptShift.outcomes.error,96);
  assert.equal(r.doubtReverse.outcomes.unresolved,96);
  assert.equal(r.myopic.future.solved,192);
});
