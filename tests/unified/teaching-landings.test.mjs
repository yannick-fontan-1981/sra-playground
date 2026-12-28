import test from 'node:test';
import assert from 'node:assert/strict';
import {landingEvidence} from '../../scripts/unified/success-landings.mjs';
import {supportTrials} from '../../scripts/unified/transfer-landings.mjs';
test('a contact changes its own next support and its terminal effect',()=>{
  const t=landingEvidence();
  assert(t.views.every(p=>p.finished&&p.active===!!p.rows.length));
  for(const p of t.views.filter(t=>t.active)){
    assert.equal(p.rows[0].contacts,2);assert(p.rows[0].credit);assert.equal(p.rows[0].hits.length,4);
  }
  assert(t.variants.length&&t.variants.every(t=>t.unchanged&&t.full));
});
test('no brute-force budget required across different directions, turns and simultaneous targets',()=>{
  const t=supportTrials();
  assert(t.lines&&t.simultaneous&&t.turns&&t.contacts>t.lines&&t.longest>=20);
  assert.equal(t.border,t.turns);assert.equal(t.lines,t.noFloor);assert.equal(t.lines,t.impossible);
});
