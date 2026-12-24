import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { mechanics, filled, fieldKey } from '../../src/gsa/coupling.mjs';
import { schedule } from '../../src/gsa/field-plan.mjs';
import { explainField, forecastField, updateField } from '../../src/gsa/field-study.mjs';
import { bestFirst } from '../../src/gsa/best-first.ts';

const scope='universe';
function room(w,h,a,p,c,goals,links=[]) {
  const walls=Uint8Array.from({length:w*h},(_,i)=>+(i<w||i>=w*(h-1)||i%w===0||i%w===w-1));
  return {g:{w,h,walls,goals},s:{a,p,c,links,d:0}};
}
const pair=()=>room(8,6,9,[10,26],[0,0],[{k:12,c:0},{k:28,c:0}]);

test('the operator that fails to explain a remote shift has a distinct negative witness',()=>{
  const k=new Knowledge();
  const view=pair(),{g,s}=view;
  const {law}=explainField(view,k,scope);
  const f=forecastField(g,s,law,3);
  assert.deepEqual(f.expected.p,[11,27]);
  assert.deepEqual(f.contrasts[0].other.p,[11,26]);
  const q=updateField(k,scope,f,f.contrasts[0].other,false,'front','next');
  assert.equal(q.matched,false);
  const [proof]=q.changes;
  assert.equal(k.status(proof.id).no,1);
  assert(!explainField(view,k,scope).law[0].sync);
  assert(explainField(view,k,'new').law[0].sync);
  k.contest(proof.proof);
  assert(explainField(view,k,scope).law[0].sync);
  k.restore(proof.proof);
  const copy=new Knowledge(k.checkpoint());
  assert(!explainField(view,copy,scope).law[0].sync);
});

test('equal observations never promote an unseen effect, including a censored return',()=>{
  const view=pair(),k=new Knowledge();
  const f=forecastField(view.g,view.s,explainField(view,k,scope).law,3);
  const censored=updateField(k,scope,f,undefined,true,'before','result');
  assert.deepEqual(censored.changes,[]);
  const unchanged=forecastField(view.g,view.s,{0:{push:true,sync:true}},2);
  assert.deepEqual(unchanged.contrasts,[]);
  assert.equal(updateField(k,scope,unchanged,undefined,false,'x','y'),undefined);
  assert.equal(k.keys.size,0);
});

test('a selector predicts an observable property before reusing it on another layout',()=>{
  const k=new Knowledge();
  const view=room(8,6,9,[12],[6],[{k:12,c:0}]);
  const f=forecastField(view.g,view.s,explainField(view,k,scope).law,8);
  assert(f.filled);
  const result=updateField(k,scope,f,undefined,true,'a','b');
  assert.equal(result.changes[0].value,0);
  const novel=room(9,6,10,[13,23],[6,6],[{k:15,c:6},{k:25,c:6}]);
  const model=explainField(novel,k,scope);
  assert.equal(model.law[6].effect,0);
  assert.equal(explainField(novel,new Knowledge(),scope).law[6].effect,undefined);
  assert.deepEqual(model.prior,[result.changes[0].id]);
});

test('the goal reader distinguishes alignment, attachment and recolouring',()=>{
  const k=new Knowledge();
  for(let i=0;i<16;i++){
    const view=room(9,6,10,[19],[i],[{k:21,c:i}],[{k:19,c:i,peer:10}]);
    const {law}=explainField(view,k,scope);
    const m=mechanics(view.g,law);
    const result=schedule(m,view.s,2);
    assert.deepEqual(result.actions,[3,3]);
    assert(filled(view.g,result.frames.at(-1)));
    assert.equal(schedule(m,view.s,1).actions,undefined);
    assert.equal(schedule(m,view.s,2,{forbidden:new Map([[fieldKey(view.s),new Set([3])]])}).actions,undefined);
  }
});

test('the common queue admits a later path after declining a provisional representative',()=>{
  const neighbors=({cell})=>cell===1?[{pose:{cell:2,skip:true},price:1,step:'a'},
    {pose:{cell:3},price:1,step:'b'}]:[{pose:{cell:2},price:1,step:'c'}];
  const path=bestFirst({cell:1},s=>s.cell,s=>s.skip?undefined:0,s=>s.cell===2,neighbors,4,20);
  assert.deepEqual(path,['b','c']);
});
