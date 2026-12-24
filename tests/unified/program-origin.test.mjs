import test from 'node:test';
import assert from 'node:assert/strict';
import {displacement,simulate,predecessors,hypotheses,compatible} from '../../src/gsa/word-preimage.mjs';
import {project} from '../../scripts/hid/strategy-views.mjs';
const model=(n,word)=>({nodes:Array.from({length:n},(_,id)=>({id,ink:'empty',
  ports:[null,null,null,(id+n-1)%n,(id+1)%n]})),target:'target',icons:word.map(direction=>({direction}))});
const ink=(m,p,c)=>m.nodes[p].ink=c;
const fields=new Map([['fire','fatal'],['twice','repeat'],['spring','repel']]);
test('preimages retain merging ports and wait for the whole word',()=>{
  const m=model(4,[1,4]);
  m.nodes[1].ports[1]=0;
  ink(m,1,m.target);
  assert.deepEqual([...predecessors(m,fields).good],[0,1]);
  assert.equal(simulate(m,fields,1).success,true);
  ink(m,1,'empty');ink(m,0,m.target);
  assert.equal(simulate(m,fields,1).success,false);
  assert.equal(displacement(m,fields,0,1).stop,'absent');
});
test('a cyclic reaction stops on revisit and a new letter restarts it',()=>{
  const m=model(3,[4,4]);
  for(const p of m.nodes)p.ink='twice';
  const r=simulate(m,fields,0);
  assert.deepEqual(r.paths,[[1,2,0,1],[2,0,1,2]]);
  assert.deepEqual(r.reasons,['revisit','revisit']);
});
test('an impulse leaves the direction of the written instruction intact',()=>{
  const m=model(5,[1]);
  m.nodes[4].ports[1]=1;
  ink(m,0,'spring');ink(m,2,'twice');ink(m,3,m.target);
  m.nodes[2].ports[1]=4;
  const r=simulate(m,fields,4);
  assert.deepEqual(r.paths,[[1,2,4,3]]);
  assert.equal(r.success,true);
  assert(!compatible(r,{endpoints:[3],paths:[[1,3,4,3]]},true));
  ink(m,2,'fire');
  assert.equal(simulate(m,fields,4).final,null);
  assert.equal(hypotheses([2,9],[new Map([[2,'fatal']])]).length,4);
});
test('every returned public image uses the projection of the terminal raster',async()=>{
  const a=[[1,2],[3,4]],b=[[5,6],[7,8]];
  const engine={send:async()=>({availableActionIds:[6],frames:[a,b],frame:b})};
  const p=await project(engine,'combined').send({type:'load'});
  assert.deepEqual(p.frame,p.frames[1]);
  assert.deepEqual(p.frames[0],[[10,8],[11,9]]);
  assert.deepEqual(a,[[1,2],[3,4]]);
});
