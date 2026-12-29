import test from 'node:test';
import assert from 'node:assert/strict';
import {teachLinks,mergeLinks,checkLinks,contingency} from '../../src/gsa/factors/conditional-links.mjs';
import {opening,twoSteps} from '../../scripts/unified/teach-conditional-links.mjs';
import {coverage} from '../../scripts/unified/comparison-reach.mjs';

const item=(x,value)=>({mask:2,values:[x],value});
const set=y=>[item(0,1-y),item(1,y),item(2,y)];
const anchor=item(5),rest=[item(-1),item(3)];
const source=teachLinks([[set(0),set(1)]]),links=checkLinks(mergeLinks([source,source]));
test('the same donor must supply both responses, then a second donor is required',()=>{
  assert.deepEqual(mergeLinks([teachLinks([[set(0)]]),teachLinks([[set(1)]])]),[]);
  assert.deepEqual(mergeLinks([source]),[]);
  assert.throws(()=>checkLinks([['change:0:1:4',2500,500,1]]));
  assert.throws(()=>checkLinks([['change:0:1:1',5000,500,2]]));
});
test('a paid response can reverse the ranking but cannot move the prior in expectation',()=>{
  const base=[.5,.5],v=contingency(links,rest,base,anchor);
  assert(v.terms>0);assert(v.gain>0);
  assert(v.changed[1]>v.changed[0]);assert(v.same[1]<v.same[0]);
  for(const [i,x]of base.entries())
    assert(Math.abs(v.chance*v.changed[i]+(1-v.chance)*v.same[i]-x)<1e-9);
  assert.equal(contingency(links,[rest[1]],[.5],anchor).gain,0);
  assert.equal(contingency(new Map(),rest,base,anchor).gain,0);
});
test('a trial is selected without its realized outcome and the first success stops the pair',()=>{
  const x=opening(set(0),undefined,new Map(),links);
  assert.deepEqual(x,opening(set(1),undefined,new Map(),links));
  const t=twoSteps(x,[2,2,2],true,true);
  assert.equal(t.tests,1);assert.equal(t.finish,1);assert.equal(t.revised,0);
  const y=twoSteps(x,[-1,-1,-1],false,true);
  assert.equal(y.tests,1);assert.equal(y.losing,1);
});
test('candidate exposure is counted separately from a real comparison and a replacement',()=>{
  const decisions=[{source:'v1:frame:x',modeling:{question:{relation:'a',alternatives:40}}},
    {source:'v2:frame:x',modeling:{question:{relation:'b',responseChoice:{alternatives:1,switched:true}}}}];
  const {total,byRelation}=coverage(decisions,[{level:1,action:1},{level:1,action:2}],1);
  assert.equal(total.registered,1);assert.equal(total.compared,1);
  assert.equal(total.switched,1);assert.equal(total.again,1);
  assert.equal(byRelation.a.compared,0);assert.equal(byRelation.b.alternativeWin,1);
});
