import assert from 'node:assert/strict';
import {test} from 'node:test';
import {opening,partition,invariants} from '../../src/gsa/factors/lift-conditions.mjs';
import {certificate} from '../../scripts/unified/invariant-contrasts.mjs';

const entry=(r,answers=[true,false],price=1)=>({contexts:Array.isArray(r)?r:[r],answers,price});
test('every separate partition keeps all its minimal opportunities',()=>{
  const past=[{x:1,y:1,z:0},{x:1,y:1,z:1}];
  const open=opening(past,[entry({x:2,y:2},[0,1,1]),entry({x:1,y:2},[1,0,0]),
    entry({x:2,y:1},[0,1,1]),entry({x:2,y:2},[1,1,0]),entry({x:2,y:1},[true,false,false],0)]);
  assert.equal(open.status,'widen');
  assert.deepEqual(open.results.map(t=>t.changes.length),[1,1,2]);
  assert.deepEqual(open.results[0].best,[4]);
  assert.equal(open.results[0].pairs,2);
  assert.equal(partition([1,2,1,2]).pairs,4);
  assert.equal(partition([1,2,1,2]).id,partition(['a','b','a','b']).id);
  assert.equal(partition([0,0]),null);
  assert.deepEqual(invariants(past),[['x',1],['y',1]]);
});
test('an intermediate departure is not erased at arrival',()=>{
  const past=[{x:1,y:1}];
  const one=opening(past,[entry([{x:2,y:1},...past]),entry({x:2,y:2})]);
  assert.deepEqual(one.results[0].release,[['x']]);
  const both=opening(past,[entry({x:2,y:2})]);
  assert.deepEqual(both.results[0].release,[['x','y']]);
  assert.equal(opening(past,[entry({x:1})]).status,'unmeasured');
  assert.equal(opening(past,[entry({x:1,y:1},[0,undefined])]).status,'unmeasured');
  assert.equal(opening(past,[entry(past,[1,1])]).status,'no distinction');
  assert.equal(opening(past,[entry(past)]).status,'ready');
  assert.equal(opening(past,[entry(past),entry(past)],{limit:1}).status,'incomplete');
  assert.throws(()=>opening(past,[entry([],[],1)]));
  assert.throws(()=>opening(past,[entry(past,[],-1)]));
});
test('a collection of possible contexts separates only with simultaneous changes',()=>{
  const a={x:0,y:0};
  const proof=certificate([a],[{x:1,y:1}],[{x:1,y:0},{x:0,y:1}]);
  assert.equal(proof.n,2);assert.equal(proof.raw,2);
  assert.equal(certificate([a],[]).n,null);
});
