// Offline upper bounds, independent of model induction and planning.
// Each panel has eight binary sites, so at most 256 configurations.
// A configuration is represented here by its eight visible bits.
// Transitions are enumerated by scanning recipients, independently
// of the rendering simulator's construction from emitters.
import assert from 'node:assert/strict';
import {ring,same,validate} from './referential-world.mjs';

const bits=v=>v.reduce((n,b,j)=>n+b*2**j,0);
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function transitions(world,s){
  return world.panels.map((p,k)=>ring.map(([x,y],i)=>{
    const signal=world.marks[8*k+i];
    return bits(ring.map(([a,b],j)=>i===j?
      Number(!signal.length||s!=='remote'):
      Number(s!=='contact'&&signal.some(([u,v])=>x+u===a&&y+v===b))));
  }));
}
function distances(acts){
  const queue=[0],dist=Array(256).fill(Infinity);
  dist[0]=0;
  for(const v of queue){
    for(const m of acts){
      const w=v^m;
      if(dist[w]===Infinity){
        dist[w]=1+dist[v];queue.push(w);
      }
    }
  }
  return dist;
}
const parts=state=>each(state.length/8,i=>bits(state.slice(8*i,8*i+8)));
const compact=x=>Number.isFinite(x)?x:null;
function shortest(world,rule){
  const cols=transitions(world,rule.scope);
  const table=cols.map(distances);
  const target=parts(rule.goal);
  const dist=state=>state.reduce((t,x,i)=>t+table[i][x^target[i]],0);
  const initial=parts(world.start),d=dist(initial);
  const after=cols.flatMap((a,k)=>a.map(m=>1+dist(initial.with(k,initial[k]^m))));
  return {d,after,dist,cols};
}
export function ceiling(world,rules){
  validate(world,rules);
  const limit=world.limit;
  const plans=rules.map(q=>shortest(world,q));
  const affordable=plans.filter(v=>v.d<=limit).length;
  const [l,r]=plans;
  const commonGoal=same(rules[0].goal,rules[1].goal);
  let joint;
  if(commonGoal){
    // Effects commute. In a successful policy the first separating
    // operation can be moved to the front, since no earlier observation
    // selected between worlds. Alternatively the entire solution can
    // consist only of identical columns in both worlds.
    const shared=l.cols.map((a,k)=>distances(a.filter((v,j)=>r.cols[k][j]===v)));
    const target=parts(rules[0].goal);
    const plain=parts(world.start).reduce((t,v,k)=>t+shared[k][v^target[k]],0);
    const test=l.cols.flatMap((a,k)=>a.flatMap((m,j)=>m===r.cols[k][j]?[]:
      [Math.max(l.after[8*k+j],r.after[8*k+j])]));
    joint=Math.min(plain,...test);
  }else{
    // With identical effects the first differentiating observation is
    // credit (or its absence). Visit one end, then reach the other.
    assert.deepEqual(l.cols,r.cols);
    joint=Math.min(l.d+r.dist(parts(rules[0].goal)),r.d+l.dist(parts(rules[1].goal)));
  }
  const robust=joint<=limit;
  if(robust)assert.equal(affordable,2);
  const viableFirst=each(world.start.length,i=>i).filter(i=>plans.every(p=>p.after[i]<=limit));
  return {steps:plans.map(p=>compact(p.d)),joint:compact(joint),affordable,
    possible:robust?2:Math.min(1,affordable),viableFirst,commonGoal,
    identicalEffects:same(l.cols.flat(),r.cols.flat())};
}
