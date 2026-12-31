// Development targets for the frozen source in U690a. No actor may
// import this file. The ordinary interface exports one image at a time.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';

export function schedules(){
  const out=[];
  for(const [n,f,marks]of [[3,1,[1,2]],[4,2,[0,3]],[5,2,[0,2,4]],[5,3,[1,3]]]){
    for(const law of ['conditional','finite','refusal']){
      for(const remaining of new Set([n,n+marks.length,n+2*marks.length+1])){
        out.push({n,f,marks,law,remaining});
      }
    }
  }
  return out;
}
const ink=[
  [3,7,11,6,1,9,14],[12,2,0,8,15,11,5],
  [5,0,8,10,4,1,15],[11,13,7,8,0,5,2]
];
function turn([x,y],k){
  while(k-->0)[x,y]=[63-y,x];
  return [x,y];
}
const centers=[[11,10],[32,10],[53,12],[22,30],[45,32]];
const near=(p,q,r=5)=>p&&p.every((x,i)=>Math.abs(x-q[i])<=r);
function drawing(spec,v,s){
  const [ground,paint,...colors]=ink[v];
  const frame=Array.from({length:64},()=>Array(64).fill(ground));
  function square(p,r,c,hollow){
    const [x,y]=turn(p,v);
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)
      if(!hollow||Math.max(Math.abs(i),Math.abs(j))===r)frame[y+i][x+j]=c;
  }
  for(let j=0;j<spec.n;j++){
    const site=centers[j];
    square(site,5,colors[j],true);
    if(s.results[j])square(site,s.results[j],paint);
    else if(s.primed===j)square(site,0,paint);
  }
  for(const [k,j]of spec.marks.entries()){
    const site=[11+19*k,47];
    square(site,3,colors[j],true);
    if(s.hidden.includes(j))square(site,1,paint);
  }
  for(let i=0;i<s.units;i++)square([12+i*12,58],1,paint);
  return frame;
}
const start=spec=>({results:Array(spec.n).fill(0),primed:-1,units:spec.f,hidden:spec.marks.slice()});
const complete=s=>s.results.every(Boolean);
function transition(spec,s,id){
  if(id===-1){
    const j=s.primed;
    if(j<0)return {...s,primed:s.results.indexOf(0)};
    return {...s,results:s.results.with(j,2),primed:-1};
  }
  if(id<0||s.results[id]||!s.units)return s;
  const matched=s.hidden.includes(id);
  if(spec.law==='refusal'&&matched||spec.law==='opposite'&&!matched)return s;
  const granted=spec.law==='conditional'&&matched;
  return {results:s.results.with(id,1),units:s.units-1+Number(granted),
    hidden:granted?s.hidden.filter(i=>i!==id):s.hidden,primed:s.primed===id?-1:s.primed};
}

// Independent of the policies. Outside the buttons every pixel is a no-op.
export function minimum(spec){
  const queue=[[start(spec),0]],seen=new Set();
  for(const [s,k]of queue){
    if(complete(s))return k;
    const id=JSON.stringify(s);
    if(seen.has(id))continue;
    seen.add(id);
    for(let j=-1;j<spec.n;j++)queue.push([transition(spec,s,j),k+1]);
  }
}

// Is there a contingent plan for all *solvable* members of an
// observational equivalence class? Exclude impossible instances explicitly.
// All components of s are visible in the raster, including partial samples.
export function distinguishable(spec,pool=['conditional','finite','refusal']){
  const laws=pool.filter(law=>minimum({...spec,law})<=spec.remaining);
  const memo=new Map();
  function prove(s,left,possible){
    if(complete(s))return true;
    if(s.results.filter(v=>!v).length>left)return false;
    const key=JSON.stringify([s,left,possible]);
    if(memo.has(key))return memo.get(key);
    for(let j=-1;j<spec.n;j++){
      const bins=new Map();
      for(const law of possible){
        const next=transition({...spec,law},s,j);
        const label=JSON.stringify(next);
        if(!bins.has(label))bins.set(label,{next,laws:[]});
        bins.get(label).laws.push(law);
      }
      if([...bins.values()].every(b=>prove(b.next,left-1,b.laws))){
        memo.set(key,true);
        return true;
      }
    }
    memo.set(key,false);
    return false;
  }
  return {laws,guarantee:!!laws.length&&prove(start(spec),spec.remaining,laws)};
}

export function reserveWorld(spec,v){
  let s=start(spec),remaining=spec.remaining;
  const draw=()=>({frame:drawing(spec,v,s),menu:[5,6],remaining});
  return {
    draw,
    opening:digest(draw()),
    send(c){
      assert(remaining>0&&!complete(s));
      const id=c.d===5?-1:centers.slice(0,spec.n).findIndex(p=>near(c.p,turn(p,v)));
      assert(c.d===5||c.d===6&&c.p?.length===2&&c.p.every(i=>Number.isInteger(i)&&i>=0&&i<64));
      if(c.d===5||id>=0)s=transition(spec,s,id);
      remaining--;
      return complete(s)?{credit:true}:{credit:false,...draw()};
    }
  };
}
