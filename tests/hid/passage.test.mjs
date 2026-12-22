import test from 'node:test';
import assert from 'node:assert/strict';
import { passageReview, passageRoute } from '../../src/gsa/paired-passage.mjs';

// Two disconnected groups. Moving onto either end of a bridge may
// transport the actor to the other group in the same action.
const a=[0,0], b=[1,2], c=[10,10], d=[12,11], goal=[2,0];
const scene={sites:[a,b,c,d,goal],anchor:a,marks:[d],pair:[b,c],offset:[1,2],goal,
  locate:f=>f.position,invitations:f=>f.offered};
const first={step:1,click:b,frame:{position:c,offered:[d]}};
const collect={step:2,click:d,frame:{position:d,offered:[c]}};
const back={step:3,click:c,frame:{position:b,offered:[a,goal]}};

test('transport consumes one click and planning retains collected items across the return',()=>{
  assert.equal(passageRoute(scene,'blocked').status,'no-route-in-model');
  assert.equal(passageRoute(scene,'ordinary').status,'no-route-in-model');
  assert.deepEqual(passageRoute(scene,'linked').path,[b,d,c,goal]);
  assert(!passageReview(scene,[first]).reciprocal);
  assert(passageReview(scene,[first,collect,back]).reciprocal);
});

test('appearance alone, a missing actor or the wrong invitations do not establish transport',()=>{
  assert.equal(passageReview(scene,[]).reciprocal,false);
  for (const [position,offered,verdict] of [[b,[a],'ordinary'],[null,[d],'unknown'],[c,[a],'unresolved']]) {
    const result=passageReview(scene,[{...first,frame:{position,offered}}]);
    assert.equal(result.evidence[0].verdict,verdict);
    assert(!result.reciprocal);
  }
});
