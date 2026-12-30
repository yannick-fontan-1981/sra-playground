import test from 'node:test';
import assert from 'node:assert/strict';
import {generator,permutation,compile} from '../../scripts/unified/swap-contexts.mjs';

test('a matched context test preserves the exact expectation even with singleton blocks',()=>{
  const items=[{fold:0,code:'x',depth:1,family:'a',own:1,scores:[1,0]},
    {fold:0,code:'y',depth:1,family:'a',own:1,scores:[0,1]},
    {fold:1,code:'z',depth:1,family:'a',own:.5,scores:[0,0,.5]}];
  const settings={draws:1024,seed:132};
  const a=permutation(items,'matched',settings);
  assert.equal(a.counts.expected,1.5);
  assert.equal(a.counts.observed,2.5);assert.equal(a.counts.effective,2);
  assert(a.scores.every(t=>t===.5||t===2.5));
  assert(Math.abs(a.counts.sampled-1.5)<.12);
  assert.deepEqual(a,permutation(items,'matched',settings));
  const b=permutation(items,'universe',settings);
  assert.equal(b.counts.effective,0);assert.equal(b.counts.atLeast,1024);
  assert.throws(()=>permutation(items,'winner',settings));
});
test('a context swap changes only a gated vote',()=>{
  const rows=[{prior:{sweep:['bright','current','prior/point']}},{prior:{sweep:['current','prior/point']}}];
  const c=compile(rows,'prior',fs=>Number(fs.includes('bright')),
    new Map([['bright',{f:'current',low:0,high:-2}]]));
  assert.equal(c.family,'point');
  assert.deepEqual(c.parent,[0]);
  assert.deepEqual(c.choice(c.own),[1]);
  assert.deepEqual(c.choice(new Set()),[0]);
  assert.deepEqual(c.choice(c.own,'current'),[0]);
});
test('control generator is bounded and seeded',()=>{
  const a=generator(99),b=generator(99);
  for(let i=1;i<100;i++){
    const v=a(i);assert.equal(v,b(i));
    assert(Number.isInteger(v)&&v>=0&&v<i);
  }
  assert.throws(()=>a(0));assert.throws(()=>generator(-1));
});
