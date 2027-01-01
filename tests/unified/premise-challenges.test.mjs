import test from 'node:test';
import assert from 'node:assert/strict';
import {convoy,refusal,bearer} from '../../scripts/unified/premise-challenges.mjs';
import {verifyTransfer} from '../../scripts/unified/transfer-results.mjs';

test('The reference can confirm the front of a separated assembly',()=>{
  for(const v of [true,false]){
    const a=convoy(v);
    assert.equal(a.primary,'confirmed');
    assert.equal(a.held,true);
  }
});
test('A negative edge cannot distinguish two laws with the same visible update',()=>{
  for(const signal of ['local','elsewhere','steady']){
    const [yes,no]=[true,false].map(v=>refusal(signal,v));
    assert(!yes.attempt&&!no.attempt);
    assert.deepEqual(yes.trail,no.trail);
    assert.ok(refusal(signal,true,{insistent:true}).success);
    assert.ok(refusal(signal,false,{insistent:true}).lost);
  }
});
test('An unannounced inversion of the carrier is indistinguishable before contact',()=>{
  for(const loose of [true,false]){
    const [yes,no]=[true,false].map(v=>bearer(v,false,{loose}));
    assert.deepEqual(yes.trail.slice(0,-1),no.trail.slice(0,-1));
    assert.deepEqual(yes.trail.at(-1).forecast,no.trail.at(-1).forecast);
    assert(yes.changed&&no.lost);
    assert(!bearer(true,true,{loose}).nominated);
  }
});

test('Recovery needs its own charge and equality of the full image',()=>{
  const change='recover-state';
  const proof={project:{uses:{observation:change,probe:true,inquiry:true,coupled:{predicted:[[1,1],[2,2]]}}},
    remaining:10,command:{d:7},attempts:[{present:{exhausted:true},beforeChange:{steps:9}}],
    forecasts:[{change,at:[1,1],other:[2,2]}],cost:{spent:{investigations:0,probes:0}}};
  const actual={sameFrame:true,to:[1,1],other:[2,2]};
  const review={reads:[{relation:'response',status:'confirmed',actual}]};
  const applied={cost:{spent:{investigations:1,probes:1}}};
  const event={proof,review,applied};
  verifyTransfer(event);
  actual.sameFrame=false;
  assert.throws(()=>verifyTransfer(event));
  actual.sameFrame=true;
  applied.cost.spent.probes=0;
  assert.throws(()=>verifyTransfer(event));
});
