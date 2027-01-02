import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {compare} from '../../scripts/unified/relational/facility-report.mjs';

const report=read('docs/unified/evidence/U905b-report.json.gz');
const {arms:r,pairs:p,training:t,counts:c}=report;

test('an application is a presentation, not an independent environment',()=>{
  assert.equal(digest(report),'cc4a9bb9fcba77ee42c4a75cf25c1df851a9fc8123f1e05a5bc245e12e60cea1');
  assert.deepEqual(c,{calibration:1280,arms:15,queries:12288,revisits:48,
    episodes:185040,distinctTasks:8,distinctBenches:96,distinctInputPairs:768});
  assert.equal(c.episodes,c.arms*(c.queries+c.revisits));
  for(const a of Object.values(r)){
    assert.equal(a.all.n,a.pair.n+a.extra.n);
    assert.equal(a.all.solved,a.pair.solved+a.extra.solved);
    assert.equal(a.all.outcomes.error??0,0);
    assert(a.all.peak<=32);
  }
  assert.throws(()=>compare([{key:'a'}],[{key:'b'}]));
});
test('live classifier covers all laws, with formula-only restart and no episode history',()=>{
  assert.equal(t.live.models,16);
  assert.equal(t.live.metrics.cuts,0);
  assert.equal(t.live.sums.accepted,310);
  assert.equal(t.live.sums.unavailable,18);
  assert.equal(r.live.all.fields,79872);
  assert.equal(r.live.all.failed+r.live.all.unknown+r.live.all.wrong,0);
  for(const k of ['direct','reversed','revised']){
    assert.equal(p[k].all.sequence,0);
    assert.equal(p[k].all.sameForecast,12288);
  }
  assert.equal(r.half.all.unknown,1920);
  assert.equal(p.half.all.sequence,0);
});
test('readout changes a real intervention at the same lookup cost',()=>{
  assert.equal(r.live.all.lookup,r.withheld.all.lookup);
  for(const k of ['cold','withheld']){
    assert.equal(p[k].all.first,3008);
    assert.equal(p[k].all.won,1392);
    assert.equal(p[k].all.wonAtEqualCount,1296);
    assert.equal(p[k].all.wonAtHigherCount,96);
    assert.equal(p[k].all.lost,0);
    assert.equal(p[k].revisits.won,16);
    assert.equal(r[k].extra.solved,5136);
  }
  assert.equal(p.atomic.all.won,876);
  assert.equal(p.noOwner.all.won,816);
  assert.equal(p.noMark.all.won,372);
});
test('a wrong prior can be corrected but silence and simultaneous loss are still ambiguous',()=>{
  assert.equal(t.revised.sums.contradicted,22);
  assert.equal(r.rigid.all.wrong,r.rigid.all.fields);
  assert.equal(p.rigid.all.won,1824);
  assert.equal(t.masked.sums.confounded,128);
  assert.equal(t.conflated.sums.confounded,0);
  assert(r.masked.all.solved<r.conflated.all.solved);
  assert(r.masked.all.wrong<r.conflated.all.wrong);
  assert(r.masked.revisits.solved>r.conflated.revisits.solved);
});
test('a shorter policy gets the current answer as often but leaves more ambiguity',()=>{
  assert.equal(p.inactive.all.first,2624);
  assert.equal(p.inactive.all.sameStartCost,c.queries);
  assert.equal(r.live.all.solved,r.inactive.all.solved);
  assert.equal(r.live.all.spent.probes-r.inactive.all.spent.probes,1968);
  assert.equal(r.live.all.identified-r.inactive.all.identified,1968);
});
