import test from 'node:test';
import assert from 'node:assert/strict';
import {panelFingerprints} from '../../scripts/unified/graduate-test.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const row=(code,won,steps)=>({code,won,steps,hash:digest(steps)});
test('Score and ordered replay changes are visible independently, without exposing any individual result',()=>{
  const a=row('blind-one',2,[{level:1,action:1},{level:2,action:3}]);
  const b=row('blind-two',3,[{action:6,point:{x:8,y:5}}]);
  const x=panelFingerprints([a,b]),y=panelFingerprints([b,a]);
  assert.deepEqual(x,y);
  assert.equal(x.footprint,digest([[a.code,2],[b.code,3]]));
  for(const v of Object.values(x))assert.match(v,/^[a-f0-9]{64}$/);
  const alternate=panelFingerprints([row(a.code,2,[...a.steps].reverse()),b]);
  assert.equal(x.footprint,alternate.footprint);
  assert.notEqual(x.trajectory,alternate.trajectory);
  assert.throws(()=>panelFingerprints([a,a]));
  assert.throws(()=>panelFingerprints([a,{...b,steps:[]}]));
});
