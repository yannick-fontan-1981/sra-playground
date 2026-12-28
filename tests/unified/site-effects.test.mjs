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
