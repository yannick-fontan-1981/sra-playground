import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fitCircumstances,estimate} from '../../src/gsa/factors/learn-circumstances.mjs';
import {equalRoles,carriedEdits} from '../../src/gsa/factors/carried-edits.mjs';
import {hits,predict} from '../../scripts/unified/condition-transports.mjs';
const example=(facts,correct)=>({facts,correct});
test('one world repeated many times is still one world',()=>{
  const a=Array(30).fill([example(['red'],true)]),b=[[example([],false)]];
  const single=fitCircumstances([a,b],{minimum:2});
  assert.equal(single.split,undefined);assert(Math.abs(single.p-.5)<1e-10);
  const q=fitCircumstances([a,a,b,b],{minimum:2});
  assert.equal(q.split,'red');assert.equal(q.n,4);
  assert.equal(estimate(q,['red']),1);assert.equal(estimate(q,[]),0);
  assert(Math.abs(estimate(q,['red'],0)-.5)<1e-10);
  assert.equal(fitCircumstances([[],[[]]]),undefined);
  assert.throws(()=>fitCircumstances([[[{facts:[]}]]]));
});
test('compose two circumstances, including a negative condition',()=>{
  const basket=[[example(['read'],true),example(['read','mask'],false),example([],false),example(['mask'],false)]];
  const q=fitCircumstances([basket,basket,basket]);
  assert.equal(estimate(q,['read','mask']),0);
  assert.equal(estimate(q,['read']),1);
  assert.equal(estimate(q,[]),0);
  assert(!('origin' in q));
});
test('two actions carried by a displaced participant have no absolute colour in their conditions',()=>{
  const base=Array.from({length:7},()=>Array(7).fill(0));base[2][2]=2;
  const a=structuredClone(base);a[2][2]=0;a[2][4]=2;
  const b=structuredClone(base);b[3][3]=6;
  const forward=carriedEdits(base,a,b).left;
  assert.equal(forward.length,1);
  assert.equal(forward[0].i,5);assert.equal(forward[0].j,3);
  assert.equal(forward[0].edit,6);assert.equal(forward[0].constant,false);
  const change=f=>f.map(r=>r.map(t=>10-t));
  assert.deepEqual(forward[0].facts,carriedEdits(change(base),change(b),change(a)).right[0].facts);
  assert.deepEqual(equalRoles({a:1,b:1,c:0}),equalRoles({c:6,b:0,a:0}));
  assert(!carriedEdits(base,a));
});
test('independent evaluation excludes related games before fitting',()=>{
  const data=['a','b','c','d','e','f'].map((code,i)=>({code,items:[{labels:[example([],i<3)]}]}));
  const ids=data.map(({code},fold)=>({code,fold,group:fold<2?'x':code,shape:fold===2?'b':code}));
  const {out,models}=predict(data,{depths:[0,1],minSources:1},ids);
  assert.deepEqual(models[0].test,['a','b','c']);
  assert.equal(out[0].items[0].labels[0].scores.all1,0);
  const tied=[{scores:{k:1},correct:true},{scores:{k:1},correct:false}];
  assert.equal(hits(tied,'k',1),.5);assert.equal(hits(tied,'k',2),1);
});
