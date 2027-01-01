// Synthetic examiner only. No solver or graph of the solver is imported.
// Each switch is a candidate cause, never an instruction to the reader.
import assert from 'node:assert/strict';

export const laws=['reciprocal','release','inert','alternate'];
const id=([x,y])=>x+','+y;
const equal=(p,q)=>id(p)===id(q);
const has=(set,p)=>set.some(q=>equal(p,q));
const inRange=(s,[x,y])=>x>=0&&y>=0&&x<s.cols&&y<s.rows;
const neighbors=(s,[x,y])=>[[x-1,y],[x,y-1],[x+1,y],[x,y+1]].filter(p=>inRange(s,p)&&!has(s.holes,p));
function starts(s){return {at:s.from,power:false}}
function allowed(s,a,p){
  if(has(s.screens,p))return a.power;
  if(has(s.bridges,p))return !(a.power&&s.law!=='release');
  return true;
}
function successor(s,a,to){
  const contact=has(s.contacts,to);
  const power=s.law==='reciprocal'?contact?!a.power:a.power:
    s.law==='release'?contact||a.power:s.law==='alternate'?!a.power:false;
  return {at:to,power};
}
export function twist(p,k){
  let [x,y]=p;
  if(k>=4)y=63-y;
  for(let i=0;i<(k&3);i++)[x,y]=[63-y,x];
  return [x,y];
}
export function center(s,p){
  return twist([s.x+p[0]*8,s.y+p[1]*8],s.motion);
}

export function frame(s,a){
  const [voidInk,base,cue,player,exit,lhs,rhs,accent,trim]=s.inks;
  const arr=Array.from({length:64},()=>Array(64).fill(voidInk));
  const live=neighbors(s,a.at).filter(p=>allowed(s,a,p));
  for(let j=0;j<s.rows;j++)for(let i=0;i<s.cols;i++){
    const p=[i,j];
    if(has(s.holes,p))continue;
    const open=allowed(s,a,p),available=has(live,p),mark=has(s.contacts,p)||has(s.decoys??[],p);
    const group=has(s.screens,p)?lhs:has(s.bridges,p)?rhs:null;
    const ground=open?available?cue:base:group;
    for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){
      const [x,y]=twist([s.x+8*i+u,s.y+8*j+v],s.motion);
      assert(x>0&&x<63&&y>0&&y<63);
      const horizontal=s.style?v:u,vertical=s.style?u:v;
      let ink=ground;
      if(group!=null){
        if(Math.abs(horizontal)===2&&Math.abs(vertical)<3)ink=accent;
        if(open&&Math.abs(vertical)===2&&Math.abs(horizontal)<2)ink=group;
      }
      if(mark){
        if(Math.abs(horizontal)+Math.abs(vertical)<=2)ink=horizontal<0?lhs:rhs;
        if(horizontal===0&&vertical===0)ink=s.merge?player:trim;
      }
      if(equal(p,s.goal)&&Math.abs(horizontal)+Math.abs(vertical)===2)ink=exit;
      if(equal(p,a.at)){
        if((Math.abs(vertical)<=1&&horizontal===0)||
          (Math.abs(horizontal)<=1&&vertical===0)||
          (s.style?horizontal===1&&vertical===1:horizontal===-1&&vertical===-1))ink=player;
      }
      arr[y][x]=ink;
    }
  }
  return arr;
}

export function apparatus(spec){
  assert(laws.includes(spec.law));
  let a=starts(spec),left=spec.budget,credit=false,misses=0;
  function observation(){
    assert(!credit);
    return {frame:frame(spec,a),menu:[6],remaining:left};
  }
  function move(command){
    assert(!credit&&left>0&&command?.d===6);
    assert(command.p.length===2&&command.p.every(x=>Number.isInteger(x)&&x>=0&&x<64));
    left--;
    const requested=neighbors(spec,a.at).find(p=>center(spec,p).every((k,i)=>Math.abs(k-command.p[i])<=3));
    if(requested&&allowed(spec,a,requested))a=successor(spec,a,requested);
    else misses++;
    credit=equal(a.at,spec.goal);
    return credit?{credit:true}:{credit:false,frame:frame(spec,a),menu:[6]};
  }
  return {observation,move,report:()=>({credit,left,misses})};
}

// Development example, disjoint from the later draw by construction.
export function example(law='reciprocal'){
  return {cols:7,rows:5,holes:[],from:[1,2],goal:[6,2],contacts:[[1,0],[4,0]],
    screens:Array.from({length:5},(_,i)=>[3,i]),bridges:Array.from({length:5},(_,i)=>[5,i]),
    x:8,y:12,style:0,merge:false,motion:0,inks:[1,2,3,4,5,6,7,8,9],budget:17,law};
}
