import test from 'node:test';
import assert from 'node:assert/strict';
import {respond,locations,gates,fits} from '../../scripts/unified/teachers/paired-roles.mjs';
import {protectedIntervals} from '../../src/gsa/protected-intervals.mjs';

const board=()=>({dirs:[-10,10,-1,1],open:new Set([1,2,3,5,6,7,11,12,15,16,17]),
  press:new Map([[1,'a'],[12,'b']]),gate:new Map([[4,'a'],[14,'b']]),danger:new Set([13]),
  pair:[1,5],small:[15]});
const initial=()=>({p:[1,5],u:[15],focus:-1});

test('a service can be released when its consumer enters, and a closed gate can be vacated',()=>{
  const g=board(),s=initial(),t=respond(g,s,{d:4},1);
  assert.deepEqual(gates(g,s),[4]);
  assert.deepEqual(t.state.p,[2,4]);
  assert.deepEqual(t.mask,[]);
  assert.deepEqual(t.service,[{provider:0,j:1,to:4,using:1}]);
  assert.equal(respond(g,t.state,{d:4},1).won,true);
  assert.equal(respond(g,t.state,{d:3},1).won,false);
});
test('the role of a temporarily protected element is independent of its position label',()=>{
  for(const [x,y] of [['source','bay'],[3,10]]){
    const a=[[x,'p'],[y,'q'],[y,'r'],[x,'s']];
    const held=protectedIntervals(a,(j,k,s,t)=>j===0&&t[1]==='r'?['transfer']:[]);
    assert.deepEqual(held,[{j:0,k:y,start:1,end:2,return:true,uses:['transfer']}]);
  }
  assert.deepEqual(protectedIntervals([['a','b'],['a','b']]),[]);
});
test('a wall may protect one member while the other moves, crossing is not coincidence',()=>{
  const s=initial(),g=board();
  assert.deepEqual(respond(g,s,{d:3},1).state.p,[1,6]);
  assert.deepEqual(respond(g,s,{d:4},-1).state.p,[1,6]);
  const swap=respond(g,{...s,p:[2,3]},{d:4},1);
  assert.deepEqual(swap.state.p,[3,2]);assert.equal(swap.won,false);
  assert.deepEqual(locations(swap.state.p),[2,3]);
  assert.equal(fits(swap,null,false),false);
});
test('the selected auxiliary keeps the pair still and learns where it cannot go',()=>{
  const s=initial(),g=board(),z=respond(g,s,{select:15},1);
  assert.equal(z.state.focus,0);
  assert.deepEqual(respond(g,z.state,{d:1},1).state.u,[15]);
  assert.deepEqual(respond(g,z.state,{d:4},-1).state.u,[16]);
  assert.deepEqual(respond(g,z.state,{d:4},-1).state.p,s.p);
  assert.equal(respond(g,z.state,{select:5},-1).state.focus,-1);
});
