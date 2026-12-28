import test from 'node:test';
import assert from 'node:assert/strict';
import {cadence,flux} from '../../src/gsa/factors/trends.mjs';

test('a partial initial run does not fix a false phase or a shorter period',()=>{
  const t=cadence([2,3,3,4,4,5,undefined],6,{numeric:true});
  assert.equal(t.duration,2);assert.equal(t.phase,1);assert.equal(t.wanted,5);
  assert.equal(cadence([0,0,1,1,1,2,undefined],6,{numeric:true}).phase,1);
  assert.equal(cadence([0,0,1,1,1,2,2,3,undefined],8,{numeric:true}),undefined);
  assert.equal(cadence([0,0,1,1,undefined],4,{numeric:true}),undefined);
  const hidden=cadence([0,0,1,1,2,2,99],6,{numeric:true});
  assert.equal(hidden.wanted,3);
});
test('two stocks with conserved total also have to agree on rate and sense',()=>{
  const x=flux([8,6,4,2,88],[0,2,4,6,88],4);
  assert.equal(x.total,8);assert.equal(x.rate,2);assert.equal(x.from,0);
  assert.deepEqual(x.wanted,[0,8]);
  assert.notDeepEqual(x.experiment.coupled,x.experiment.independent);
  assert.equal(flux([8,6,3,2],[0,2,5,6],4),undefined);
  assert.equal(flux([8,6,3,2,0],[0,2,5,6,8],4),undefined);
  assert.equal(flux([8,6,4,2,0],[0,2,4,5,8],4),undefined);
});
