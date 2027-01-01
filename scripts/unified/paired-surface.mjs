// A synthetic movement environment in C. The destination is a visible
// site. Only the environment and the offline examiner can know the rule.
import assert from 'node:assert/strict';
import {frame,center} from './access-arcade.mjs';
export const laws=['two-way','forward','backward','local'];
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const inside=(s,[x,y])=>x>=0&&x<s.cols&&y>=0&&y<s.rows&&!s.holes.some(p=>same([x,y],p));
const next=(s,[x,y])=>[[x-1,y],[x,y-1],[x+1,y],[x,y+1]].filter(p=>inside(s,p));
function effect(s,p){
  const [a,b]=s.contacts;
  if((s.law==='two-way'||s.law==='forward')&&same(p,a))return b;
  if((s.law==='two-way'||s.law==='backward')&&same(p,b))return a;
  return p;
}
export function apparatus(s){
  assert(laws.includes(s.law)&&s.contacts.length===2&&!s.bridges.length&&!s.screens.length);
  assert([s.from,s.goal,...s.contacts,...s.decoys].every(p=>inside(s,p)));
  let at=s.from,left=s.budget,misses=0;
  const credit=()=>same(at,s.goal);
  function observation(){
    assert(!credit());
    return {frame:frame(s,{at,power:false}),menu:[6],remaining:left};
  }
  function move(command){
    assert(command?.d===6&&left>0&&!credit());
    assert(command.p.length===2&&command.p.every(i=>Number.isInteger(i)&&i>=0&&i<64));
    const address=next(s,at).find(p=>center(s,p).every((v,i)=>Math.abs(command.p[i]-v)<=3));
    left--;
    if(!address)misses++;
    else at=effect(s,address);
    return credit()?{credit:true}:{credit:false,menu:[6],frame:observation().frame};
  }
  return {observation,move,report:()=>({credit:credit(),misses,left})};
}
export function example(law='two-way'){
  return {cols:7,rows:5,from:[1,2],goal:[6,2],contacts:[[4,2],[0,4]],
    holes:[0,1,3,4].map(y=>[4,y]),screens:[],bridges:[],decoys:[],
    law,budget:15,x:8,y:12,style:0,merge:false,motion:0,inks:[1,2,3,4,5,6,7,8,9]};
}
