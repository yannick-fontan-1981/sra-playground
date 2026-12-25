import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {designs,verify} from '../../scripts/unified/cooperation-audit.mjs';
import {removed,studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {worklist} from '../../scripts/unified/conditional-trials.mjs';

test('the same four roles and sites interventions define both comparisons',()=>{
  const {rolesAndSites:first,pairAndOthers:second}=designs.lessons.tests;
  assert.equal(first[3],second[3]);
  assert.equal(first[0],second[2]);
  assert.deepEqual(removed(first[0]),{method:'omit',terms:['roles','sites']});
  assert.deepEqual(removed(second[1]),{method:'keep',terms:['roles','sites']});
  assert.equal(removed(first[1]),'sites');
  assert.equal(removed(first[2]),'roles');
  for(const k of first.concat(second))assert.equal(studentPolicy(k),first[3]);
});
test('procedure dependencies are checked on the same reached openings',()=>{
  const d=read(evidence+'U80-dependencies.json.gz');
  assert(verify(d).commands>0);
  const f=d.factors.orderAndDelivery;
  assert(f.jointWins>f.commonWins);
  const one=f.perGame.find(t=>t.crossings.some(q=>q.status==='joint'));
  one.crossings[0].common=!one.crossings[0].common;
  assert.throws(()=>verify(d));
});
test('every subsequent reached opening is eligible, including the first blocked one',()=>{
  assert.deepEqual(worklist([{code:'a',cost:[6]},{code:'b',cost:[5,3,0]}]),
    [{code:'b',at:2},{code:'b',at:3}]);
});
