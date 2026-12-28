import test from 'node:test';
import assert from 'node:assert/strict';
import {paintLayers,diffLayers} from '../../src/gsa/factors/opaque-layers.mjs';

const near={owner:'near',depth:2,colors:[4,8]},far={owner:'far',depth:1,colors:[4,7,9,3]};
const options={depth:t=>t.depth,covers:(item,[x])=>item===near&&x<3,
  paint:t=>t.colors.map((c,x)=>({owner:t.owner,c,point:[x,1]}))};
test('screening depends on depth and a contour can hide an earlier sample',()=>{
  const x=paintLayers([far],options).visible,y=paintLayers([near,far],options).visible;
  assert.deepEqual([...y.values()].map(t=>t.c).sort(),[3,4,8]);
  const {changed,hidden,ambiguous}=diffLayers(x,y);
  assert.equal(changed.length,1);assert.equal(ambiguous.length,1);assert.equal(hidden.length,1);
  assert.equal(hidden[0].c,9);
});
test('clipping never deletes an underlying sample from the construction',()=>{
  const clipped=paintLayers([far],{...options,within:([x])=>x<2});
  assert.equal(clipped.outside.length,2);
  assert.equal(paintLayers([far],options).visible.size,4);
});
