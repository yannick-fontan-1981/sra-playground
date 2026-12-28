import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize,contrast,names} from '../../src/gsa/factors/scene-order.mjs';
import {fitChoices} from '../../scripts/unified/fit-choices.mjs';
import {alternatives} from '../../scripts/unified/reply-contrasts.mjs';
import {prediction} from '../../scripts/unified/teach-scene-order.mjs';
const matrix=(h,w,f)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>f(x,y)));
let seed=21;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>18)%5;
const compare=(a,b)=>contrast(summarize(a),summarize(b));
test('signs survive a reversal, a rotation, arbitrary relabelling and a common magnification',()=>{
  const transforms=[
    a=>a.toReversed(),
    a=>matrix(a[0].length,a.length,(x,y)=>a[x][y]),
    a=>matrix(a[0].length,a.length,(x,y)=>a[a.length-x-1][y]),
    a=>a.map(q=>q.map(t=>[7,8,0,2,4][t])),
    a=>matrix(a.length*2,a[0].length*2,(x,y)=>a[y>>1][x>>1])
  ];
  for(let i=0;i<20;i++){
    const a=matrix(6+i%5,7+i%3,random),b=matrix(a.length,a[0].length,random);
    const x=compare(a,b),y=compare(b,a);
    for(const [j,n]of x.entries())assert.equal(n&y[j],0);
    for(const f of transforms)assert.deepEqual(compare(f(a),f(b)),x);
  }
});
test('matched comparisons exclude refusals, repeated effects, credits and changes in available actions',()=>{
  const t={w:2,h:2,menu:[1,2,3],frame:'0001'},u={...t,frame:'0010'};
  const after={state:'NOT_FINISHED',won:0,menu:[1,2,3]};
  const fork=(frame,p={})=>({frame,command:{action:2},restored:'x',result:{...after,...p}});
  const a={after,before:{hash:'x'},forks:[fork('1000'),fork('0100',{menu:[1]}),fork('1000'),
    fork('0100',{won:1}),fork('0100',{state:'WIN'}),fork('0001'),fork('0010')]};
  assert.deepEqual(alternatives(t,u,a),[a.forks[0]]);
  assert.deepEqual(alternatives(t,t,a),[]);
  assert.deepEqual(alternatives({...t,credit:true},u,a),[]);
});
test('small portable evidence does not require a full doubling of relative odds',()=>{
  const one={target:0,terms:[[1],[0]]},two={target:1,terms:[[1],[0]]};
  const data=Array(4).fill([...Array(11).fill(one),...Array(9).fill(two)]);
  assert.deepEqual(fitChoices(data,[['fit']]).votes,[]);
  const fitted=fitChoices(data,[['fit']],{unit:1/8});
  assert(fitted.votes[0][1]>0);
  assert.throws(()=>fitChoices(data,[['fit']],{unit:0}));
  assert.equal(prediction([{terms:[names.map(()=>0),names.map(()=>0)]}],[]).rank,.5);
});

import {ProgressSigns,align} from '../../src/gsa/factors/progress-signs.mjs';
test('inherited context has no orientation until a success is recorded',()=>{
  const h=new ProgressSigns();
  const base=names.map(g=>g.map(()=>0)),larger=base.map(t=>t.slice());
  larger[1][2]=4;
  const pair=[contrast(larger,base),contrast(base,larger)],none=[names.map(()=>0),names.map(()=>0)];
  assert.deepEqual(align(pair,h.agreement()),none);
  h.credit(base,larger);
  assert.deepEqual(align(pair,h.recent),pair);
  assert.deepEqual(align(pair,h.agreement(2,true)),none);
  h.credit(base,larger);
  assert.deepEqual(align(pair,h.agreement(2,true)),pair);
  h.credit(larger,base);
  assert.deepEqual(align(pair,h.agreement(2,true)),none);
  assert.deepEqual(align(pair,h.agreement()),pair);
  assert.deepEqual(align(pair,h.recent),pair.toReversed());
  h.credit(larger,base);
  assert.deepEqual(align(pair,h.agreement()),none);
  assert.equal(h.wins,4);
});
test('unavailable comparisons cannot be promoted by a majority',()=>{
  const h=new ProgressSigns();
  const nothing=names.map(g=>g.map(()=>null)),known=names.map(g=>g.map(()=>1));
  h.credit(known,nothing);
  h.credit(nothing,known);
  assert.deepEqual(h.agreement(),[names.map(()=>0),names.map(()=>0)]);
});
