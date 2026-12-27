import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {reference,coordinates,landmarks,inFrame,release} from '../../src/gsa/factors/reference-frame.mjs';

const frames=[1,-1].flatMap(s=>[1,-1].flatMap(t=>[
  {right:[s,0],out:[0,t]},{right:[0,s],out:[t,0]}]));
const page=(style='tip')=>{
  const grid=Array.from({length:24},()=>Array(32).fill(0));
  for(let i=0;i<4;i++)grid[23].fill(style==='tip'&&!i?1:2,12+4*i,15+4*i);
  if(style==='label')for(let y=20;y<24;y++)grid[y].fill(3,7,10);
  if(style==='far')for(let y=20;y<24;y++)grid[y].fill(3,0,3);
  if(style==='bar')grid[23].fill(3,2,11);
  grid[6][5]=7;grid[12][17]=7;grid[7][20]=8;
  return grid;
};
const observation=(rows,menu)=>({o:{available_action_refs:menu,frame_hash:'original'},rows});
const menu=['ACTION1','ACTION3','ACTION5','ACTION6','ACTION7'];

test('a leading mark, nearby badge or aligned bar can orient a scale',()=>{
  for(const name of ['tip','label','bar']){
    const r=reference(scan(page(name)));
    assert.deepEqual([r.right,r.out],[[1,0],[0,1]]);
    assert.equal(r.evidence[0].tip,name==='tip');
  }
  for(const name of ['equal','far'])assert.equal(reference(scan(page(name))),undefined);
  const both=page();
  both[0]=both.at(-1).slice().reverse();
  assert(landmarks(scan(both)).length>=2);
  assert.equal(reference(scan(both)),undefined);
});

test('all eight discrete orientations preserve marks, legal directions and external hits',()=>{
  for(const style of ['tip','label','bar'])for(const frame of frames){
    const base=page(style),w=frame.right[0]?32:24,h=frame.right[0]?24:32;
    const map=coordinates(frame,w,h);
    const grid=Array.from({length:h},()=>Array(w));
    for(const [j,row]of base.entries())for(const [i,x]of row.entries()){
      const p=map.publicPoint([i,j]);
      grid[p[1]][p[0]]=x;
      assert.deepEqual(map.internalPoint(p),[i,j]);
    }
    const external=menu.map(s=>'ACTION'+(map.toPublic[+s.slice(6)]??s.slice(6)));
    const seen=reference(scan(grid)),raw=observation(grid,external);
    const turned=inFrame(raw,seen);
    assert.deepEqual(turned.rows,base);
    assert.deepEqual([...turned.o.available_action_refs].sort(),menu);
    assert.equal(turned.o.frame_hash,'original');
    assert.deepEqual(raw.o.available_action_refs,external);
    const hit={action:{action_ref:'ACTION6',data:{x:5,y:6}},modeling:{question:{}}};
    const answer=release(hit,seen,grid);
    assert.deepEqual(answer.modeling.question.referenceFrame.command,hit.action);
    assert.equal(hit.modeling.question.referenceFrame,undefined);
    const {x,y}=answer.action.data;
    assert.equal(grid[y][x],7);
    for(const k of [1,3,5,7]){
      const q=release({action:{action_ref:'ACTION'+k,data:{}}},seen,grid);
      assert.equal(q.action.action_ref,'ACTION'+(map.toPublic[k]??k));
    }
    const restore={host:'undo'};
    assert.equal(release(restore,seen,grid),restore);
  }
  assert.throws(()=>coordinates({right:[0,1],out:[0,1]},32,24));
});

test('a consistent change of palette or sampling scale leaves the chosen axes unchanged',()=>{
  for(const name of ['tip','label','bar','equal','far']){
    for(const factor of [1,2,3]){
      const grid=page(name).flatMap(row=>Array(factor).fill(row.flatMap(v=>Array(factor).fill((5*v+3)%16))));
      const r=reference(scan(grid));
      if(['equal','far'].includes(name))assert.equal(r,undefined);
      else assert.deepEqual([r.right,r.out],[[1,0],[0,1]]);
    }
  }
});

test('removing the common axes recovers the earlier reasoner configuration',()=>{
  assert(configuration('factoredcompass').compass);
  assert.deepEqual(configuration('factoredcompasswithoutcompass'),configuration('factoredfield'));
});
test('a transient indication stays registered to both endpoints of the action',()=>{
  const screen=page('bar');
  for(const frame of frames){
    const {publicPoint,width,height}=coordinates(frame,32,24);
    const before=screen.map(r=>r.slice()),after=screen.map(r=>r.slice());
    const [x,y]=publicPoint([7,13]);
    const changed=before.map(r=>r.slice());
    changed[y][x]=13;
    const input={...observation(before,menu),film:[before,changed,after],canUndo:true};
    const actual=inFrame(input,frame);
    assert.deepEqual(actual.rows,actual.film[0]);
    assert.deepEqual(actual.film[0],actual.film.at(-1));
    assert.equal(actual.film[1][13][7],13);
    assert.notEqual(actual.rows[13][7],13);
    assert.equal(actual.rows.length,height);
    assert.equal(actual.rows[0].length,width);
    assert(actual.canUndo);
    assert.equal(input.film[1][y][x],13);
  }
});
