import test from 'node:test';
import assert from 'node:assert/strict';
import {registerEvidence} from '../../scripts/unified/success-registers.mjs';
import {timingTrials} from '../../scripts/unified/transfer-registers.mjs';

test('separate address, time and effect in all three views and replay every single omission',()=>{
  const t=registerEvidence();
  assert(t.views.every(p=>p.finished&&p.active===!!p.blocks&&p.changes===p.observed));
  assert.deepEqual(t.views.filter(p=>p.active).map(p=>[p.issued,p.changes,p.silent]),Array(3).fill([81,28,10]));
  assert.equal(t.unconfirmed,0);assert.equal(t.omissions,25);assert.equal(t.exchanges,36);
  assert.equal(t.essential,24);assert.equal(t.displaced,28);assert.equal(t.held,4);
});
test('saturation, missing timestamps and early contact defeat a count-only explanation',()=>{
  const {changing,blocked,delayed,exchanges,ambiguous,reachable,tooSoon,withHeld}=timingTrials();
  assert(changing&&blocked&&delayed&&exchanges>delayed&&ambiguous&&reachable&&tooSoon&&withHeld);
});
