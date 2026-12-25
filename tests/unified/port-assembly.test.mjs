import test from 'node:test';
import assert from 'node:assert/strict';
import {body,nextForm,learnedForm,occupied,portKey} from '../../src/gsa/port-lattice.mjs';
import {junctions,connect,rotate,lateralContacts,displaced} from '../../src/gsa/junction-cover.mjs';
import {schedule} from '../../src/gsa/junction-route.mjs';
import {project,revisit} from '../../src/gsa/port-assembly.mjs';
import {act} from '../../src/gsa/law-program.mjs';

const fixture=()=>{
  const a=body(2,1,[[0,0,'solid'],[0,1,'solid'],[0,2,'solid'],[1,0,'port'],[1,2,'port']]);
  const b=body(6,1,[[1,0,'solid'],[1,1,'solid'],[1,2,'solid'],[0,0,'port'],[0,2,'port']]);
  return {w:10,h:8,parts:[a,b],spin:1,active:1,axes:[1,2,3,4]};
};
test('Rigid motion preserves the old box corner and closes after four turns',()=>{
  const m=fixture(),p=m.parts[0],a=rotate(p);
  assert.deepEqual([a.x,a.y,a.w,a.h],[2,1,3,2]);
  assert.deepEqual(rotate(rotate(rotate(a))).cells,p.cells);
  assert.deepEqual(rotate(a,-1).cells,p.cells);
});
test('Aligning all terminals cannot license a body overlap or triple use',()=>{
  const m=fixture(),[a,b]=m.parts;
  assert(junctions(m,[a,{...b,x:3}]).complete);
  assert(!junctions(m,[a,a]).complete);
  assert(!junctions(m,[a,a,{...b,x:3}]).complete);
  assert.deepEqual(portKey(m,a),[13,33]);
});
test('Relative placement is followed by an executable collision-free schedule',()=>{
  const m=fixture(),t=connect(m,6,true),r=schedule(m,t,6);
  assert.equal(t.price,3);
  assert.equal(r.price,3);
  assert.equal(connect(m,2,true),undefined);
  for(const job of r.jobs)for(const d of job.seq){
    m.parts[job.i]=displaced(m.parts[job.i],d,m.spin);
    assert.equal(junctions(m,m.parts).conflicts,0);
  }
  assert(junctions(m,m.parts).complete);
  assert.deepEqual(lateralContacts(m,m.parts),[]);
});
test('Lateral contact and overlap are measured separately',()=>{
  const m=fixture(),a=body(1,3,[[1,0,'solid']]),b=body(3,3,[[0,0,'solid']]);
  assert.equal(lateralContacts(m,[a,b]).length,1);
  assert.equal(junctions(m,[a,b]).conflicts,0);
});
test('Pressing an extension can change distance without changing count',()=>{
  const m=fixture(),[a]=m.parts;
  const v=body(a.x,a.y,a.cells.map(([x,y,c])=>[x,y===2?3:y,c]));
  const p=learnedForm(a,v);
  assert.equal(p.ports.length,a.ports.length);
  assert.notDeepEqual(portKey(m,p),portKey(m,a));
  const q=nextForm({...p,x:5});
  assert.equal(q.x,5);
  assert.deepEqual(q.cells,a.cells);
  assert.deepEqual(nextForm(q).cells,v.cells);
});
test('Revisiting a known form can make the remaining terminal cover possible',()=>{
  const m=fixture(),[a]=m.parts;
  const v=body(a.x,a.y,[...a.cells,[0,3,'port']]);
  m.parts[0]=learnedForm(a,v);
  m.active=0;
  assert.equal(connect(m,10),undefined);
  assert.deepEqual(revisit(m,10).steps[0],{d:5});
  const z=project(m,act(5));
  assert.equal(z.effect,'reshape');
  assert.deepEqual(occupied(m,z.parts),occupied(m,fixture().parts));
});
test('An active body releases control on a repeated selection',()=>{
  const m={...fixture(),basis:{},pitch:2,ox:0,oy:0};
  assert.equal(project(m,act(6,14,2)).effect,'release');
  m.active=-1;
  assert.equal(project(m,act(6,14,2)).effect,'select');
});
