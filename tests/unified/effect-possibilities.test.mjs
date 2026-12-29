import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alternatives,EffectPossibilities} from '../../src/gsa/factors/effect-possibilities.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {edition} from '../../src/gsa/factors/editions.mjs';
const scene=scan(Array.from({length:12},(_,y)=>Array.from({length:20},(_,x)=>
  1+Number(y>3&&y<8&&x>3&&x<8)+2*Number(x>11&&x<15&&y>1&&y<10))));
const proof=()=>({quantity:'changed',cell:3,values:[4,8,16,null],projections:[{value:16},{value:4},{value:20}]});
const c={d:2};
test('hold out the fourth cell, deduplicate physical answers and bound the projections',()=>{
  const {generated,list}=alternatives(scene,c,proof());
  assert.equal(new Set(list.map(t=>t.value)).size,list.length);
  assert(generated>list.length);
  assert(list.every(t=>Number.isSafeInteger(t.value)&&t.value>=0&&t.value<=240));
  for(const v of [0,4,8,16,20,24,32])assert(list.some(t=>t.value===v));
  assert.equal(list[0].value,16);
});
test('a decision only learns from preceding commands and is graded at most once',()=>{
  const a=new EffectPossibilities(),p=proof();
  const prediction=a.propose(scene,c,p);
  for(let n=0;n<6;n++)a.record(scene,c,{changed:32});
  a.assess(p,32);a.assess(p,16);
  const next=proof(),q=a.propose(scene,c,next);
  a.assess(next,32);
  assert.equal(prediction.value,16);
  assert.equal(q.value,32);
  assert.equal(a.counts.improved,1);
  assert.equal(a.counts.measured,2);
  assert.equal(a.counts.newIncluded,2);
  assert.equal(a.counts.hit,1);
  assert.equal(a.counts.inherited,0);
});
test('transitions are local, conditional and censored outcomes do not count as zero',()=>{
  const a=new EffectPossibilities();
  for(let n=0;n<10;n++)a.record(scene,{d:1},{changed:32});
  const p=proof();
  assert.equal(a.propose(scene,c,p).value,16);
  a.assess(p,undefined);
  assert.equal(a.counts.measured,0);assert.equal(a.counts.ungraded,1);
});
test('isolating the projection experiment leaves earlier editions unchanged',()=>{
  assert(!edition('factoredpartialunits').possibilities);
  assert(edition('factoredpossibilities').possibilities);
});
