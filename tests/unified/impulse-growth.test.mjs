import {test} from 'node:test';
import assert from 'node:assert/strict';
import {asset} from '../../scripts/unified/transmission/impulse-growth.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const dir='docs/unified/evidence/U890b-';
const result=read(dir+'cases.json.gz').report.combined;

test('same cohort, distinct first breaks and two new explicitly supplied propositions',()=>{
  const {comparison:q,extra,links,inverse}=read(asset);
  assert.equal(q.same,39);
  assert.equal(q.totals.reached,204);
  assert.equal(q.totals.complete,29);
  assert.equal(q.totals.forms,18);
  assert.equal(q.admission,7);
  assert.equal(extra.declarations.length,40);
  assert.deepEqual(q.added.map(t=>t.label).sort(),['cadence/nested','reception/enclose']);
  assert.deepEqual(q.opened.map(v=>v.terms),[['reception']]);
  assert.equal(q.opened[0].issued,66);
  assert.equal(inverse.filter(t=>!t.closed).length,11);
  assert.deepEqual(links.map(t=>t.contrasts[0].delta),[9,4,5,3,7,6,0,0,0]);
  assert.equal(links[5].origin,'U874');
  assert(links.every(t=>!t.independent));
});
test('profile activation is distinct from receipt of the initial permission',()=>{
  const {comparison:q}=read(asset);
  const arms=Object.fromEntries(q.consulted.map(v=>[v.arm,v]));
  assert.equal(arms.combined.rows.filter(t=>t.transmit).length,5);
  assert.equal(arms.combined.rows.filter(t=>t.drift).length,5);
  assert(arms.combined.rows.every(t=>t.supported&&t.applied));
  const asked=arms.withheld.rows.filter(t=>t.queried);
  assert.deepEqual(asked.map(t=>t.at),[1,4,7,14,18]);
  assert(asked.every(t=>t.supported===false&&t.computed.length===3&&!t.selected.length));
  const repair=arms.withheld.rows.filter(t=>!t.queried);
  assert.equal(repair.length,1);
  assert.equal(repair[0].at,8);
  assert(repair[0].drift&&repair[0].applied);
  assert(!asked[2].drift&&asked[2].computed.includes('evolving'));
  assert(arms.prescribed.rows.every(t=>!t.queried));
  assert.equal(result.source.ancestor.first,7);
  assert.equal(result.source.ancestor.revisions[0].changed,'drift');
  assert.deepEqual(result.source.reorder,result.source.combined);
  assert.deepEqual(result.source.ancestor.levels,result.source.withheld.levels);
  assert.equal(result.source.combined.won,result.source.prescribed.won);
  assert.equal(result.source.cold.work-result.source.combined.work,1374);
});
test('the replay supports every local contrast outside the nine credit boundaries',()=>{
  const {proof,reports}=read(dir+'observations.json.gz');
  const body=reports.filter(v=>!v.credit);
  assert.equal(proof.count,66);
  assert.equal(proof.state,'WIN');
  assert.equal(body.length,57);
  assert.equal(body.flatMap(t=>t.votes).length,74);
  assert.equal(body.flatMap(t=>t.alternatives).length,119);
  assert.equal(body.filter(t=>t.votes.some(n=>n<t.area)).length,1);
  for(const q of body){
    assert(q.votes.every(v=>v*2>q.area));
    for(const item of q.alternatives)assert(item.expected*2>q.area&&item.other*2<q.area);
  }
  assert.equal(result.evidence.marks[0].at,16);
  assert.deepEqual(result.evidence.versus.filter(t=>t.first).map(v=>v.level),[3,6,7,8]);
});
