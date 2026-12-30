import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {circumstances} from '../../src/gsa/factors/repeat-circumstances.mjs';
import {extract} from '../../scripts/unified/anticipate-reuse.mjs';
function form(i,stop){
  const f=Array.from({length:9},()=>Array(9).fill(0));
  f[4][i]=3;f[5][i]=3;
  if(stop)f[4][4]=7;
  return f;
}
const move={d:4};
test('anticipate a change of terrain one step ahead including a partial blockage',()=>{
  const q=t=>circumstances(scan(form(2,t)),move,scan(form(3,t)),{menu:[4]});
  assert(q(false).includes('continue/same terrain'));
  assert(q(true).includes('continue/mixed terrain'));
  assert(!q(true).includes('continue/same terrain'));
  const flip=i=>form(i,true).map(row=>row.toReversed().map(k=>10-k));
  const reflected=circumstances(scan(flip(2)),{d:3},scan(flip(3)),{menu:[3]});
  assert.deepEqual(reflected,q(true));
});
test('missing input, discontinuous frame and motionless reply are different',()=>{
  const a=scan(form(2));
  assert(!circumstances(a,move));
  assert(!circumstances(a,move,scan(form(2).slice(0,7))));
  const quiet=circumstances(a,move,a);
  assert(!quiet.some(k=>k.startsWith('continue/')));
  assert(quiet.includes('response/difference/none'));
});
test('choosing the next gesture differently cannot change its description',()=>{
  const first={view:form(2),menu:[3,4],action:4},next={...first,view:form(3),credit:true};
  const read=(action,reason)=>extract([first,{...next,action}],[{receipt:{reason}},{}]);
  const x=read(4,'repeat'),y=read(3,'known');
  assert.equal(x.length,1);assert.equal(x[0].correct,true);assert.equal(y[0].correct,false);
  assert.deepEqual(x[0].facts,y[0].facts);
  assert.equal(read('undo','recovery').length,0);
});
