import test from 'node:test';
import assert from 'node:assert/strict';
import {cell,signature,neighbors,xy} from '../../src/gsa/neighborhood-view.mjs';
import {accepts,interpretations,layoutRoute} from '../../src/gsa/neighborhood-route.mjs';
import {stepField} from '../../src/gsa/neighborhood-field.mjs';
import {act,range} from '../../src/gsa/law-program.mjs';
function board(width=7,height=6){
  const m={width,height,axes:[3,4,1,2],knowledge:new Map()};
  m.adjacent=range(width*height).map(p=>{
    const [x,y]=xy(m,p);
    return [cell(m,x,y-1),cell(m,x,y+1),cell(m,x-1,y),cell(m,x+1,y)];
  });
  return m;
}
test('degree is insufficient for one neighbor, unlike higher valence',()=>{
  const m=board(),p=cell(m,2,2),adjacent=neighbors(m,p);
  const classes=range(16).map(mask=>signature(m,new Set(adjacent.filter((q,i)=>mask&(1<<i))),p));
  assert.equal(new Set(classes).size,8);
  assert.equal(classes[3],classes[12]);
  assert.notEqual(classes[1],classes[2]);
  assert.equal(neighbors(m,0)[2],undefined);
});
test('a hole allows a joint cause and a required empty cell forbids it',()=>{
  const m=board(),p=cell(m,3,2),arms=neighbors(m,p);
  m.filled=new Set([1,3,7,9,10]);m.items=new Map([...m.filled].map(q=>[q,0]));
  m.bounds=[3,3];m.zones=[new Set(arms)];
  m.pattern=arms.map((q,k)=>({i:q%7-2,j:Math.floor(q/7)-1,ink:k+12}));
  const palette=new Map(arms.map((q,i)=>['side'+[2,1,4,3][i],12+i]));
  m.knowledge=new Map([...palette].map(([k,ink])=>[k,{ink}]));
  const target=new Set([...arms,p]);
  assert(!accepts(m,new Set(arms),palette));
  assert(accepts(m,target,palette));
  const plan=layoutRoute(m,60);
  assert.deepEqual(plan.target,target);
  assert.deepEqual(plan.suppliers,[p]);
  assert.equal(layoutRoute(m,2),undefined);
  m.zones[0].add(p);
  assert(!accepts(m,target,palette));
  assert.equal(interpretations(m).length,0);
});
test('distant extras can stay put and inverse axes forbid overlap',()=>{
  const m=board();
  m.bounds=[2,1];m.pattern=[{i:0,j:0,ink:2},{i:1,j:0,ink:1}];m.zones=[new Set([22,23])];
  m.knowledge=new Map([['side4',{ink:2}],['side3',{ink:1}]]);
  m.items=new Map([[0,9],[1,9],[5,9]]);m.filled=new Set(m.items.keys());m.selected=0;
  const possible=interpretations(m);
  assert(possible.some(t=>!t.suppliers.length));
  assert.deepEqual(stepField(m,act(2)).filled,m.filled);
  assert.equal(stepField(m,act(4)).selected,7);
});
