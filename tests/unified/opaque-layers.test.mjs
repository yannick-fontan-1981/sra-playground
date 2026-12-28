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

import {contour,clearance} from '../../src/gsa/factors/lattice-faces.mjs';
test('only repeated contour samples outside a continuous footprint can extend it',()=>{
  const input={sample:(x,y)=>!x&&!y?0:null,model:{anchors:[[2,2],[6,2]],board:[0,0,8,4],
    sides:[{cells:[[0,0]]}],zoom:1,paper:0}};
  const rows=Array.from({length:5},()=>Array(9).fill(0));
  rows[1][2]=rows[1][6]=7;rows[3][6]=9;
  assert.deepEqual([...contour(input,{rows})],['0,-1']);
  assert.equal(clearance([2,2],input.model.board,[1,2]),0);
});
