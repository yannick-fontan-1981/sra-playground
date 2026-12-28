import test from 'node:test';
import assert from 'node:assert/strict';
import {siteTrials} from '../../scripts/unified/transfer-sites.mjs';
import {siteEvidence} from '../../scripts/unified/success-sites.mjs';
test('crossing an occupied support and landing on it have different effects',()=>{
  const p=siteEvidence();
  assert(p.views.filter(t=>t.active).every(t=>t.seen===t.actions&&t.last===1));
  const total=k=>p.results.reduce((n,t)=>n+t[k],0);
  assert.deepEqual(['changed','unchanged','carried','later','prior','unresolved'].map(total),[54,28,17,1,22,0]);
  assert(p.results.every(t=>t.enter===t.changed&&t.through===t.unchanged&&t.exit===t.carried));
  assert(!p.results[0].live.includes('contact')&&p.results[1].live.includes('contact'));
});
test('separate nine possible laws on empty sites and leave ambiguous exposures open',()=>{
  const p=siteTrials();assert.equal(p.hypotheses,486);
  assert(p.missing&&p.unknown&&p.permanent&&p.separated);
});
