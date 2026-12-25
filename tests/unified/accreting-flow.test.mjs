import test from 'node:test';
import assert from 'node:assert/strict';
import {schematic,diffuse,move} from '../../src/gsa/flow-network.mjs';
import {design} from '../../src/gsa/flow-design.mjs';

function field(){
  const w=11,fixed=Array(w*w).fill(7);
  fixed.fill(2,-w);
  const cups=[2,8].map(x=>{
    const h=8*w+x;
    return {hole:h,d:w,mask:[h-1,h+1,h+w-1,h+w,h+w+1]};
  });
  const legal=new Set(Array.from({length:7},(_,j)=>4*w+j));
  const bar={mask:[0,1,2,3,4],legal};
  return schematic({w,fixed,wall:2,seeds:[w+5],cups,bodies:[bar],s:{pos:[4*w],focus:0}});
}
test('outputs are one cell beyond each edge and continue in the incident direction',()=>{
  const m=field();
  const r=diffuse(m,{pos:[47]},true);
  assert.deepEqual(r.snapshots[5].newCells,[35,41]);
  assert.deepEqual(r.snapshots[6].newCells,[46,52]);
  assert.equal(r.caught,3);
  assert.equal(r.won,true);
});
test('a free discharge is not a capture and a minimal adjustment includes the release',()=>{
  const m=field();
  assert.equal(diffuse(m,m.s).leaks,1);
  assert.equal(design(m,3),undefined);
  const p=design(m,4);
  assert.deepEqual(p.path,[{d:4},{d:4},{d:4},{release:true}]);
  assert.equal(move(m,m.s,{d:3}),m.s);
  m.rejected=new Set([String.fromCharCode(47)]);
  assert.equal(design(m,6),undefined);
});
test('the footprint is a union and overlapping components keep their identities',()=>{
  const m=field();
  m.bodies=[{mask:[0,1,2]},{mask:[0,1,2]}];
  const s={pos:[47,49],focus:0};
  assert.ok(diffuse(m,s).won);
  assert.equal(move(m,s,{q:51}).focus,1);
  assert.equal(move(m,s,{q:49}).focus,0);
  m.bodies[1]={mask:[0,11,12],gap:1,corner:true};
  assert.deepEqual(diffuse(m,s).unsupported,['mixed-contact']);
});
test('a carried cap emits a distinct front, not an immediate vertical stretch',()=>{
  const m=field();
  m.bodies[0].source=1;
  const z=diffuse(m,{pos:[47]},true);
  assert.deepEqual(z.snapshots[0].newCells,[16,59]);
  assert.ok(z.leaks>0);
  assert.equal(z.won,false);
});
test('an elbow turns its front and allows perpendicular traffic on an old trace',()=>{
  const m=field();
  m.bodies=[{mask:[1,11,12],corner:true,gap:0}];
  m.seeds.push(13);
  const z=diffuse(m,{pos:[38]},true);
  assert.equal(z.turns,1);
  assert.ok(z.crossings);
  assert.ok(z.snapshots.some(t=>t.newCells.includes(34)));
  assert.equal(z.snapshots.flatMap(t=>t.newCells).filter(q=>q===35).length,1);
});
test('a return to editing preserves the union even if the focus is reassigned',async()=>{
  const {refocus,silhouette}=await import('../../src/gsa/accreting-flow.mjs');
  const m=field();
  m.bodies=[{mask:[0,1,2]},{mask:[0,1,2]}];
  const s={pos:[47,49],focus:0};
  const v=silhouette(m,{...s,focus:1});
  assert.deepEqual(refocus(m,s,v),[1]);
  assert.deepEqual(refocus(m,s,{...v,union:v.union.slice(1)}),[]);
  const hidden={pos:[47,47],focus:0};
  assert.deepEqual(refocus(m,hidden,silhouette(m,hidden)),[0,1]);
});
