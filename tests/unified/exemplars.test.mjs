import test from 'node:test';
import assert from 'node:assert/strict';
import {occurrences,correspondences,Exemplar,potential} from '../../src/gsa/factors/exemplars.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const sample=[[1,3,1],[2,1,3]],box=[0,0,8,3],exemplar=[10,2,12,3];
function display(place,payload,rows=7){
  const raster=Array.from({length:rows},()=>Array(16).fill(0));
  function print([x,y],a){
    for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;i++)raster[y+j][x+i]=a[j][i];
  }
  print(exemplar,sample);
  print([2,0],payload);
  raster[6][5]=8;raster[5][place*2]=7;
  return raster;
}
const axes=[[[3,6],[4,6],[5,6]],[[0,5],[2,5],[4,5]]];
const model={axes,box,exemplar,sample,support:6};
const a=display(0,[[3,3,1],[2,1,3]]),b=display(1,sample),c=display(2,[[3,3,1],[3,1,2]]);
test('similarity opens a question, but a single unequal pixel rules out a match',()=>{
  assert.deepEqual(occurrences(a,box,sample,true),{hits:[],related:true});
  assert.deepEqual(occurrences(b,box,sample).hits,[[2,0,4,1]]);
  const multiple=b.map(row=>row.slice());
  multiple[1].splice(6,3,...sample[0]);multiple[2].splice(6,3,...sample[1]);
  assert.equal(occurrences(multiple,box,sample).hits.length,2);
});
test('identify a changing pointer, reject contradictory addresses and static distractors',()=>{
  const links=correspondences([a,b,c,c,a],model);
  assert.equal(links.length,1);
  assert.deepEqual(links[0].slots.get('2,5').hits,[[2,0,4,1]]);
  assert.equal(correspondences([a,display(0,sample),b,c],model).length,0);
  assert.equal(correspondences([b,b],model).length,0);
});
test('validate the effect of the inferred selector and recheck at decision time',()=>{
  const memory=new Exemplar(model),menu=[5,6];
  const q=memory.propose({rows:a},menu);
  assert.deepEqual(q.command,{d:5});
  q.learn({rows:a},false,'example',true,[b,c,a]);
  const p=memory.propose({rows:a},menu);
  assert.deepEqual(p.command,{d:6,p:[2,5]});
  assert(!p.test({rows:c}));assert(p.test({rows:b}));
  assert(!memory.propose({rows:a},menu).terminal);
  assert.deepEqual(memory.propose({rows:b},menu).command,{d:6,p:[3,0]});
});
test('the observation ablation keeps the student and all earlier lessons',()=>{
  const a=configuration('factoredsample');
  assert.deepEqual(configuration('factoredsamplewithoutfilmevidence'),{...a,noFilmEvidence:true});
  assert.deepEqual(configuration('factoredsamplewithoutexemplar'),{...a,exemplar:false});
});
test('the same small sample can identify a patch in a narrow field but offer weak evidence in a large one',()=>{
  const piece=[[1,8,1],[8,1,8]];
  const near=potential([0,0,4,3],piece),far=potential([0,0,44,30],piece);
  assert.equal(near.bits,far.bits);
  assert(near.bits>near.address);
  assert(far.bits>0&&far.bits<far.address);
});
