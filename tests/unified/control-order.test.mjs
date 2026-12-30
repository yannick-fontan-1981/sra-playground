import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statistics,coarse} from '../../scripts/unified/review-counts.mjs';
import {screen,tally} from '../../scripts/unified/verify-visible-order.mjs';
import {comparative} from '../../scripts/unified/measure-interference.mjs';
import {interaction} from '../../scripts/unified/interference.mjs';
test('the simple activity control receives precisely the response corresponding to the proposal',()=>{
  const good={required:true,mass:.5,correct:true,switches:{}},bad={...good,correct:false};
  const a=screen(good,true,false),b=screen(bad,true,false);
  assert(!a.switches.silent);assert(b.switches.silent);
  const q=tally([a,b]);
  assert.equal(q.n,1);assert.equal(q.ordered,1);assert.equal(q.prior,.5);
  assert.equal(q.scored.silent.net,.5);
  assert.equal(tally([screen(good,false,true)]).scored.silent.net,-.5);
});
test('a count control cannot identify which property changed',()=>{
  assert.deepEqual(statistics([['old',1],['another',-1]]),statistics([['lost',-1],['new',1]]));
  const kind='move.press';
  const model={weights:new Map([['effect/enable/old',1]]),means:new Map([[kind,.2]])};
  const read=coarse([{examples:[{required:true,sign:1,record:{kind},sides:[{measured:[['old',1]]},{measured:[]}]}]}],model);
  const x=read(kind,[['old',1]]),y=read(kind,[['new',1]]);
  assert.equal(x.exact,y.exact);assert.equal(x.binary,y.binary);assert.notEqual(x.full,y.full);
  const z=read(kind,[['new',1],['unfamiliar',1]]);
  assert.equal(z.exactSupport,0);assert.equal(z.exact,0);
  assert.equal(z.fallback,z.binary);
});
test('the direction of contrast is independent from the order used to encode the pair',()=>{
  const {left,right}=interaction([[0,0]],[[1,0]],[[0,2]],[[2,1]],[[1,2]]);
  for(const m of ['activity','extent','placement','combined']){
    assert.deepEqual(comparative(left,right,m),comparative(right,left,m).map(([k,v])=>[k,-v]));
  }
  assert.throws(()=>comparative(left,right,'other'));
});
