import test from 'node:test';
import assert from 'node:assert/strict';
import {publicCarrier,destination} from '../../src/gsa/factors/carrier.mjs';

test('reassign local object numbers by measured signatures after reconstruction',()=>{
  const a={parts:[{i:15,signature:'alpha'},{i:18,signature:'beta'}],center:[7,8],rate:2,
    members:[0,1],consistent:p=>p[0][0]===p[1][0]-2,pose:p=>p[0]};
  const b={...a,parts:a.parts.map(t=>({...t,i:t.i+3}))};
  const delta={pairs:a.parts.map((old,i)=>({old,now:{p:[2+2*i,8]}}))};
  assert.equal(destination(b,delta),undefined);
  assert.deepEqual(destination(publicCarrier(b,[a]),delta),[2,8]);
  assert.equal(publicCarrier(b,[a,a]),undefined);
  assert.equal(publicCarrier({...b,parts:b.parts.slice(0,1)},[a]),undefined);
  assert.equal(publicCarrier({...b,parts:b.parts.map(t=>({...t,assumed:true}))},[a]),undefined);
});
