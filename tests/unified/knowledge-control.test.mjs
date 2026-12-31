import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
import {revision} from '../../scripts/unified/knowledge-control.mjs';

const receipt=()=>read('docs/unified/evidence/U620a-knowledge.json.gz');
test('The external models use a pinned development revision and an independently replayed public path',()=>{
  const a=receipt();
  assert.equal(a.revision,revision);
  assert.deepEqual(a.records.map(x=>x.code),['SS04','SS05']);
  assert.equal(a.replayed,2976);
  for(const t of a.records){
    assert.equal(t.standard.won,8);
    assert.equal(t.standard.hash,t.observer.hash);
    assert.equal(t.observer.counts.selected,0);
    assert.equal(t.observer.counts.outsider,t.standard.steps);
    for(const r of [t.standard,t.blank,t.observer,...Object.values(t.variants)]){
      assert.equal(r.steps,r.proof.count);
      assert.equal(r.hash,r.proof.hash);
      assert.equal(r.won,r.proof.won);
      assert.equal(r.opening,t.standard.opening);
      assert.equal(sum(r.cost),r.steps);
    }
    for(const arm of Object.values(t.variants))assert(arm.branches<=32);
  }
});
test('A component can cause three gains in one world without explaining the advantage over the forgetful reference in another',()=>{
  const {records:[a,b],totals}=receipt();
  assert.deepEqual(totals,{full:8,keepRivals:5,plainAccess:8,noGrid:0,both:5});
  assert.equal(a.blank.hash,a.variants.full.hash);
  assert.equal(a.variants.keepRivals.first.at,97);
  assert.equal(a.variants.full.won-a.variants.keepRivals.won,3);
  assert.equal(b.variants.full.won-b.blank.won,2);
  assert.equal(b.variants.full.first.at,30);
  assert.equal(b.variants.full.first.from,undefined);
  assert.equal(b.variants.full.first.to.action,4);
  assert.equal(b.variants.keepRivals.hash,b.variants.full.hash);
  for(const {variants:v}of [a,b]){
    assert.equal(v.noGrid.steps,0);
    assert.equal(v.plainAccess.hash,v.full.hash);
    assert.equal(v.both.hash,v.keepRivals.hash);
  }
});
