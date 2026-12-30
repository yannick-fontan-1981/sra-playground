import test from 'node:test';
import assert from 'node:assert/strict';
import {Relevance,explain} from '../../src/gsa/factors/predictive-relevance.mjs';
import {ResponseContext} from '../../src/gsa/factors/response-context.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {predictions} from '../../scripts/unified/response-relevance.mjs';

const xor=Array.from({length:64},(_,i)=>({facts:{a:i%2,b:(i>>1)%2},yes:!!((i%2)^((i>>1)%2))}));
const offers=xor.slice(0,4).map(t=>t.facts);
test('two individually useless relations predict an outcome together',()=>{
  const low=explain(xor,offers,{mixed:0}),high=explain(xor,offers);
  assert.deepEqual(low.score,[.5,.5,.5,.5]);
  assert(high.score[1]>.9&&high.score[3]<.1);
  assert.deepEqual(high.premise,['a','b']);
  assert(high.advantage>15);
  const rev=explain(xor.toReversed(),offers.toReversed()).score.toReversed();
  assert(rev.every((t,i)=>Math.abs(t-high.score[i])<1e-10));
});
test('copying a feature earns no extra weight and unseen values return to their parent',()=>{
  const copy=q=>({...q,z:q.b});
  const a=explain(xor,offers),b=explain(xor.map(t=>({...t,facts:copy(t.facts)})),offers.map(copy));
  assert.deepEqual(a.score,b.score);
  assert.equal(a.alternatives,b.alternatives);
  assert.equal(explain(xor,[{a:9,b:7}]).score[0],.5);
  assert.throws(()=>new Relevance({window:-1}));
  assert.throws(()=>explain(xor,offers,{prior:0}));
});
const world=x=>{
  const a=Array.from({length:12},()=>Array(16).fill(0));
  a[3][x]=2;a[8][5]=3;a[8][9]=3;
  return scan(a);
};
const click=(x,y=3)=>({d:6,p:[x,y]});
test('a silent attempt does not erase the last active landmark, a return severs it',()=>{
  const c=new ResponseContext(),s=world(2),t=world(5);
  c.observe(s,click(2),true,false);
  const p=c.values(t,click(5,8));
  assert.equal(p['moved/distance'],5);
  c.observe(t,click(9,8),false,false);
  const q=c.values(t,click(5,8));
  assert.equal(q['moved/distance'],5);
  assert.notEqual(q['active/offset'],q['previous/offset']);
  c.interrupt();
  assert.equal(c.memory.rows.length,2);
  assert.equal(c.values(t,click(5,8))['moved/distance'],undefined);
  c.observe(t,click(5),true,true);
  assert.equal(c.previous,undefined);
});
test('scoring never registers a response or uses the reference channel',()=>{
  const c=new ResponseContext({window:4}),s=world(3);
  for(let i=0;i<8;i++)c.observe(s,click(3),!!(i%2),false);
  assert.equal(c.memory.rows.length,4);
  const before=structuredClone(c.memory.rows);
  const q=predictions(c,s,[{d:1},click(3),click(4)]);
  assert.deepEqual(q.choices,[click(3),click(4)]);
  assert.deepEqual(c.memory.rows,before);
  assert.deepEqual(predictions(c,s,[{d:2},{d:5}]).choices,[{d:2}]);
});
