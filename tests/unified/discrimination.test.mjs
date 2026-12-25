import test from 'node:test';
import assert from 'node:assert/strict';
import {choices} from '../../scripts/unified/independent-probes.mjs';
import {compare,contrast,terms as effects} from '../../scripts/unified/forecast-appraisal.mjs';
import {discriminationFor,prepare} from '../../scripts/unified/teach-discrimination.mjs';
import {compress,conditioned,revise,checkComparisons} from '../../src/gsa/factors/discrimination.mjs';
import {terms} from '../../src/gsa/factors/conditions.mjs';

const directions={menu:[1,2,3,4,5,6],d:2};
test('the independent control contains no future move and excludes the last direction',()=>{
  const list=choices(directions,{d:3});
  assert.deepEqual(list.map(t=>t.action),[1,4]);
  assert.deepEqual(choices({...directions,d:5},{d:3}),[]);
});
test('the click control excludes the two used objects and offers a comparable peer',()=>{
  const frame=Array.from({length:12},(_,y)=>Array.from({length:20},(_,x)=>
    y===5&&[3,8,13,17].includes(x)?1:0).join('')).join('');
  const list=choices({menu:[6],d:6,w:20,frame,xy:[8,5]},{d:6,xy:[3,5]});
  assert.deepEqual(list.map(t=>t.point.x).sort((a,b)=>a-b),[13,17]);
  assert(list.every(t=>t.distance>=0&&t.point.y===5));
});
test('a compact rule transmits only terms capable of distinguishing two commands',()=>{
  const weights=discriminationFor('VC33');
  assert.equal(checkComparisons(weights),weights);
  assert.throws(()=>checkComparisons([{term:'operation',weight:1}]));
  assert.throws(()=>checkComparisons([{term:'command',weight:2,code:'VC33'}]));
  const z=terms.map(()=>0);
  assert.equal(compress(z),null);
  for(const p of [0,.01,.4,.5,.8,1]){
    assert.equal(revise(p,conditioned(weights,null)),p);
    assert(revise(p,1)<=1&&revise(p,0)>=0);
    assert(revise(p,1)>=p&&revise(p,0)<=p);
  }
  z[terms.indexOf('command')]=1;
  const r=conditioned([{term:'command',weight:4}],compress(z));
  assert(r>.5&&r<1);
});
test('physical instruction is independent of which action the teacher chose',()=>{
  const a={truth:1,indices:[1,2,4],v:[[10000,0,0,0,0,0]]};
  const b={truth:0,indices:[8,16,32],v:[null]};
  const make=(a,b)=>prepare({source:[{a,b,separate:1,both:false}]});
  assert.deepEqual(make(a,b),make(b,a));
});
test('paired future comparisons respect reversal, certainty and missing channels',()=>{
  const tree={test:effects[0],then:{belief:.8},else:{belief:.3}};
  assert.equal(compare(tree,[1],[0]),contrast(tree,[1,0]));
  assert.equal(compare(tree,[1],[0]),-compare(tree,[0],[1]));
  assert.equal(compare(tree,[null],[1]),0);
  assert.equal(compare(tree,[.6],[.6]),0);
});
