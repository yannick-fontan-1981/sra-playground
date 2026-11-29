import assert from 'node:assert/strict';
import test from 'node:test';
import { agreedMotion, nextMotionProbe, reviseMotion } from '../src/sic/motion-rivals.ts';

test('a single unexpected displacement preserves six distinct alternatives', () => {
  const open=[true,true,true,true];
  const initial=reviseMotion(undefined,0,2,open,'r1');
  assert.equal(initial.maps.length,6);
  assert.equal(agreedMotion(initial,0),2);
  assert.equal(agreedMotion(initial,1),undefined);
  const probe=nextMotionProbe(initial,open);
  assert.notEqual(probe,undefined);
  assert.notEqual(probe,0);
  assert.equal(nextMotionProbe(initial,[false,false,false,false]),undefined);
  assert.equal(nextMotionProbe({...initial,probes:3},open),undefined);
});
test('a stationary return retains blocked destinations and a contrary result cancels inference', () => {
  const open=[true,true,false,true];
  const initial=reviseMotion(undefined,0,-1,open,'r1');
  assert.equal(agreedMotion(initial,0),2);
  assert.equal(reviseMotion(initial,0,1,open,'r1'),initial);
  const inconsistent=reviseMotion(initial,0,1,open,'r2');
  assert.equal(inconsistent.maps.length,0);
  assert.equal(agreedMotion(inconsistent,0),undefined);
  assert.equal(nextMotionProbe(inconsistent,open),undefined);
});
