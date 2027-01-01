import test from 'node:test';
import assert from 'node:assert/strict';
import {auditContrast,controlReading} from '../../scripts/unified/membership-results.mjs';

test('review does not impose a temporal order on two relevant observations',()=>{
  const no={site:5,arrived:false,population:[0,5],removed:[]};
  const yes={site:3,arrived:true,population:[0,3],removed:[]};
  const pair=[{signal:5,siblings:[3]}];
  for(const [x,y]of [[no,yes],[yes,no]]){
    const first=auditContrast([],x,pair);
    const later={...y,population:[0,3],removed:[5]};
    assert.equal(auditContrast(first,later,pair).length,2);
    assert.throws(()=>auditContrast([],later,pair));
    assert.throws(()=>auditContrast(first,later,[{signal:5,siblings:[7]}]));
    assert.deepEqual(auditContrast(first,undefined,pair),[]);
  }
});
test('self-reported transfer must predict the measured actor and population',()=>{
  const f={change:'control-recipient',from:0,site:6,readings:[0,6],
    alternatives:[{active:0,population:[0,3]},{active:6,population:[0,3,6]}]};
  const proof={command:{d:6,p:[2,0]},project:{constraint:'identify-control'},forecasts:[f],cost:{spent:{}}};
  const receipt={relation:'mobility',status:'confirmed',active:6,from:0,site:6,prior:2,left:1,measured:true,
    joined:[6],actual:{turn:2,agents:[0,3,6]},membership:[0,3,6]};
  const run=extra=>controlReading({proof,review:{reads:[{...receipt,...extra}],cost:{spent:{}}}});
  assert(run({}).arrived);
  for(const bad of [{measured:false},{active:3},{joined:[]},{membership:[0,6]},{from:2}])
    assert.throws(()=>run(bad));
});