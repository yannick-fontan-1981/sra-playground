import test from 'node:test';
import assert from 'node:assert/strict';
import {ControlStudy,contradictions,askChannel} from '../../src/gsa/factors/control-study.mjs';
import {Meanings} from '../../src/gsa/factors/control-alphabet.mjs';
import {unit} from '../../src/gsa/factors/scene.mjs';
import {injections} from '../../src/gsa/factors/permutation.mjs';
const chart=()=>new Meanings({trust:{belief:.875,yes:6,no:6}},'contrast');
const setup=()=>{
  const m=chart();
  m.note(1,[{heading:2,mask:0}]);
  m.note(2,[{heading:3,mask:0}]);
  return new ControlStudy(m);
};
const board=(x,y,left=32,seq=0,ink=3)=>({o:{
  frame_hash:[x,y,ink].join(),observation_ref:'sample'+seq,state:'NOT_FINISHED',levels_completed:0,
  available_action_refs:[1,2,3,4].map(k=>'ACTION'+k)},
  rows:Array.from({length:15},(_,j)=>Array.from({length:15},(_,i)=>i===x&&j===y?ink:0)),
  left,canReset:true,canUndo:true});
test('a held display response is insufficient and conflicting readings cannot authorize a test',()=>{
  const a=[[0,0,2],[0,0,3],[0,0,0]],b=[[0,2,0],[0,0,1],[0,0,0]];
  assert.deepEqual(contradictions([a]),[]);
  assert.deepEqual(contradictions([a,b]),[]);
  assert.deepEqual(contradictions([b,b]),[[0,1],[1,2]]);
  const c=setup(),s=board(6,6,9);
  c.initial(s,8);c.investigate(s);
  assert.equal(c.propose(s),undefined);
  c.investigate({...board(6,6),canReset:false});
  assert.equal(c.propose(s),undefined);
});
test('a nonspatial query partitions a rectangular vocabulary while respecting unavailable operations',()=>{
  const fit=injections([[0,0,0,0],[0,0,0,0],[0,0,Infinity,Infinity]]);
  const p=askChannel([{fit,count:[2,2,0]}],[0,0,0]);
  assert.equal(p.i,2);
  assert.deepEqual(p.possible,[0,1]);
  assert.equal(p.n,12);
  assert.notEqual(askChannel([{fit,count:[1,2,0]}],[0,0,0],new Set([2])).i,2);
});
test('test a changed keyboard, pay for restoration, replan once and retain the new dictionary',()=>{
  const c=setup(),first=board(5,5);
  let x=6,y=6,b=board(x,y,30,2);
  c.initial(first,9);c.investigate(b);
  let probes=0,paid=0;
  for(let i=3;i<14;i++){
    const d=c.propose(b);
    assert(d);paid++;
    if(d.host){
      assert.equal(d.host,'reset');
      const restored=board(5,5,b.left-1,i);
      assert.equal(c.learn(restored).exact,true);
      b=restored;break;
    }
    const k=Number(d.action.action_ref.slice(6)),heading=k%4+1;
    const [dx,dy]=unit[heading];
    b=board(x+=dx,y+=dy,b.left-1,i);
    assert(c.learn(b).changed);
    probes++;
  }
  assert.equal(paid,probes+1);
  assert(b.left>=9);
  assert.deepEqual([1,2,3,4].map(d=>c.meaning.advise(d).key),[4,1,2,3]);
  c.initial(b);c.investigate(b);
  assert.equal(c.propose(b),undefined);
});
test('an unexplained change can be undone, an unfaithful undo voids the local continuation',()=>{
  const c=setup(),s=board(4,4),u=board(7,7,20,3);
  c.initial(s);c.investigate(u);c.propose(u);
  const v=board(7,7,19,4,1);
  assert.equal(c.learn(v).naming,undefined);
  assert.equal(c.propose(v).host,'undo');
  const w=board(7,7,18,5,9);
  assert.deepEqual(c.learn(w),{undo:true,exact:false});
  assert.equal(c.propose(w).host,'reset');
  assert.equal(c.learn(board(4,4,17,6)).exact,true);
});
test('a credit on a probe closes the investigation immediately',()=>{
  const c=setup(),s=board(5,5),b=board(6,6,29,2);
  c.initial(s);c.investigate(b);c.propose(b);
  const u=board(6,7,28,3);u.o.levels_completed=1;
  assert.equal(c.learn(u).credit,true);
  assert.equal(c.propose(u),undefined);
});
