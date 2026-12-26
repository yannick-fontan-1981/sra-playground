import assert from 'node:assert/strict';
import test from 'node:test';
import {encounter,fleeting,indication,learnObstruction,meaning} from '../../src/gsa/factors/legend-feedback.mjs';
import {displace} from '../../src/gsa/factors/layers.mjs';
import {readKey} from '../../src/gsa/factors/relative-keys.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const fixture=()=>{
 const a={a:2,b:4,walk:[6,8],walls:[7],box:{l:0,r:4,u:0,b:0},push:true};
 const b={a:8,b:6,walk:[7,2],walls:[4],box:{l:0,r:4,u:1,b:1},push:true};
 const before=[[7,7,6,6,2],[6,6,7,7,8]];
 const g={k:{mark:1},roles:[a,b],homes:[,2],conditions:[],portals:[],
    step:[[],[],[],[-1,0,1,2],[1,2,3,-1]]};
 return {a,b,before,g,s:{p:[0,3],v:[8,6,6,7],turn:0}};
};
test('a transient material sample distinguishes two views, an animated marker alone does not',()=>{
 const {a,b,before,g,s}=fixture();
 assert.equal(meaning(a,6),'support');assert.equal(meaning(b,6),'load');
 assert.equal(meaning(a,7),'barrier');assert.equal(meaning(b,7),'support');
 const flash=[[1,1,6,6,2],before[1]];
 const expected=encounter(g,s,4,displace(g,s,4));
 assert.equal(expected.expected,'support');
 const see=film=>indication(g,s,expected,before,before,film);
 assert.equal(see([flash,flash,before]).role,'barrier');
 assert.equal(see([before,before]),undefined);
 assert.equal(see([before]),undefined);
 assert.equal(see([[flash[0],[1,1,7,7,8]],before]),undefined);
 assert.equal(fleeting(a.box,before,flash,[flash,flash]),undefined);
 assert.equal(see([[[7,7,6,6,1],before[1]],before]),undefined);
});
test('a contradiction changes a simulation only for the measured actor and substrate',()=>{
 const {a,b,g,s}=fixture(),prediction=encounter(g,s,4);
 assert.deepEqual(displace(g,s,4).p,[1,3]);
 const failure={...prediction,role:'barrier',signal:7};
 assert.equal(learnObstruction(g,s,{...failure,role:'load'}),false);
 assert.equal(learnObstruction(g,s,{...failure,actor:1}),false);
 assert(learnObstruction(g,s,failure));
 assert.equal(displace(g,s,4),undefined);
 assert.equal(learnObstruction(g,s,failure),false);
 assert.equal(s.v[1],6);assert(!b.obstructions);
 assert.deepEqual(displace(g,{...s,v:[8,8,6,7]},4).p,[1,3]);
 assert.deepEqual(displace(g,{...s,p:[0,1]},4).p,[1,1]);
 assert.equal(a.obstructions.size,1);
});
test('a remote profile changes axes and colours without changing the role binding',()=>{
 const rows=Array.from({length:24},()=>Array(24).fill(0));
 for(const [k,[actor,load,wall,walk]] of [[5,3,4,6],[6,4,3,5]].entries()){
   const y=2+9*k;
   for(let j=0;j<6;j++)for(let i=0;i<9;i++)rows[y+j][i]=i<3?wall:j>=3?walk:i<6?actor:load;
 }
 rows[3][4]=2;
 for(const board of [rows,rows[0].map((_,x)=>rows.map(r=>r[x])),rows.map(r=>r.toReversed())]){
   const key=readKey(scan(board.map(r=>r.map(c=>(c+5)%16))));
   assert(key);assert.equal(key.cards.length,2);
   assert.equal(key.selected,10);
   const card=key.cards[key.turn];
   assert.deepEqual(card.walk,[11]);assert.deepEqual(card.walls,[9]);
   assert.deepEqual(card.pair.slice().sort((a,b)=>a-b),[8,10]);
 }
});

test('a refused push projects the obstruction beyond its load while a rear coupling stays local',()=>{
  const {g,s,a}=fixture();
  const sample=v=>{
    const state={...s,v};
    return encounter(g,state,4,displace(g,state,4));
  };
  const wall=sample([8,4,7,7]);
  assert.equal(wall.expected,'load');
  assert.equal(wall.response,'barrier');
  assert.equal(wall.beyond,7);
  const train=sample([8,4,4,7]);
  assert.equal(train.response??train.expected,'load');
  assert.equal(train.beyond,4);
  a.push=false;
  const reverse=sample([8,4,7,7]);
  assert.equal(reverse.response??reverse.expected,'load');
});
