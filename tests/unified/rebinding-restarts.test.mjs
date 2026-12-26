import test from 'node:test';
import assert from 'node:assert/strict';
import {prefix,restarts} from '../../scripts/unified/rebinding-restarts.mjs';

test('uniform prefixes include early successes and keep the command-specific map',()=>{
  // Only the first command fills the first channel. The second channel
  // starts full and the other command empties it permanently.
  const scene={capacity:[1,1],initial:[0,1],channel:0,
    controls:[[[0]],[[0]]],assignment:[[0,1],[1,0]]};
  assert.deepEqual(prefix(scene),[0,.5,.5]);
  const reversed={...scene,assignment:scene.assignment.slice().reverse()};
  assert.deepEqual(prefix(reversed),[0,.5,.5]);
});
test('a restart and its next sample cost separate moves',()=>{
  const cdf=[0,.5,.5];
  assert.deepEqual(restarts(cdf,0),{single:0,exhausted:0,optimistic:0});
  assert.deepEqual(restarts(cdf,2),{single:.5,exhausted:.5,optimistic:.5});
  assert.deepEqual(restarts(cdf,3),{single:.5,exhausted:.5,optimistic:.75});
  assert.deepEqual(restarts(cdf,4),{single:.5,exhausted:.75,optimistic:.75});
  assert.deepEqual(restarts(cdf,5),{single:.5,exhausted:.75,optimistic:.875});
  assert.throws(()=>restarts([0,.5,.1],4));
});
test('a required pair cannot be won by repeated single clicks',()=>{
  const cdf=prefix({capacity:[1,1],initial:[0,0],channel:0,controls:[[[0]],[[1]]]});
  assert.deepEqual(cdf,[0,0,1]);
  assert.equal(restarts(cdf,1).optimistic,0);
  assert.equal(restarts(cdf,2).optimistic,1);
});
