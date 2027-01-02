import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {audit} from '../../scripts/unified/relational/measurement-report.mjs';

const r=audit(),{informed:i,fixed,opposite,forgotten,flat,drift,reversed}=r.runs;
test('receipt experiment reproduces every action and every review, including failed inductions',()=>{
  assert.deepEqual(r,read('docs/unified/evidence/U892b-report.json.gz'));
  assert.deepEqual([r.cases.currentPairs,r.cases.future,r.cases.futurePairs,r.cases.requests],[24,2,12,240]);
  assert.equal(Object.values(r.reduction.tested).filter(x=>x.standard.correct===32).length,8);
  assert.deepEqual([r.reduction.comparisons,r.reduction.best,r.reduction.winners.length],[80,5,2]);
  assert.equal(r.runs.contradicted.active,0);
});
test('conditional experiment protects separation through a lossy operator at equal preparation cost',()=>{
  assert.deepEqual([i.active,i.license,i.impact,i.acquired,i.lost],[96,96,96,96,0]);
  assert.deepEqual([i.current.solved,fixed.current.solved,opposite.current.solved],[216,180,156]);
  assert.deepEqual([r.pairs.fixed.changed,r.pairs.fixed.next.wins,r.pairs.fixed.next.losses],[36,36,0]);
  assert.deepEqual([r.examples.all.pattern,r.examples.all.predictions,r.examples.all.after],
    [[null,1,1,1,1],[0,1],['open']]);
  for(const a of [i,fixed,opposite,forgotten,flat]){
    assert.equal(a.cost.spent.probes,480);
    assert.equal(a.second.spent.probes,0);
    assert.equal(a.cost.peak,30);
  }
  assert.deepEqual([i.next.solved,forgotten.next.solved,flat.next.solved,i.opposite.solved],[96,0,96,32]);
});
test('an unannounced change can discard the correct law and propagate false conclusions',()=>{
  for(const [run,n]of [[i,0],[drift,12],[reversed,96]]){
    assert.equal(run.lost,n);
    assert.equal(run.next.error,n);
  }
  assert.equal(reversed.opposite.error,32);
  assert.equal(reversed.next.solved,0);
});
