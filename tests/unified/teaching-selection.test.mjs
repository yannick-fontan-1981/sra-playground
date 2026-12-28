import test from 'node:test';
import assert from 'node:assert/strict';
import {testSelections} from '../../scripts/unified/transfer-selection.mjs';
import {focusEvidence} from '../../scripts/unified/success-selection.mjs';
test('a replacement must preserve the population and change the addressable destinations',()=>{
  const p=focusEvidence();
  assert(p.views.every(t=>t.finished&&t.active===(t.count>0)&&t.active===(t.confirmed>0)));
  assert.deepEqual([p.total,p.same,p.confirmed,p.hazards,p.stops,p.preferred],[22,22,13,9,1,22]);
});
test('ambiguous, irreversible, switchable and locked controls admit different interventions',()=>{
  const a=testSelections();
  assert.equal(a.n,2160);assert.equal(a.inventories,24);assert(a.aliases&&a.unsafe);
  assert(Object.values(a.counts).every(n=>n>0));
});
