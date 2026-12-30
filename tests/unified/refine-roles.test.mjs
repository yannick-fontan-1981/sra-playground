import {test} from 'node:test';
import assert from 'node:assert/strict';
import {equivalences,ordering,splitOrder,refine} from '../../src/gsa/factors/refine-roles.mjs';
import {factors,dimensions} from '../../src/gsa/factors/recipient-model.mjs';
import {capacity} from '../../src/gsa/factors/recipient-relations.mjs';
import {hit} from '../../scripts/unified/rank-recipients.mjs';
const a={kind:'point.move',base:[2],end:[1],change:[2]};
const b={...a,end:[3]};
const candidates=[a,b,{...a,base:[4]},a];
test('a numerical tie across different explanations remains undecided',()=>{
  const g=equivalences(candidates);assert.equal(g.length,2);
  const ranks=ordering(g,new Float64Array(dimensions));
  const s=splitOrder(g[0],ranks[0],()=>{throw Error('unreachable')});
  assert.deepEqual(s,[{ahead:0,tied:4},{ahead:0,tied:4},{ahead:0,tied:4}]);
});
test('a new distinction cannot outrank a stronger different class, even with a large coefficient',()=>{
  const base=new Float64Array(dimensions);base[factors(b,'observed')[0]]=1;
  const g=equivalences(candidates),ranks=ordering(g,base);
  const extra=new Float64Array(capacity);extra[dimensions+1]=10;
  const v=refine(candidates,[[1],[],[],[]],g,ranks,extra);
  assert.deepEqual(v,[{ahead:1,tied:1},{ahead:0,tied:1},{ahead:2,tied:2},{ahead:2,tied:2}]);
  for(let k=1;k<=4;k++)assert.equal(v.reduce((s,t)=>s+hit(t,k),0),k);
  assert.deepEqual(refine(candidates,[[],[],[],[]],g,ranks,extra).map(t=>t.tied),[3,1,3,3]);
});
