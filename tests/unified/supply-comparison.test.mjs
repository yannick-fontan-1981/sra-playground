import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

function sample(suffix){
  const x=read('docs/unified/evidence/U652'+suffix+'-projects.json.gz');
  const c=verifyComparison(x);
  assert.equal(new Set(Object.values(x.sources)).size,1);
  assert.equal(x.sources.frame,'6fa9502c19bb1efcf9a89a3d004a9efd7533766f');
  assert(c('frame','directFrame').differences.every(d=>d.review&&d.equal));
  return {x,a:x.arms,c};
}

test('Axis, sign and role coupling have different effects on the disclosed diagram family',()=>{
  const {x,a,c}=sample('c');
  const measures=['joint','axis','reverse','frame','local','permissive','noStripes','retry','longer','framedFlat'];
  assert.deepEqual(measures.map(k=>a[k].metrics.won),[37,56,53,88,76,76,62,80,56,0]);
  assert.equal(x.interaction,88-56-53+37);
  assert.equal(a.frame.metrics.codes,1);
  assert.equal(a.frame.metrics.attempts,11);
  assert.equal(a.framedFlat.metrics.expanded,11*60000);
  assert.equal(a.frame.metrics.expanded,41815);
  assert.equal(a.frame.metrics.actions,3047);
  assert(c('joint','frame').differences.filter(t=>!t.equal).every(t=>!t.first.old&&t.first.issued.action===6));
  let reversals=0;
  for(const r of a.frame.records){
    assert.equal(r.won,8);
    const seen=new Set();
    for(const row of x.observations[r.trace]){
      if(seen.has(row.episode))continue;
      seen.add(row.episode);
      const o=row.prior.orientation;
      if(!o.proposed){assert.equal(o.original.status,'possible');continue}
      assert(o.original.empty.length);
      assert.equal(o.candidate.status,'possible');
      assert.deepEqual(o.proposed,row.prior.preferred);
      assert.equal(new Set(o.candidate.chosen).size,o.demands.length);
      for(const [i,n]of o.candidate.chosen.entries())assert(o.candidate.rows[i].includes(n));
      reversals++;
    }
  }
  assert.equal(reversals,32);
});

test('A useful accessibility hypothesis is different from a validated law or a discovered floor',()=>{
  const {x}=sample('c');
  const counts={};
  for(const {hash,proof,links}of x.contrasts){
    const steps=x.sequences[hash];
    assert.equal(proof.hash,hash);
    assert.equal(proof.won,8);
    for(const {i,prior,seal,after}of links){
      assert.equal(digest(prior),seal);
      assert.deepEqual(steps[i-1],after.step);
      assert.equal(prior.state,steps[i-2].after);
      assert.equal(prior.proposed.d,after.step.action);
      assert.equal(prior.live.length,2);
      const [primary,other]=prior.live;
      counts[after.type]=(counts[after.type]??0)+1;
      if(after.type==='narrowed'){
        assert.equal(other.reading.kind,'other-contact');
        assert.deepEqual(after.observed,primary.positions);
        assert.notDeepEqual(after.observed,other.positions);
        assert.deepEqual([after.prior,after.left],[2,1]);
      }else{
        assert.equal(other.reading.kind,'borrow');
        assert.deepEqual(after.observed,other.positions);
        assert.equal(after.updated.kind,'borrow');
      }
    }
  }
  assert.deepEqual(counts,{narrowed:253,revised:22});
  const [first]=x.contrasts.find(r=>r.view==='mirror').links;
  assert.equal(first.i,5);
  assert.equal(first.after.observed.agents[1],58);
  assert.equal(first.prior.live[1].positions.agents[1],67);
});

test('Native admissions preserve all paths before wider credit comparisons',()=>{
  const {a,c}=sample('b');
  assert.equal(a.frame.metrics.won,42);
  assert(c('joint','frame').differences.every(r=>r.equal));
  assert.deepEqual(a.frame.records.map(r=>r.hash),a.joint.records.map(r=>r.hash));
});

test('The ten-by-ten comparison must attribute transformed credits to their source',()=>{
  const {a,c}=sample('d');
  const pairs=c('joint','frame');
  assert.equal(a.frame.metrics.attempts,100);
  assert.equal(a.frame.metrics.codes,10);
  assert.equal(a.frame.metrics.won,413);
  assert.equal(a.frame.metrics.finished,30);
  assert.equal(pairs.gained,51);
  assert.equal(pairs.lost,0);
  const copies=pairs.differences.filter(d=>!d.equal);
  assert.equal(copies.length,7);
  assert(copies.every(d=>d.code==='DIM6'));
});
