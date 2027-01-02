import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/view-growth.mjs';

const dir='docs/unified/evidence/U895b-';
const {comparison,links,extra,inverse}=read(asset);
const result=read(dir+'cases.json.gz').report.combined;
const observed=read(dir+'observations.json.gz');

test('one admission changed, no extrapolation to a reserved or untreated start',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,31);
  assert.equal(comparison.totals.reached,218);
  assert.equal(comparison.totals.steps,5154);
  assert.equal(comparison.totals.forms,18);
  assert.equal(extra.declarations.length,46);
  assert.deepEqual(comparison.opened.map(t=>t.terms),[['parallelView']]);
  assert.deepEqual(links.map(t=>t.contrasts[0].delta),[6,6,6,6,0,0,0,0,0]);
  assert(links.slice(6).every(t=>t.contrasts[0].same&&!t.independent));
  assert.equal(inverse.filter(t=>!t.closed).length,9);
  assert(inverse.find(t=>t.code==='REWI').closed);
  assert.deepEqual(result.effects.map(t=>[t.code,t.arm,t.base,t.won]),
    [['DICO','window',2,0],['DICO','neitherwindow',2,0]]);
});

test('mobilization and the information from the return are separately auditable',()=>{
  const map=Object.fromEntries(comparison.consulted.map(t=>[t.arm,t.rows]));
  const used=xs=>xs.map(t=>t.selected);
  assert.deepEqual(used(map.combined),used(map.reverse));
  assert(map.combined.every(t=>t.issued&&t.queried));
  assert(!map.suppressed[0].issued&&map.suppressed[0].computed.length);
  assert(map.direct.every(t=>!t.queried&&t.issued));
  assert.deepEqual(map.combined[0].selected,['mark','exemplar','consult','measure']);
  assert.deepEqual(map.adjacent[0].selected,['adjacent','exemplar','consult','measure']);
  assert.deepEqual(map.combined[2].selected,['mark','single','measure']);
  assert.equal(map.unmarked.filter(t=>t.unmeasured).length,24);
  assert.equal(map.combined.filter(t=>!t.credit&&t.expected===t.observed).length,23);
  assert.deepEqual([observed.sites,observed.pixels,observed.examined],[50721,3246144,1504]);
  assert.deepEqual(observed.student.proof.reached,result.evidence.paid);
  assert.deepEqual(observed.close,[27,29]);
});

test('coverage and conjunction are complementary while access and a selection marker can substitute',()=>{
  const s=result.source;
  assert.deepEqual(result.interaction,{taught:6,conjunctionAndHistory:6,directAndMarker:-6});
  assert.equal(s.combined.won-s.atom.won-s.fresh.won+s.both.won,6);
  assert.equal(s.fresh.first,2);
  assert.equal(s.atom.first,3);
  assert.equal(s.adjacent.n,31);
  assert.equal(s.unmarked.n,30);
  assert.equal(s.relative.won,0);
  assert.equal(s.direct.first,null);
  assert(s.direct.edges<s.combined.edges);
});
