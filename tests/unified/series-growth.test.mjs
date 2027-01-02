// Scientific assertions on examiner evidence only.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {asset} from '../../scripts/unified/transmission/series-growth.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('the new reach is one development source and one constructed graph',()=>{
  const {comparison:x,links,extra,inverse}=read(asset);
  assert.deepEqual(x.changed.map(t=>t.id),['STCK']);
  assert.equal(x.same,39);
  assert.equal(x.interaction,6);
  assert.equal(x.opened.length,1);
  assert.equal(x.added.length,3);
  assert.equal(x.opened[0].uses,41);
  assert.equal(x.totals.forms,18);
  assert.equal(x.totals.complete,25);
  assert.equal(x.totals.reached,177);
  assert.equal(extra.declarations.length,31);
  assert.equal(inverse.filter(t=>!t.closed).length,15);
  assert.equal(inverse.find(t=>t.closed).code,'STCK');
  assert.equal(links.filter(t=>t.independent).length,0);
  for(const t of links)assert(t.contrasts.every(v=>v.delta===(t.target==='STCK'?6:0)));
});

test('the apparent disproof at one contact does not identify every radial symbol',()=>{
  const q=read('docs/unified/evidence/U882b-cases.json.gz').report.combined.evidence;
  assert.equal(q.receipt.length,35);
  assert.equal(q.teaching.length,6);
  assert.deepEqual(q.starts.map(t=>t.old),[0,1,1,1,2,2]);
  assert.deepEqual(q.teaching[4].distinguished,[]);
  assert.equal(q.teaching[4].after.length,2);
  assert.equal(q.starts[3].passive,1);
});
