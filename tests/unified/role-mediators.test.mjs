import assert from 'node:assert/strict';
import test from 'node:test';
import {anchor,wire} from '../../src/gsa/factors/possible-intermediaries.mjs';
import {splitRoles,correspondence,demand,mediate,mapRoles,conditions} from '../../src/gsa/factors/role-mediators.mjs';
const receiver=(formula,law,values)=>anchor(wire({formula,from:'x',to:'y',method:'revise'},2),{values,rules:[law]});
test('a common context and a different interpretation can be jointly necessary',()=>{
  const h=receiver('order',{events:[{needs:[2,3],add:[9],required:true}]},[[1],[2,3]]);
  const pair=[[1],[]],offers=[...mediate(demand(h),pair)];
  const q=offers.find(b=>b.entries[0][1]===2&&b.background.includes(3)&&b.background.length===1);
  assert(q);
  assert.deepEqual(conditions(h,pair,q),{literal:'same',names:'same',context:'same',joint:'distinct'});
});
test('a name absent from the original assignment is never silently passed through',()=>{
  const q=correspondence(splitRoles([[4,2,3],[2,3]]),splitRoles([[1,2,3],[2,3]]));
  assert.equal(q.cost,1);assert.deepEqual(mapRoles([4,2],q),[1,2]);
  assert.equal(mapRoles([4,7],q),undefined);
  assert.equal(correspondence(splitRoles([[1,2],[]]),splitRoles([[1],[]])),undefined);
});
test('minimal changes and tied correspondences are both exposed',()=>{
  const a=splitRoles([[1,2,3],[3]]),b=splitRoles([[4,5,3,6],[3,6]]);
  const m=correspondence(a,b);assert.equal(m.renamed,2);assert.equal(m.multiplicity,2);
  assert.deepEqual(m.background,[6]);assert.equal(new Set(m.entries.map(t=>t[1])).size,3);
});
test('a constant or inaccessible consequence creates no invented question',()=>{
  const r=receiver('intersection',{sets:[[]]},[[1,2,3],[]]);
  assert.equal(demand(r).total,0);assert.throws(()=>demand(r,2));
  assert.deepEqual([...mediate(demand(r),[[1],[1]])],[]);
});
