import test from 'node:test';
import assert from 'node:assert/strict';
import {shifted,configurations,offsets,assignment} from '../../src/gsa/differential-pads.mjs';
function world(size=[11,7],radix=3){
  const stops=Array.from({length:radix**2},(_,j)=>({u:j%radix,v:Math.floor(j/radix)}));
  return {size,radix,dials:[stops,stops],marks:[]};
}
test('a neutral-looking handle can have a large effect when approached from a different setting',()=>{
  const m=world();
  assert.deepEqual(shifted(m,[0,1],1,[2,2],[1,1],4),[10,3]);
  assert.deepEqual(shifted(m,[0,1],1,[1,1],[1,1],4),[0,1]);
  assert.deepEqual(shifted(m,[10,3],1,[1,1],[2,2],4),[0,1]);
});
test('an absent dial cannot be used as a neutral dial',()=>{
  const m=world();
  const body={p:[4,3],settings:[null,[1,1]]};
  const reachable=configurations(m,body,1);
  assert.equal(reachable.size,9);
  assert(!reachable.has('5,3'));
  body.settings[0]=[1,1];
  assert(configurations(m,body,1).has('5,3'));
});
test('one translated pattern can require an injective assignment of visually identical pieces',()=>{
  const m=world([7,5]);
  m.pattern=[{ink:7,x:0,y:0},{ink:7,x:2,y:0}];
  m.bounds=[3,1];
  m.bodies=[{id:0,ink:7,p:[2,1],settings:[[1,1],null]},
    {id:1,ink:7,p:[3,1],settings:[null,null]}];
  m.layouts=offsets(m);
  const plan=assignment(m,new Map([[7,{values:[1]}]]));
  assert.equal(plan.body.id,0);
  assert.deepEqual(plan.goal,[1,1]);
  assert.equal(plan.total,2);
});
test('commuting final sums do not identify intermediate positions',()=>{
  const m=world([13,11],5);
  const a=p=>shifted(m,p,0,[2,1],[4,0],2);
  const b=p=>shifted(m,p,1,[1,2],[3,1],2);
  const p=[4,0];
  assert.notDeepEqual(a(p),b(p));
  assert.deepEqual(b(a(p)),a(b(p)));
});
