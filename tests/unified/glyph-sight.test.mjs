import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decompose,glyphCells} from '../../src/gsa/factors/glyph-parts.mjs';
import {stencil,candidates,exposure} from '../../src/gsa/factors/glyph-sight.mjs';
import {MaskedChoice,displays} from '../../src/gsa/factors/partial-figures.mjs';

import {switches,withdrawals} from '../../src/gsa/factors/editions.mjs';

test('each named intervention removes exactly the named component',()=>{
  for(const label of new Set(switches))assert.deepEqual(withdrawals('factoredrevealwithout'+label),[label]);
  assert.deepEqual(withdrawals('factoredrevealwithoutsightmemoryexposureplan'),['sightmemory','exposureplan']);
});

const dots=lines=>lines.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='.'?[]:[[x,y,c]]));
const pattern=lines=>stencil(decompose(dots(lines)));
const ring=['xxx','x.x','xxx'],bridge=['x.x','xxx','x.x'];
const scene=lines=>({board:lines.map(row=>[...row]),inks:new Set(['v','w']),ground:'.',
  choices:[ring,bridge].map(pattern)});

test('an unknown screen is neither blank nor ink, and the sampling period is estimated',()=>{
  const a=scene(['...?...','..v?v..','..v?v..','..v?v..','...?...']);
  const poses=candidates(a);
  assert.deepEqual(poses.map(t=>[t.id,t.x,t.y,t.scale]),[[0,2,1,1],[1,2,1,1]]);
  assert.deepEqual(candidates(a,{limit:1}),[]);
  const probes=exposure(a,poses,[1,2,3,4]);
  assert.deepEqual(probes.filter(q=>q.n===1).map(t=>[t.d,t.gain,t.pairs]),[[3,1,1],[4,1,1]]);
  assert.equal(exposure(a,poses,[1,2]).length,0);
  a.board[2][3]='.';
  assert.deepEqual(candidates(a).map(p=>p.id),[0]);
  assert.deepEqual(candidates(a,{positiveOnly:true}).map(p=>p.id),[0,1]);
  assert.deepEqual(exposure(a,candidates(a),[3,4]),[]);
  a.board[2][3]='v';
  assert.deepEqual(candidates(a).map(p=>p.id),[1]);
  const b={...a,board:a.board.flatMap(row=>Array(3).fill(row.flatMap(c=>Array(3).fill(c))))};
  assert.deepEqual(candidates(b).map(p=>[p.id,p.scale,p.x,p.y]),[[1,3,6,3]]);
});
test('an occluded second role stays unbound and a merge is not an admissible recoloring',()=>{
  const g=scene(['v?ww','vvvw','v..w']);
  const source=['a..b','aaab','a..b'];
  g.choices=[pattern(source),pattern(['a..a','aaaa','a..a'])];
  assert.deepEqual(glyphCells(g.choices[0].glyph).sort(),dots(source).sort());
  g.board[0][2]='?';
  assert.deepEqual(candidates(g).map(q=>[q.id,...q.roles]),[[0,'v','w']]);
  for(const row of g.board)row[3]='?';
  assert.deepEqual(candidates(g).map(q=>[q.id,...q.roles]),[[0,'v',null],[1,'v']]);
  for(const row of g.board)row[3]='v';
  assert.deepEqual(candidates(g).map(q=>q.id),[1]);
  for(const row of g.board)row.fill('?');
  assert.deepEqual(candidates(g),[]);
});

function picture(offset=0,answer=-1,reverse=false){
  const rows=Array.from({length:37},()=>Array(41).fill(0));
  const rect=(x,y,w,h,c,open=false)=>{
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)
      if(!open||!i||!j||i===w-1||j===h-1)rows[y+j][x+i]=c;
  };
  const put=(shape,x,y,color)=>{
    for(const [i,j]of dots(shape))rows[y+j][x+i]=color;
  };
  rect(5,9,30,14,6,true);
  rect(9,2,5,3,2);rect(25,2,5,3,4);
  put(ring,14+offset,13,2);put(bridge,24,16,4);
  rect(15,11,1,10,7);
  put(reverse?bridge:ring,9,29,2);put(reverse?ring:bridge,27,29,2);
  if(answer>=0)rect(8+18*answer,28,5,5,3,true);
  return scan(rows);
}
test('choose a revealing intervention, verify displacement, then verify the actual choice',()=>{
  const a=picture(),agent=new MaskedChoice(),menu=[3,4,6];
  assert.equal(displays(a).length,1);
  assert.equal(agent.propose(a,menu,1),undefined);
  const q=agent.propose(a,menu,12);
  assert.equal(q.proof.phase,'reveal');
  assert.equal(q.proof.surviving.length,2);
  assert.equal(q.proof.probe.gain,1);
  const dx=q.command.d===3?-1:1,b=picture(dx);
  assert.equal(agent.effect(a,q),false);
  assert.equal(agent.effect(picture(-dx),q),false);
  assert.equal(agent.observe(a,b,q.command,false,q).ok,true);
  const answer=agent.propose(b,menu,11);
  assert.equal(answer.proof.phase,'identify');
  assert.deepEqual(answer.command.p,[10,30]);
  assert.equal(agent.effect(b,answer),false);
  assert.equal(agent.effect(picture(dx,1),answer),false);
  const c=picture(dx,0);
  assert.equal(agent.observe(b,c,answer.command,false,answer).ok,true);
  const shift=agent.propose(c,menu,10);
  assert.equal(shift.proof.phase,'focus');
  assert.deepEqual(shift.command.p,[27,3]);
});
test('identity persists by structure when alternatives reorder and disappears on a new task',()=>{
  const agent=new MaskedChoice(),menu=[3,4,6];
  const q=agent.propose(picture(-1),menu,10);
  assert.equal(q.proof.surviving.length,1);
  const again=agent.propose(picture(0,-1,true),menu,9);
  assert.equal(again.proof.visual.length,2);
  assert.equal(again.proof.surviving.length,1);
  assert.deepEqual(again.command.p,[28,30]);
  agent.boundary();
  assert.equal(agent.propose(picture(),menu,9).proof.surviving.length,2);
  assert.equal(agent.propose(picture(),[6],9),undefined);
});
