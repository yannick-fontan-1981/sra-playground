import test from 'node:test';
import assert from 'node:assert/strict';
import {faceEvidence} from '../../scripts/unified/success-faces.mjs';
import {alternateSpaces,screenTrials} from '../../scripts/unified/transfer-faces.mjs';

test('the address behind the same click changes after occupation',()=>{
  const x=faceEvidence();
  assert.equal(x.repeat.matched,27);
  assert.equal(x.orientations.matched+x.orientations.prior,81);
  assert.equal(x.orientations.blocked,1);
  assert.deepEqual([x.checked,x.axes,x.restored,x.other.empty],[27,27,21,27]);
  assert.deepEqual([x.screens,x.covered,x.distinguishable],[36,36,36]);
});
test('screen identity and color equality separate in transformed spaces and clipped displays',()=>{
  const a=alternateSpaces(),b=screenTrials();
  assert.equal(a.spaces,192);assert.equal(a.disappeared,1152);
  assert.equal(b.trials,360);assert(b.ambiguous&&b.changed&&b.unseen);
});
