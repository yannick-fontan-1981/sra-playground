import test from 'node:test';
import assert from 'node:assert/strict';
import {inventory} from '../../src/gsa/knowledge/atlas/inventory.mjs';
import {createInventoryReader} from '../../src/gsa/knowledge/atlas/inventory-reader.mjs';

function scene(){
  const a=Array.from({length:55},()=>Array(53).fill(8));
  function contour(x,y,u,v,c){
    for(let i=x;i<x+u;i++)for(let j=y;j<y+v;j++)
      if(i===x||i===x+u-1||j===y||j===y+v-1)a[j][i]=c;
  }
  contour(5,7,9,13,4);
  contour(24,11,9,13,2);
  contour(35,31,5,7,4);
  a[33][37]=a[43][31]=6;
  return a;
}
test('Infer nested inventories without a fixed palette, orientation or square scale',()=>{
  const frame=scene();
  const a=inventory(frame);
  assert.deepEqual(a.vector,[1,1,0]);
  assert.deepEqual(a.targets.map(t=>t.links),[1,0]);
  const b=inventory(frame[0].map((_,i)=>frame.map(row=>15-row[i])));
  assert.deepEqual(b.vector,a.vector);
  assert.deepEqual(b.targets[0].p,a.targets[0].p.slice().reverse());
  const altered=structuredClone(frame);
  altered[43][31]=8;
  altered[13][9]=6;
  assert.deepEqual(inventory(altered,a.signature).vector,[0,1,1]);
});

test('A missing container contrast or unavailable input cannot manufacture a sample',()=>{
  const frame=scene();
  const reader=createInventoryReader();
  assert.equal(reader.consider({frame,menu:[],remaining:2}),undefined);
  assert.equal(reader.consider({frame,menu:[6],remaining:0}),undefined);
  const blank=frame.map(r=>r.map(()=>1));
  assert.equal(reader.consider({frame:blank,menu:[6],remaining:1}),undefined);
});

test('A screen boundary discards all local grounds for a refusal',()=>{
  const reader=createInventoryReader();
  const input={frame:scene(),menu:[6],remaining:3};
  const a=reader.consider(input);
  reader.commit({command:a.command});
  const reply=reader.receive({frame:input.frame,credit:false});
  assert.equal(reply.status,'refused');
  assert.equal(reply.blocked.length,1);
  assert.notDeepEqual(reader.consider(input).command,a.command);
  reader.boundary();
  assert.deepEqual(reader.consider(input),a);
});
