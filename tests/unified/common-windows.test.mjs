import {test} from 'node:test';
import assert from 'node:assert/strict';
import {releaseWindows} from '../../src/gsa/knowledge/common/release-windows.mjs';
import {recover} from '../../src/gsa/knowledge/common/claim-budget.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const yes={assess:()=>true};
const plan=()=>({jobs:['a','b','a','a','a'].map((domain,i)=>({domain,facts:{same:i!==3}})),
  observed:[{index:0,duration:2,signal:false}],open:[1,2],last:0,durations:[2],spent:[0]});
test('separate measured delay, inherited delay, lower bound and abstention',()=>{
  const p=plan();
  const durations=(mode,prior=[1,1,1])=>releaseWindows(p,p.open,prior,mode,yes)?.duration.slice(1,3);
  assert.deepEqual(durations('global'),undefined);
  assert.deepEqual(durations('combined'),[1,2]);
  assert.deepEqual(durations('lower'),[1,1]);
  assert.deepEqual(durations('measured',[1,2,1]),[1,2]);
  assert.deepEqual(durations('inherited',[1,2,1]),[2,1]);
  assert.deepEqual(durations('combined',[1,2,1]),[2,2]);
  assert.deepEqual(releaseWindows(p,p.open,[],'combined',{assess:()=>false}),{cut:true});
  assert.throws(()=>durations('guaranteed'));
});
test('conflicting delays retain their support and can be bound more narrowly',()=>{
  const p=plan();
  p.observed.push({index:3,duration:1});
  const windows=()=>releaseWindows(p,p.open,[],'combined',yes).windows;
  assert.deepEqual(windows()[2],{lower:2,upper:2,source:'setting',witnesses:2});
  assert.equal(windows()[1].upper,null);
  p.observed.push({index:4,duration:1});
  assert.deepEqual(windows()[2],{lower:1,upper:2,source:'conflict',witnesses:3});
});
test('reinstatement pays for undo and the reopened payment, even at the deadline',()=>{
  const r={id:'claim',relation:plan()};
  const tryAt=(remaining,mode,menu=[7])=>recover([r],{remaining,cost:yes,menu},mode);
  assert.deepEqual(tryAt(6,'combined').offers[0].steps,[{d:7}]);
  assert.equal(tryAt(5,'combined').offers.length,0);
  assert.equal(tryAt(6,'combined',[]).offers.length,0);
  assert.equal(tryAt(6,'withheld').offers.length,0);
  assert.equal(tryAt(6,'withheld').attempts[0].clock.windows[2].lower,2);
  assert.equal(tryAt(6,'global').offers.length,0);
  assert.equal(tryAt(7,'global').offers.length,1);
});
test('unpriced release does not imply capacity, menu or temporal certainty',async()=>{
  const {createCommon}=await detached('acquisition');
  assert.throws(()=>createCommon({timing:true}));
  const r={id:'claim',relation:{...plan(),spent:[0,1,2]}};
  const c=recover([r],{remaining:20,cost:yes,menu:[7]},'combined');
  assert.equal(c.lack,'cannot-reinstate');
});
