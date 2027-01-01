import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {inferOrder} from '../../src/gsa/knowledge/common/symbol-neighbors.mjs';
import {clauses,validateLessons,permits} from '../../src/gsa/knowledge/common/extended-lessons.mjs';
import {predictSite,revisit} from '../../src/gsa/knowledge/common/secondary-travel.mjs';
import {combined,contrast} from '../../scripts/unified/transmission/combined.mjs';
import {accepted} from '../../scripts/unified/transmission/incidence.mjs';

const fixture=()=>generation(measure(initialEffort()),'measure');
test('the extended reader cannot receive destination, operation ordering or local transition values',()=>{
  assert.equal(combined.length,accepted.length+2);
  for(const t of [combined,accepted])assert.deepEqual(validateLessons(t),t);
  const extra=combined.find(t=>t.proposition.kind==='continuation');
  for(const kw of [{at:[0,0]},{branch:'hidden'},{id:14},{prediction:{...extra.prediction,delta:1}},
    {proposition:{kind:'continuation',proposal:'west'}}])assert.throws(()=>validateLessons([{...extra,...kw}]));
  assert.throws(()=>clauses([['action','replacement'],['action','replacement']]));
  assert(!permits(contrast.material.lessons)('continuation','free-space'));
  assert(!permits(contrast.extended.lessons)('action','replacement'));
  assert(permits(combined)('continuation','free-space'));
});
test('cyclic adjacency can turn either way regardless of colour names, orientation or thickness',()=>{
  for(const scale of [1,2,3])for(const colors of [[1,5,2,9],[6,2,5,4],[9,2,1,0]]){
    const [a,b,c,d]=colors;
    const source=[[a,a,b],[d,7,b],[d,c,c]];
    const values=source.flatMap(row=>Array(scale).fill(row.flatMap(v=>Array(scale).fill(v)))).flat();
    const box=[0,0,3*scale-1,3*scale-1];
    const infer=examples=>inferOrder(box,values,-1,examples,fixture());
    const forward=infer([[a,b]]),backward=infer([[a,d]]);
    assert.equal(forward.get(b),c);
    assert.equal(backward.get(d),c);
    assert.equal(backward.get(c),b);
    assert.equal(infer([[a,c]]),undefined);
    assert.equal(infer([[a,b],[b,a]]),undefined);
    assert.equal(infer([]),undefined);
    const broken=values.slice();
    broken[0]=7;
    assert.equal(inferOrder(box,broken,-1,[[a,b]],fixture()),undefined);
  }
});
test('observed motion transfers to a different axis and a different extent, then yields to a refusal',()=>{
  const line=(normal,list)=>({normal,tag:'ink/size',line:list});
  const x={pitch:1,motion:{observations:new Map(),revoked:new Set(),lines:new Map([
    ['0,1',line([1,0],['1,1','2,1'])],
    ['5,1',line([0,1],['5,2','5,3','5,4'])]
  ])}};
  const free=permits(combined),constant=permits(contrast.constant.lessons);
  const forecast=(rule)=>predictSite(x,'5,1',rule,{});
  assert.equal(forecast(free),'5,1');
  assert.equal(revisit(x,[0,0],2,[2,1],{},fixture()).observed,2);
  assert.equal(forecast(free),'5,4');
  assert.equal(forecast(constant),'5,3');
  assert.equal(revisit(x,[4,1],4,[5,4],{},fixture()).fixed,null);
  assert.equal(forecast(constant),'5,1');
  assert.equal(revisit(x,[4,1],4,[5,1],{},fixture()).revoked,'5,1');
  assert.equal(forecast(free),'5,1');
});
test('an uncertain association cannot survive contradictory demonstrations under a renamed sign',()=>{
  const edges=[[2,3],[3,4],[4,6],[6,2]];
  const pattern=[2,2,3,6,8,3,6,4,4];
  for(const [u,v]of edges)for(const [a,b]of edges){
    const t=inferOrder([0,0,2,2],pattern,7,[[u,v],[a,b]],fixture());
    assert.equal(t.get(b),edges.find(([z])=>z===b)[1]);
    assert(!inferOrder([0,0,2,2],pattern,7,[[u,v],[b,a]],fixture()));
  }
});
