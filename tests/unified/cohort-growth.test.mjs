// Scientific assertions on examiner evidence only.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {asset} from '../../scripts/unified/transmission/cohort-growth.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('one recipient of shared effects, no count inflation for their conjunction',()=>{
  const {comparison:t,extra,links,inverse}=read(asset);
  assert.equal(t.totals.complete,26);
  assert.equal(t.totals.reached,183);
  assert.equal(t.same,39);
  assert.deepEqual(t.shared,['DAME','STCK']);
  assert.equal(t.interaction,6);
  assert.equal(t.admission,6);
  assert.equal(t.opened.length,1);
  assert.equal(t.opened[0].uses,59);
  assert.equal(t.added.length,3);
  assert.equal(t.totals.forms,18);
  assert.equal(extra.declarations.length,34);
  assert.deepEqual(inverse.filter(t=>t.closed).map(t=>t.code).sort(),['DAME','STCK']);
  assert(links.every(t=>!t.independent));
  assert.deepEqual(links.map(t=>t.contrasts[0].delta),[6,6,0,0]);
});

test('public evidence can refute a location without changing the corresponding click',()=>{
  const {evidence:e,fixed:f,source:s}=read('docs/unified/evidence/U884d-cases.json.gz').report.combined;
  assert.equal(e.receipts.length,53);
  assert.deepEqual(e.transports.map(t=>[t.at,t.spot,t.arrival]),[[38,10,6],[47,7,14]]);
  assert.equal(f.receipt.status,'contradicted');
  assert.equal(f.project.step.arrival,10);
  assert.equal(s.reversed.first,7);
  assert.equal(s.single.first,1);
  assert.deepEqual(e.rejections.filter(t=>t.lost.includes('local')).map(t=>t.at),[23]);
});

test('retained counterexample and recovered opportunity have the same score',()=>{
  const {report}=read('docs/unified/evidence/U884d-general.json.gz');
  const {base,earlier,now}=report.active.review.find(t=>t.now.code==='DICO');
  assert.equal(base.hash,now.hash);
  assert.equal(earlier.gestures,0);
  assert.equal(earlier.won,now.won);
  assert.equal(now.gestures,2);
  assert(earlier.start.cuts>0);
  assert.equal(now.start.cuts,0);
  assert.equal(report.increment.delta.lost,0);
});
