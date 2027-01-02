import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
const asset=read('docs/unified/evidence/U918a-inventory.json.gz');
test('the historical record attaches gesture provenance only to observations',()=>{
  const observed=asset.cards.filter(t=>t.group==='gestures');
  assert.equal(observed.length,12);
  assert.equal(asset.cards.length-observed.length,20);
  const ids=observed.flatMap(t=>t.events);
  assert.deepEqual(ids.sort((a,b)=>a-b),Array.from({length:7746},(_,i)=>i+1));
  for(const t of asset.cards){
    assert.equal(t.axes.length,14);
    assert.equal(t.status.N2,'NR');
    assert.equal(t.status.N3,'NR');
    assert(t.guard&&t.rival&&t.proposal.twin);
    assert(t.modules.length&&t.checks.length);
    if(t.group==='techniques')assert(!t.first&&!t.events.length&&!t.eventsSeal);
    else assert.equal(t.first.on,t.events[0]);
  }
  assert.equal(asset.recap.countBefore+asset.recap.countAfter,379);
  assert.equal(asset.recap.losses-asset.recap.together,379);
});
test('the material index retains unassigned components and separates the isolated readership',()=>{
  const m=new Set(asset.cards.flatMap(t=>t.modules.map(q=>q.module)));
  assert.equal(m.size,96);
  const all=asset.material.map(v=>v.name).sort();
  assert.deepEqual([...m,...asset.support].sort(),all);
  assert.equal(all.length,103);
  assert.equal(asset.tests.length,48);
  assert.equal(asset.student.count,389);
  assert.deepEqual(asset.student.transferredFiles,[]);
  assert.equal(asset.student.related.length,9);
  assert(asset.student.consumers.every(s=>s.imports.length&&!s.listed));
});
