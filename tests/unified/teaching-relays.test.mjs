import test from 'node:test';
import assert from 'node:assert/strict';
import {relayTrials} from '../../scripts/unified/transfer-relays.mjs';
import {allocationsEvidence} from '../../scripts/unified/success-relays.mjs';

test('explicit withdrawal distinguishes required, replaceable and newly accessible permissions',()=>{
  const a=relayTrials();
  assert.equal(a.trials,3136);assert.equal(a.possible,a.partial);
  assert.equal(a.obligatory+a.substitutable,2*a.possible);
  assert(a.opened&&a.rerouted);
});
test('backward planning is active and every viable counterproposal wins the native prefix',()=>{
  const p=allocationsEvidence();
  assert.deepEqual([p.branches,p.winners,p.cut,p.atRisk,p.matched,p.exclusions],[27,17,10,8,184,5]);
  assert(p.views.every(t=>t.finished&&t.active===(t.actions===t.verified)));
  assert(p.views.filter(t=>t.active).every(t=>t.flexible===2&&t.necessary===4&&t.required===27&&t.alternate===5));
});
