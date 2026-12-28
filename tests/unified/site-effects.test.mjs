import assert from 'node:assert/strict';
import test from 'node:test';
import {siteTransition,AttributeStudy} from '../../src/gsa/factors/site-effects.mjs';

test('passage uses the travelled segment, not a chord across an indirect arrival',()=>{
  const a=[0,0],b=[4,0],p=[2,0];
  assert.equal(siteTransition(p,a,b).through,true);
  assert.equal(siteTransition(p,a,[1,0],b).through,false);
  assert.equal(siteTransition(p,a,p,b).through,true);
  assert.equal(siteTransition(p,a,p).through,false);
  assert.equal(siteTransition(p,p,b).through,false);
});
test('entry does not demonstrate carriage, passage or a lasting support',()=>{
  const study=new AttributeStudy(),p=[0,2],a=[0,0],b=[0,4];
  const x=study.observe(siteTransition(p,a,p),{previous:0,current:3,attribute:3,ref:0});
  assert(x.live.includes('contact'));assert(!x.live.includes('passage'));assert(!x.persistence);
  const y=study.observe(siteTransition(p,p,b),{previous:3,current:3,attribute:3,ref:1});
  assert.equal(y.acquired,null);assert.equal(y.persistence,false);
  const z=study.observe(siteTransition(p,a,b),{previous:0,current:0,attribute:3,ref:2});
  assert(z.removed.includes('contact'));assert(z.live.includes('entry'));
});

import {siteMeasurement} from '../../src/gsa/factors/site-effects.mjs';
test('a reset can hide an effect but a single transient cannot establish it',()=>{
  const patch=[[1,1,1],[1,1,1],[1,1,1]];
  const field={r:1,mask:[0,1,2,3,4,5],cells:new Map([['s',{p:[1,1]}]]),stationary:new Map(),
    base:0,inks:new Set([1,2]),law:{paint:{k:'s',ink:2}}};
  const measure=film=>siteMeasurement(field,new Map([['o',[1,0]]]),{origin:'o',end:'s'},
    new Map([['s',[2,0]]]),undefined,film,false);
  assert.equal(measure([patch]),undefined);
  assert.equal(measure([patch,patch]).current,1);
});
