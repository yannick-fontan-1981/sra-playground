import test from 'node:test';
import assert from 'node:assert/strict';
import {enquiry,scattered} from '../../src/gsa/factors/burst-inquiry.mjs';

test('coverage never repeats a paid operation even after a random draw of an early rank',()=>{
  const seen=[];
  const r=enquiry({size:12,budget:12,priority:[...Array(12).keys()],random:()=>0,read:i=>{seen.push(i)}});
  assert.equal(r.count,12);assert.equal(new Set(seen).size,12);
  assert.deepEqual(seen.slice(0,4),[0,1,2,3]);
  assert.equal(r.guided,5);
});
test('future answers cannot affect the chosen prefix',()=>{
  function trial(last){
    const seen=[];
    const r=enquiry({size:10,budget:7,style:'adaptive',priority:[...Array(10).keys()],random:n=>n-1,
      read:i=>{seen.push(i);return {distinct:last&&seen.length===3}}});
    return {seen,r};
  }
  const a=trial(true),b=trial(false);
  assert.deepEqual(a.seen,[0,1,9]);assert.deepEqual(a.seen,b.seen.slice(0,3));
  assert.equal(a.r.first,3);assert.equal(b.r.first,undefined);
});
test('a novel control answer can restore the preferred ranking',()=>{
  const seen=[];
  const r=enquiry({size:12,budget:7,priority:[...Array(12).keys()],random:n=>n-1,style:'adaptive',
    read:i=>{seen.push(i);return i===11||i===2?{active:true,signature:i}:{};}});
  assert.deepEqual(seen.slice(0,5),[0,1,11,2,3]);assert.equal(r.resumed,1);
});
test('a repeated answer stops a burst even when every trial has an effect',()=>{
  const seen=[];
  enquiry({size:12,budget:7,priority:[...Array(12).keys()],random:n=>n-1,style:'adaptive',
    read:i=>{seen.push(i);return {active:true,signature:1}}});
  assert.deepEqual(seen.slice(0,5),[0,1,11,2,10]);
});
test('sampling, budget, exhaustion and invalid priorities are explicit',()=>{
  const draw=scattered(4,n=>n-1);
  assert.deepEqual([draw(),draw(),draw(),draw(),draw()],[3,2,1,0,undefined]);
  assert.throws(()=>scattered(1,()=>-1)());
  assert.throws(()=>enquiry({size:2,budget:2,priority:[1,1],read:()=>({})}));
  assert.throws(()=>enquiry({size:-1,budget:2,priority:[]}));
  assert.equal(enquiry({size:1,budget:0,priority:[]}).count,0);
});
