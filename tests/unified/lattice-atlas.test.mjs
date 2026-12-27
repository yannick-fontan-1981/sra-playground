import assert from 'node:assert/strict';
import test from 'node:test';
import {category,align,totals} from '../../scripts/unified/lattice-atlas.mjs';

test('classification separates changes in level, completion, cost and trajectory',()=>{
  const types=[
    [0,3,3,true,20,'gained'],[0,2,3,true,2,'partial'],[2,1,3,true,0,'lower'],
    [3,1,3,true,-1,'lost'],[0,0,3,true,-2,'shorter'],[1,1,3,true,2,'longer'],
    [1,1,3,false,0,'same'],[3,3,3,true,0,'different']
  ];
  for(const [a,b,total,changed,cost,result]of types)assert.equal(category(a,b,total,changed,cost),result);
  assert.throws(()=>category(1,1,3,false,3));
});
test('the same score and action count across revisions do not establish the same actions',()=>{
  const sample={code:'sample',levels:3,values:[3,3],gestures:[4,4],hashes:['alpha','beta']};
  assert(align(sample,0,sample,0));
  assert(!align(sample,0,sample,1));
  assert.throws(()=>align(sample,0,{...sample,code:'second'},0));
});
test('do not add isolated benefits or treat a local prediction as a gain',()=>{
  const samples=[['both',0,3,3,3],['independent',0,3,0,3],['substitutes',0,3,0,0],
    ['measured',1,1,0,0],['interference',3,1,-2,-2]];
  const r=totals(samples.map(([code,before,after,geometry,alignment])=>({
    code,levels:3,before,after,change:after-before,geometry,alignment,match:true,
    actionsBefore:5,actionsAfter:5,first:1,motionLevels:1,firstImage:true,
    category:category(before,after,3,true,0)
  })));
  assert.equal(r.gained,9);assert.equal(r.lost,2);
  assert.equal(r.beforeFinished,1);assert.equal(r.afterFinished,3);
  assert.equal(r.movement.length,5);assert.equal(r.higher.length,3);
  assert.deepEqual(r.both,['both']);
  assert.deepEqual(r.gainWithoutIndividualDependence,['substitutes']);
});
