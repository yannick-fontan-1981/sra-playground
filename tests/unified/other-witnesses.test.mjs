import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {broaden,auditWider,widerContact} from '../../src/gsa/factors/other-witnesses.mjs';
import {project} from '../../src/gsa/factors/contrast-routes.mjs';

function setup(){
  const rows=Array.from({length:10},()=>Array(12).fill(0));
  for(let j=2;j<=3;j++)rows[j][0]=rows[j][1]=7;
  for(let j=3;j<=6;j++)for(let i=4;i<=7;i++)rows[j][i]=i>=6?2:1;
  const source=scan(rows),actor=source.label([0,2]),material=source.label([4,3]);
  const pair=[material,source.label([6,3])];
  const cuts=[{field:'shares',op:'ne',value:2},{field:'shares',op:'gt',value:2}];
  return {actor,material,source,pair,cuts};
}
test('allow another witness without losing the principal dispute',()=>{
  const c=setup(),position=[3,2],m='component';
  assert(!project(c,position));
  const q=widerContact(c,position,m);
  assert(q.split);assert.equal(q.portion,1);assert.equal(q.newMaterial,1);
  assert.equal(widerContact(c,[4,3],m),undefined);
  assert.equal(widerContact(c,[-1,0],m),undefined);
  assert.equal(widerContact(c,[7,3],m),undefined);
  assert.throws(()=>widerContact(c,position,'unknown'));
  const prior=widerContact(c,[4,2],m);
  const frame=structuredClone(c.source.rows);
  for(const [x,y]of q.cells)if(frame[y][x]===0)frame[y][x]=7;
  const reading=auditWider(c,q,prior,frame);
  assert(reading.ok);assert.equal(reading.response,false);assert.equal(reading.visible,3);
  frame[0][10]=2;
  assert(!auditWider(c,q,prior,frame).ok);
});
test('only an actual preparation can deliver information',()=>{
  const c=setup(),directions=[[1,[1,0]],[2,[-1,0]],[3,[0,1]],[4,[0,-1]]];
  const run=broaden(c,[5,3],directions,'component');
  assert(run.local.informative>0);
  const ids=run.routes.map(r=>r.at(-1).position+'/'+r.at(-1).action);
  assert.equal(new Set(ids).size,ids.length);
  for(const r of run.routes)assert.equal(new Set(r.map(s=>s.position.join())).size,r.length);
  assert(broaden(c,[5,3],[],'component').local.informative===0);
  assert.throws(()=>broaden(c,[5,3],directions,'material',9));
});
