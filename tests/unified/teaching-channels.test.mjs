import test from 'node:test';
import assert from 'node:assert/strict';
import {scopeTrials} from '../../scripts/unified/transfer-channels.mjs';
import {channelEvidence} from '../../scripts/unified/success-channels.mjs';

test('shared, selective, conserved and saturated effects preserve all shortest discriminating continuations',()=>{
  assert.deepEqual(scopeTrials(),{samples:216,paths:323,collective:316,local:196,
    hidden:509,delayed:139,unsplit:186,negative:131});
});
test('each paid intervention and both continuations start from the declared public prefix',()=>{
  const p=channelEvidence();
  assert(p.views.every(t=>t.finished&&t.covered===(t.active?154:0)&&t.probes===(t.active?63:0)));
  assert.equal(p.decisions,33);
  assert.equal(p.matched,p.trials);assert.equal(p.matched,154);
  assert.equal(p.splits,p.probes);assert.equal(p.splits,63);
  assert.equal(p.latent,8);
  assert.equal(p.credit,11);
  assert.equal(p.idle,33);
  assert.equal(p.individual,66);
  assert.equal(p.select,55);
  assert(p.decline&&p.costs.reset&&p.costs.undo);
});
