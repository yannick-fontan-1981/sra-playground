import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,readDisplay} from '../../scripts/unified/inventory-audit.mjs';

test('a terminal certificate requires the same controls in order all the way to credit',()=>{
  const frames=[1,2,3].map(x=>({action:6,point:{x,y:1},level:1}));
  const row={steps:frames,reached:[3]};
  const proof={path:[0,1,2],active:[0,1,2],index:0,controls:frames.map(t=>[t.point.x,1,t.point.x,1]),
    slots:[[1,2],[3]],values:[0,0],prediction:[1,0],
    model:{selected:[0,'cycle','count'],capacity:[2,1],amounts:[[1,0],[0,1],[1,0]]}};
  assert.equal(ahead(row,0,proof),true);
  assert.equal(ahead({...row,reached:[]},0,proof),false);
  assert.equal(ahead(row,0,{...proof,path:[0,2,1]}),false);
  assert.equal(ahead({...row,steps:[frames[0],{action:'undo'},...frames.slice(1)],reached:[4]},0,proof),false);
  assert.throws(()=>ahead(row,0,{...proof,prediction:[0,0]}));
  assert.throws(()=>ahead(row,0,{...proof,path:[0,1,0]}));
  assert.throws(()=>ahead(row,0,{...proof,path:[0,1]}));
});
test('the external reading leaves an ambiguous surround undecided',()=>{
  const start=[[2,2,2],[2,0,2],[2,2,2]],next=start.map(row=>row.map(()=>2));
  const slot=[[[0,0,2,2]]];
  assert.deepEqual(readDisplay(start,start,slot),[0]);
  assert.deepEqual(readDisplay(start,next,slot),[1]);
  const partial=start.map(row=>row.slice());
  partial[2][2]=3;
  assert.equal(readDisplay(partial,next,slot),undefined);
  assert.equal(readDisplay(start,partial,slot),undefined);
});
