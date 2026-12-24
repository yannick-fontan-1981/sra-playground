import {bestFirst} from './best-first.ts';
import {tips,matching,response,segments,overlap,end,stateId} from './linked-rods.mjs';

const code=s=>String.fromCharCode(...s.map(t=>(t.len<<4)+(t.dx+1)*3+(t.dy+1)));
const tipCost=(m,p)=>Math.min(...m.targets.map(([x,y])=>Math.abs(p[0]-x)+Math.abs(p[1]-y)))/m.n;
export function residual(m,s){
  return tips(m,s).reduce((n,p)=>n+tipCost(m,p),0);
}
export function seek(m,start,budget,limit=50000,k=1.7){
  let expanded=0;
  const steps=bestFirst(start,code,s=>k*residual(m,s),s=>matching(m,s),s=>{
    expanded++;
    const options=[];
    const excluded=m.refused?.size?stateId(s):undefined;
    for(const op of m.operations){
      if(excluded&&m.refused.has(excluded+'/'+op.idx))continue;
      const {s:pose,blocked}=response(m,s,op);
      if(blocked)continue;
      options.push({pose,step:op.idx,price:1});
    }
    return options;
  },budget,limit);
  return {steps,expanded};
}
// A free rotation can have a large configuration space even when there
// are few controls. First seek a route for the carrying chain. Its swept
// envelope defines an independent clearance problem for other assemblies.
// Revalidate the full composition without the relaxation before bidding.
function separated(m,s,budget){
  const main=new Set(m.operations.filter(o=>!o.sign&&o.direct).flatMap(o=>o.affected));
  if(!main.size)return;
  let changed;
  do{
    changed=false;
    for(const o of m.operations)if(o.affected.some(i=>main.has(i)))
      for(const i of o.affected)if(!main.has(i)){main.add(i);changed=true}
  }while(changed);
  const rest=new Set(s.flatMap((_,i)=>main.has(i)?[]:[i]));
  if(!rest.size)return;
  const fixed=m.index.filter(i=>rest.has(i)).map(i=>end(m,s[i]));
  if(fixed.some(([x,y])=>!m.targets.some(([u,v])=>x===u&&y===v)))return;
  const sub={...m,ignored:rest,index:m.index.filter(i=>main.has(i)),
    targets:m.targets.filter(([x,y])=>!fixed.some(([u,v])=>x===u&&y===v)),
    operations:m.operations.filter(o=>main.has(o.sources[0]))};
  const free=seek(sub,s,budget,60000,1.9);
  if(!free.steps)return;
  const envelope=new Map();
  let v=s;
  for(const k of free.steps){
    v=response(sub,v,m.operations[k]).s;
    for(const i of main){
      const area=segments(m,v[i]);
      envelope.set(area.join(),area);
    }
  }
  let expanded=free.expanded;
  const assisting=m.operations.filter(o=>rest.has(o.sources[0]));
  const aux={...m,index:m.index.filter(i=>rest.has(i)),targets:fixed};
  const clear=t=>{
    for(const j of rest){
      const a=segments(m,t[j]);
      for(const area of envelope.values())if(overlap(m,a,area))return false;
    }
    return matching(aux,t);
  };
  const prefix=bestFirst(s,code,t=>residual(aux,t),clear,t=>{
    expanded++;
    return assisting.flatMap(op=>{
      const a=response(m,t,op);
      return a.blocked?[]:[{pose:a.s,step:op.idx,price:1}];
    });
  },budget-free.steps.length,12000);
  if(!prefix)return;
  const steps=prefix.concat(free.steps);
  v=s;
  for(const k of steps){
    if(m.refused?.size&&m.refused.has(stateId(v)+'/'+k))return;
    const actual=response(m,v,m.operations[k]);
    if(actual.blocked)return;
    v=actual.s;
  }
  if(matching(m,v))return {steps,expanded,clearance:prefix.length,envelope:envelope.size};
}
export function corridor(m,s,budget){
  return separated(m,s,budget)??seek(m,s,budget);
}
