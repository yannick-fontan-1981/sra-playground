import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/duration-growth.mjs';

const dir='docs/unified/evidence/U893b-';
const {comparison,links,extra,inverse}=read(asset);
const result=read(dir+'cases.json.gz').report.combined;
const observed=read(dir+'observations.json.gz');

test('one admission changed, no extrapolation to a reserved or untreated start',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,30);
  assert.equal(comparison.totals.reached,212);
  assert.equal(comparison.totals.steps,5128);
  assert.equal(comparison.totals.forms,18);
  assert.equal(extra.declarations.length,45);
  assert.deepEqual(comparison.opened.map(t=>t.terms),[['duration']]);
  assert.deepEqual(links.map(t=>t.contrasts[0].delta),[6,5,5,4,5,0,0,0,0]);
  assert(links.slice(6).every(t=>t.contrasts[0].same&&!t.independent));
  assert.equal(inverse.filter(t=>!t.closed).length,10);
  assert(inverse.find(t=>t.code==='FITE').closed);
  assert.deepEqual(result.effects,[]);
});

test('mobilization and the information from the return are separately auditable',()=>{
  const map=Object.fromEntries(comparison.consulted.map(t=>[t.arm,t.rows]));
  const used=xs=>xs.map(t=>t.selected);
  assert.deepEqual(used(map.combined),used(map.reverse));
  assert(map.combined.every(t=>t.issued&&t.queried));
  assert(!map.suppressed[0].issued&&map.suppressed[0].computed.length);
  assert(map.direct.every(t=>!t.queried&&t.issued));
  assert(map.combined[0].selected.includes('provisional'));
  assert(map.combined[1].selected.includes('consume'));
  assert(map.combined[13].selected.includes('minimal'));
  assert(map.combined[14].selected.includes('observe'));
  assert.deepEqual([observed.n,observed.position,observed.clock,observed.stock,observed.joint],
    [42,38,41,40,37]);
  assert.deepEqual(observed.student.proof.reached,result.evidence.paid);
  assert.deepEqual(result.evidence.resumed,[12]);
});

test('timing and risk interact; remembering range changes action, not the final score',()=>{
  const s=result.source;
  assert.deepEqual(result.interaction,{taught:5,approaches:5});
  assert.equal(s.combined.won-s.quiet.won-s.instant.won+s.local.won,5);
  assert.equal(s.range.first,29);
  assert.equal(s.range.won,s.combined.won);
  assert.equal(s.recovery.first,10);
  assert.equal(s.invert.won,s.combined.won);
  assert(s.invert.n<s.combined.n);
  assert.equal(s.direct.first,null);
  assert(s.direct.edges<s.combined.edges);
});
