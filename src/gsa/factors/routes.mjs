// A goal can be blocked by a set of equivalent sites. Compute the
// cuts on the optimistic surface. The estimates only order search.
// Feasibility is established by the projected transitions themselves.
import {alternatives} from './search.mjs';
import {identify,transition,wins,closed} from './processes.mjs';

export function distances(g,from,exclude=[],span=false){
  const queue=[from],dist=new Int16Array(g.count).fill(-1);
  dist[from]=0;
  for(const i of queue){
    for(let k=1;k<=4;k++){
      const j=g.step[k][i];
      if(j<0||dist[j]>=0||g.wall[j]||g.water[j]&&!span||exclude.includes(j))continue;
      dist[j]=1+dist[i];queue.push(j);
    }
  }
  return dist;
}
const disjoint=(s,ds)=>s.agents.some(i=>ds.every(d=>d[i]<0));
const constraints=(g,s,span)=>{
  const goals=g.sites.map(i=>distances(g,i,[],span));
  const cut=[];
  if(disjoint(s,goals))return {goals,cut};
  for(const c of g.conditions){
    const blocking=c.linked.filter(t=>!t.reversed).map(t=>t.i);
    if(!blocking.length)continue;
    if(!disjoint(s,g.sites.map(i=>distances(g,i,blocking,span))))continue;
    cut.push(c);
  }
  return {goals,cut};
};
const min=(xs,f,cap=Infinity)=>{
  let v=cap;
  for(const x of xs){const a=f(x);if(a<v)v=a}
  return v;
};
export function rankRoutes(g,start,options={}){
  const {goals,cut}=constraints(g,start,false);
  const tables=new Map();
  const metric=k=>{
    if(!tables.has(k))tables.set(k,distances(g,k));
    return tables.get(k);
  };
  const measure=(a,b)=>{
    const v=a[b];
    return v<0?g.w+g.h:v;
  };
  const closeness=(s,sites)=>min(sites,x=>min(s.agents,t=>measure(metric(x),t)),g.w+g.h);
  const toward=s=>{
    let score=0;
    for(const d of goals)score+=min(s.agents,t=>measure(d,t));
    return score;
  };
  // A closing barrier directed towards a required site can deliver
  // a chain of carriers even when the actor cannot stand on the far
  // side. Regress that contact along the direction of propagation.
  const chains=[];
  for(const v of cut)for(const p of v.plates)for(const c of g.conditions){
    for(const gate of c.linked){
      if(!gate.dir||!gate.reversed||v===c)continue;
      let line=[gate.i],i=gate.i;
      while((i=g.step[gate.dir][i])>=0&&!g.wall[i]&&!g.water[i]){
        if(i===p){
          const barrier=line.find(k=>v.linked.some(t=>t.i===k&&t.reversed));
          if(barrier!=null){
            const exit=distances(g,g.sites[0],[barrier]);
            const [u,r]=g.axis[gate.dir],[x,y]=g.cells[barrier].p;
            const unserved=g.cells.map(({p:[a,b]})=>(a-x)*u+(b-y)*r>=0);
            chains.push({p,c,line,exit,unserved});
          }
          break;
        }
        if(line.length>start.crates.length)break;
        line.push(i);
      }
    }
  }
  const formation=s=>{
    let cost=toward(s);
    for(const {p,c,line,unserved,exit} of chains){
      if(s.crates.includes(p)&&s.agents.every(i=>exit[i]>=0))continue;
      const staged=line.filter(t=>s.crates.includes(t)).length;
      const missing=line.length-staged;
      const unplaced=s.crates.filter(t=>!line.includes(t));
      const where=line[0];
      // Loading can isolate a supply. Prefer staging resources on
      // the side from which the next intervention remains possible.
      const stranded=unplaced.filter(t=>unserved[t]).length;
      cost+=missing*(line.length*2+3)+stranded*line.length*g.w+(s.crates.includes(where)?closeness(s,c.plates):0);
    }
    return cost;
  };
  const direct=constraints(g,start,true);
  const remote=cut.length?cut:direct.cut.length?direct.cut:g.conditions.filter(c=>c.linked.some(t=>
    !t.reversed&&g.sites.some(z=>z===t.i||metric(z)[t.i]===1)));
  const spans=new Map();
  const span=k=>{
    if(!spans.has(k))spans.set(k,distances(g,k,[],true));
    return spans.get(k);
  };
  const cover=remote.flatMap(t=>t.plates);
  const orient=s=>{
    const objects=s.crates.concat(s.threats,s.mirrors);
    const open=cover.filter(t=>!objects.includes(t)&&!s.covered?.includes(t));
    const targets=open.length?open:g.sites;
    let score=open.length*(g.w+g.h)+min(targets,t=>min(s.agents,j=>measure(span(t),j)))*2;
    for(const t of open)score+=min(objects,i=>cover.includes(i)?Infinity:measure(span(t),i),g.w+g.h)*.6;
    return score;
  };
  const ranked=s=>{
    let cost=toward(s),needs=0;
    for(const c of cut){
      for(const p of c.plates){
        if(s.crates.includes(p)||s.threats.includes(p)||s.mirrors.includes(p))continue;
        const d=metric(p);
        const shift=min(s.crates,t=>measure(d,t),g.w+g.h);
        needs+=1+shift;
      }
    }
    if(needs){
      cost+=needs*3+closeness(s,s.crates);
    }
    return cost;
  };
  return {toward,ranked,cut,formation,chains,orient,remote};
}
export function route(g,s,rules,left,{limit=50000,avoid,order,factor=1.5,investigate=false,menu=[1,2,3,4]}={}){
  const weights=rankRoutes(g,s);
  const controls=menu.filter(k=>k>=1&&k<=5);
  if(menu.includes(6))for(const [i] of s.agents.entries())controls.push(-1-i);
  const ops=controls.map(command=>({command,project(state){
    const result=transition(g,state,command,rules);
    if(result)return {state:result};
  }}));
  let done=false;
  const latent=investigate?weights.remote.filter(c=>c.plates.length&&c.linked.some(t=>!t.reversed&&closed(s,t))):[];
  const engages=t=>latent.length&&latent.every(c=>c.plates.every(i=>t.crates.includes(i)||
    t.mirrors.includes(i)||t.threats.includes(i)||t.covered?.includes(i)));
  const goal={holds:t=>(wins(g,t)||engages(t))&&(done=true),worth:()=>0,charge:v=>v};
  const estimate=order?order(weights):weights.chains.length?weights.formation:(latent.length||rules.some(t=>t.permute||t.area&&weights.remote.length))?weights.orient:t=>weights.ranked(t)*factor;
  const result=alternatives(s,ops,[goal],{identify,remaining:left,limit,estimate,
    complete:()=>done,avoid:op=>avoid?.has(op.command)});
  return {expanded:result.expanded,cut:result.cut,path:result.paths[0]?.path};
}
