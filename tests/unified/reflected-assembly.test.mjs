import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mirrors,focus} from '../../src/gsa/reflection-grid.mjs';
import {orbit,representative,layers,centers,composeCover,slide,residual} from '../../src/gsa/reflection-cover.mjs';

const fixture=()=>({w:7,h:7,movable:[0,1],controls:[0,1,2],
  goal:new Set([8,12,36,40]),s:{axes:[1,4],parts:[[8]],selected:1}});
test('Reflections preserve each orbit, including singletons on both axes',()=>{
  const m=fixture(),axes=[3,3];
  for(let q=0;q<m.w*m.h;q++){
    const group=orbit(m,axes,q);
    const k=representative(m,axes,q);
    for(let i=0;i<m.w*m.h;i++)assert.equal(group.has(i),representative(m,axes,i)===k);
  }
  assert.equal(orbit(m,axes,24).size,1);
  assert.equal(orbit(m,axes,23).size,2);
  assert.equal(orbit(m,axes,8).size,4);
});
test('Group closure is computed before clipping intermediate images',()=>{
  const m=fixture(),s={...m.s,axes:[1,1],parts:[[0,2]]};
  const v=layers(m,s);
  assert.deepEqual(v.source,[0,2]);
  assert.deepEqual(v.echo,[14,16]);
  assert.equal(orbit(m,s.axes,48).size,1);
});
test('Two common parameters can close a four-way demand without changing the part',()=>{
  const m=fixture(),s=m.s;
  const plan=composeCover(m,s,3);
  assert.deepEqual(plan.axes,[3,3]);
  assert.equal(plan.price,3);
  assert.deepEqual(residual(m,s,plan,2),[0,0]);
  assert.equal(centers(m,s).length,1);
  assert.equal(composeCover(m,s,2),undefined);
});
test('Coverage can permit excess material even when an equality test fails',()=>{
  const m=fixture(),s={axes:[3,3],parts:[[8,9]],selected:2};
  const plan=composeCover(m,s,0);
  assert.equal(plan.slack,1);
  assert.equal(layers(m,s).uncovered.length,0);
  assert.equal(layers(m,s).echo.length,6);
});
test('Single-axis movement and motion of the source have different effects',()=>{
  const m=fixture(),s={axes:[3,null],parts:[[8]],selected:0};
  assert.deepEqual(layers(m,s).echo,[12]);
  assert.deepEqual(layers(m,slide(m,s,4)).echo,[]);
  assert.deepEqual(layers(m,slide(m,{...s,selected:2},4)).echo,[11]);
  assert.deepEqual(slide(m,s,1).axes,s.axes);
});
test('Retracting the last displacement keeps the currently selected control',()=>{
  const m=fixture(),a=m.s,b=slide(m,a,1),c=slide(m,b,1);
  const current={...c,selected:2};
  m.initial=a;
  m.motion={before:b,prior:{before:a}};
  assert.deepEqual(slide(m,current,7),{...b,selected:2});
  m.motion=undefined;
  assert.deepEqual(slide(m,current,7),current);
});
test('The common margin corner disambiguates a transpose of a movable axis',()=>{
  const size=7*3+1;
  const board=Array.from({length:size},()=>Array(size).fill(6));
  for(let i=0;i<size;i++){board[size-1][i]=10;board[i][size-1]=7}
  const tile=(x,y,edge,middle=edge)=>{
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)board[3*y+i][3*x+j]=i===1&&j===1?middle:edge;
  };
  for(let y=0;y<7;y++)tile(3,y,9,2);
  tile(4,1,10,6);tile(2,1,12);tile(1,5,7);
  const flip=board.map((r,y)=>r.map((_,x)=>(board[x][y]+3)%16));
  const m=mirrors(flip);
  assert.deepEqual(m.s.axes,[3,null]);
  assert.deepEqual(m.s.parts,[[11]]);
  assert.equal(m.s.selected,0);
  assert.equal(m.goal.size,1);
});
test('Absence of a selection index is not proof of a change',()=>{
  const m=fixture();
  assert.equal(focus(m,m.s,[]),undefined);
  assert.equal(mirrors(Array.from({length:40},()=>Array(40).fill(3))),undefined);
});
