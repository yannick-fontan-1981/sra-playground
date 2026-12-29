import test from 'node:test';
import assert from 'node:assert/strict';
import {projection,update,summarize,pool,validated,rank,direction} from '../../src/gsa/factors/paired-preferences.mjs';
import {predict,compare} from '../../scripts/unified/teach-paired-preferences.mjs';

const a={mask:1,values:[3],value:2};
const b={mask:1,values:[2],value:0};
const row=()=>summarize([[[a,b]]]);
test('every transferred comparison has multiple independent sources',()=>{
  assert.deepEqual(pool([row()]),[]);
  assert.deepEqual(pool([row(),row()]),pool([summarize([Array(100).fill([a,b])]),row()]));
  assert.throws(()=>validated([['change:0:0',0,1]]));
  assert.throws(()=>validated([['target:1:0',0,2]]));
  assert.throws(()=>validated([['credit:1:99',0,2]]));
});
test('a larger difference is comparable across scale and reversal changes the sign',()=>{
  const t=validated(pool([row(),row()]));
  const f=direction(t,projection(a,b),'credit');
  const back=direction(t,projection({...b,values:[27]},{...a,values:[70]}),'credit');
  assert(f.score>0);assert.equal(f.score,-back.score);
  assert.equal(rank([a,{...b,values:[null]}],t).terms,0);
  assert.equal(rank([a,b],t).rows[0].safety,0);
});
test('the online comparison is counted once when it refines a broader claim',()=>{
  const t=validated(pool([row(),row()]));
  const live=new Map();update(live,{...a,value:0},{...b,value:2});
  const r=direction(t,projection(a,b),'change',{live});
  assert.equal(r.local,1);assert(r.conflict>0);assert(r.score<0);
  assert(Math.abs(r.score+1/6)<1e-10);
  assert.equal(direction(undefined,projection(a,b),'credit',{live}).score,-.5);
});
test('effect and credit can disagree, labels and insertion order cannot change predictions',()=>{
  const t=validated(pool([row(),row()]));
  const p=predict([a,b],t);
  assert.deepEqual(p,predict([{...a,value:-1},{...b,value:2}],t));
  const reversed=predict([b,a],t);
  for(const k of Object.keys(p))assert.deepEqual(p[k],reversed[k].reverse());
  const cases=summarize([[[{...a,value:1},{...b,value:2}]]]);
  const c=rank([a,b],validated(pool([cases,cases]))).rows[0];
  assert.equal(c.change,0);assert(c.credit<0);
});
test('a tie with a losing candidate receives partial credit and is never called exact',()=>{
  const t={terminal:0,finishes:0,complete:0,highest:0,top:0};
  compare(t,[0,1,2],[0,.2,.2]);
  assert.equal(t.finishes,.5);assert.equal(t.complete,0);assert.equal(t.top,0);
});
