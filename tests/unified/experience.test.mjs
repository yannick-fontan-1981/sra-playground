import test from 'node:test';
import assert from 'node:assert/strict';
import { describe, sampleInput, verdict } from '../../src/gsa/experience.mjs';
import { compile, exclusions, openingShape } from '../../scripts/unified/partition.mjs';

const image=[[1,1,1,1,1],[1,2,2,1,3],[1,2,1,1,3],[1,1,1,1,1]];
const turn=a=>a[0].map((_,i)=>a.map(row=>row[i]).reverse());
const enlarge=a=>a.flatMap(row=>Array(2).fill(row.flatMap(c=>[c,c])));
const click=(x,y)=>({action_ref:'ACTION6',data:{x,y}});
const scene=a=>describe(a,['ACTION6','ACTION1']);
const point=click(1,1);
test('Source descriptions are invariant to label changes and orientation',()=>{
  const src=scene(image).sample(point);
  const dst=scene(turn(image.map(row=>row.map(c=>c*2+5)))).sample(click(2,1));
  assert.deepEqual(src.signature,dst.signature);
  assert.deepEqual(Object.keys(dst.signature),['kind','options','vector']);
  const after=structuredClone(image);
  after[2][4]=1;
  assert.deepEqual(verdict(image,after,src.hit),{edit:true,contact:false,remote:true});
  after[1][2]=1;
  assert.deepEqual(verdict(image,after,src.hit),{edit:true,contact:true,remote:true});
  assert.deepEqual(verdict(image,after),{edit:true});
  assert.equal(verdict(image,enlarge(after)),undefined);
});
test('Diversity precedes a second probe of the same kind',()=>{
  const inputs=[point,click(4,2),{action_ref:'ACTION1',data:{}}];
  const a=sampleInput(inputs,scene(image),[]);
  const b=sampleInput(inputs,scene(image),[a.key]);
  const c=sampleInput(inputs,scene(image),[a.key,b.key]);
  assert.deepEqual([a.command,b.command,c.command],[inputs[0],inputs[2],inputs[1]]);
});
test('Evaluation excludes connected components, even via disguised intermediate aliases',()=>{
  const a=openingShape(image);
  const b=openingShape(enlarge(turn(image).map(row=>row.map(c=>8-c))));
  assert.equal(a,b);
  const data=[
    {code:'u',group:'a',fold:1,shape:a},
    {code:'v',group:'b',fold:2,shape:b},
    {code:'w',group:'c',fold:2,shape:'w'},
    {code:'x',group:'c',fold:3,shape:'x'},
    {code:'z',group:'d',fold:4,shape:'z'},
  ];
  const {sets,collisions}=exclusions(data);
  assert.deepEqual([...sets.get('u')].sort(),['u','v','w','x']);
  assert.deepEqual([...sets.get('z')],['z']);
  assert.deepEqual(collisions,[['u','v']]);
});
test('Changing held out responses cannot alter the training packet',()=>{
  const ids=[{code:'a',group:'a',fold:1},{code:'b',group:'b',fold:2}];
  const data=ids.map(({code},i)=>({code,first:{frame:i?[[1]]:image},examples:[{outcome:{edit:true}}]}));
  const train=()=>compile(data,ids).cohorts.find(c=>c.test.includes('a'));
  const before=train().hash;
  data[0].examples[0].outcome.edit=false;
  assert.equal(before,train().hash);
  data[1].examples[0].outcome.edit=false;
  assert.notEqual(before,train().hash);
});
