import {layerSearch} from './diverse-search.mjs';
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
function teams(g){
  const slots=g.sites.map(i=>distances(g,i,[],true));
  const scale=g.w+g.h;
  const f=(cost,j)=>cost[j]<0?scale:cost[j];
  // Separately estimate the effort of covering each destination and
  // the distance of every participant from an acceptable destination.
  return t=>{
    let cost=0;
    for(const a of t.agents){
      cost+=min(slots,d=>f(d,a));
      if(g.sites.includes(a))cost-=scale;
    }
    for(const d of slots)cost+=2*min(t.agents,a=>f(d,a));
    return cost+4*t.crates.length;
  };
}

// Regress the delivery of a block from a missing support. An agent
// that draws objects after itself would have to stand on the missing
// surface first. Use the push relation for this estimate. The search
// keeps every operator and checks the whole transition in both cases.
function hauling(g,rules,targets){
  const firm=i=>i>=0&&!g.wall[i]&&(!g.water[i]||targets.includes(i));
  const movers=rules.flatMap((r,index)=>r.translation&&r.from[0]>0&&!r.area?[index]:[]);
  if(!movers.length)return;
  function costs(p){
    const queue=[p],d=new Int16Array(g.count).fill(-1);
    d[p]=0;
    const options=Array.from({length:g.count},()=>[]);
    for(const next of queue)for(let direction=1;direction<=4;direction++){
      const i=g.step[direction][next];
      if(!firm(i))continue;
      const from=g.step[direction][i];
      if(!firm(from))continue;
      if(d[i]<0){d[i]=d[next]+1;queue.push(i)}
      if(d[i]===d[next]+1)options[i].push({from,next});
    }
    return {p,d,options};
  }
  const banks=targets.map(costs),seen=new Map();
  const size=g.w+g.h;
  function dist(i,j){
    if(!seen.has(i))seen.set(i,distances(g,i));
    const d=seen.get(i)[j];
    return d<0?size:d;
  }
  return t=>{
    const missing=targets.filter(p=>!t.bridges.includes(p));
    if(!missing.length)return 0;
    const empty=missing.filter(p=>!t.crates.includes(p));
    const boxes=t.crates.filter(i=>!missing.includes(i));
    let total=0,staging=size,nearest=size;
    for(const i of boxes){
      let f=size,here=size;
      for(const v of banks){
        if(!empty.includes(v.p)||v.d[i]<0)continue;
        const k=v.d[i];
        if(k>f)continue;
        if(k<f){here=size;f=k}
        for(const o of v.options[i]){
          if(t.crates.includes(o.from)||t.crates.includes(o.next))continue;
          for(const j of movers)here=Math.min(here,dist(o.from,t.agents[j])+Number(j!==t.turn));
        }
      }
      total+=f;
      staging=Math.min(staging,here);
      nearest=Math.min(nearest,here+f*2);
    }
    const deficit=Math.max(0,empty.length-boxes.length);
    return deficit*size*6+missing.length*size/2+empty.length*3*size/10+
      total*4+(boxes.length?nearest*1.4+staging*.5:0);
  };
}
function missingSupports(g,s,rules){
  if(!s.crates.length||rules.some(t=>t.permute))return;
  for(const c of g.conditions){
    const gaps=c.linked.filter(t=>t.submerged).map(t=>t.i);
    if(gaps.length<2||gaps.length>s.crates.length+s.bridges.length)continue;
    // A switch in a blind recess cannot be loaded by a straight push.
    // Keeping the crossing safe after departure deserves its own estimate.
    const pass=i=>i>=0&&!g.wall[i]&&!g.water[i];
    if(!c.plates.some(p=>g.step.slice(1).every(m=>!pass(m[p])||!pass(m[m[p]]))))continue;
    return hauling(g,rules,gaps);
  }
  // A controllable middle support between two voids can connect
  // islands if the missing adjacent supports are supplied permanently.
  for(const c of g.conditions)for(const t of c.linked){
    if(t.reversed||!t.dir)continue;
    const axes=[t.dir,t.dir%2?t.dir+1:t.dir-1];
    const gaps=axes.map(d=>g.step[d][t.i]);
    if(!gaps.every(i=>g.water[i])||gaps.some((p,k)=>{
      const u=g.step[axes[k]][p];
      return u<0||g.wall[u]||g.water[u];
    }))continue;
    const supply=hauling(g,rules,gaps);
    if(!supply||gaps.filter(i=>!s.bridges.includes(i)).length>s.crates.length)continue;
    const approach=c.plates.map(i=>distances(g,i,[],true));
    return v=>{
      const cost=supply(v);
      return cost?cost+2*min(approach,d=>min(v.agents,i=>d[i]<0?g.w+g.h:d[i])):0;
    };
  }
}

// Distinguish places separated by uncertain crossings. These
// components only help retain different intermediate achievements.
function topology(g){
  const zone=new Int16Array(g.count).fill(-1);
  let region=0;
  for(let i=0;i<g.count;i++){
    if(zone[i]>=0||g.wall[i]||g.water[i]||g.barrier[i])continue;
    const q=[i];zone[i]=++region;
    for(const j of q)for(let k=1;k<=4;k++){
      let p=g.step[k][j];
      if(p>=0&&zone[p]<0&&!g.wall[p]&&!g.water[p]&&!g.barrier[p]){zone[p]=region;q.push(p)}
    }
  }
  return zone;
}
function coverage(g){
  const zone=topology(g);
  const goals=g.sites,regions=goals.map(i=>zone[i]);
  const N=g.w+g.h;
  const groups=g.conditions.filter(c=>c.linked.length);
  const inputs=groups.flatMap(c=>c.plates);
  const dist=new Map();
  const metric=(i,j)=>{
    if(!dist.has(i))dist.set(i,distances(g,i,[],true));
    const d=dist.get(i)[j];return d>=0?d:N;
  };
  const vector=t=>{
    const z=t.agents.map(i=>zone[i]);
    let score=0;
    for(let i of t.agents){
      if(goals.includes(i))score-=N;
      if(regions.includes(zone[i]))score-=N;
      score+=min(goals,k=>metric(i,k));
    }
    const loose=t.crates.concat(t.mirrors,t.threats);
    let remain=false;
    for(let c of groups){
      // The need for a cause can cease after all actors have crossed.
      const need=c.linked.some(t=>!t.reversed)&&z.some(k=>!regions.includes(k));
      for(let i of c.plates){
        if(loose.includes(i)||t.covered?.includes(i)){if(need)score-=N;continue}
        if(!need)continue;
        remain=true;score+=min(loose,u=>metric(u,i),N/2);
      }
    }
    if(remain&&loose.length){
      const use=loose.filter(i=>!inputs.includes(i));
      const near=min(use,i=>min(t.agents,u=>metric(i,u)));
      score+=Math.min(near,N/2)*1.5;
    }
    return score;
  };
  const key=t=>{
    const z=t.agents.map(p=>goals.includes(p)?-p-2:zone[p]);
    const loose=t.crates.concat(t.mirrors,t.threats);
    return z.join()+'/'+inputs.map(i=>loose.includes(i)?2:t.agents.includes(i)?1:0).join('')+
     '/'+t.bridges.join()+'/'+t.turn;
  };
  return {vector,key};
}

// A distance to the nearest destination alone can penalise a useful
// detour. Estimate the cost of the unsatisfied prerequisites first.
// This affects expansion order only. Every proposed route still has
// to satisfy the same transition function and the same budget.
function estimateTravel(g,s,rules,weights,factor,latent){
  if(weights.chains.length)return weights.formation;
  const shared=s.agents.length>1?teams(g):null;
  const supports=shared&&missingSupports(g,s,rules);
  if(supports)return t=>{
    const left=supports(t);
    return left?left+8*(g.w+g.h):2*shared(t);
  };
  if(weights.remote.length>1){
    if(g.gates.some(t=>t.submerged&&t.reversed))return t=>3*weights.orient(t);
    if(shared)return weights.orient;
  }
  const linked=g.conditions.filter(c=>c.linked.some(t=>!t.reversed));
  const mixed=g.gates.some(t=>t.reversed)&&linked.some(c=>c.plates.length>1);
  const exchange=rules.some(o=>o.permute);
  const area=rules.some(o=>o.area);
  if(shared&&(!linked.length||exchange||s.threats.length||mixed)){
    const reach=distances(g,s.agents[0]);
    const separate=g.sites.every(i=>reach[i]<0);
    return g.gates.length&&separate&&!area&&!mixed?t=>2*shared(t):shared;
  }
  if(latent||exchange||area&&weights.remote.length)return weights.orient;
  return t=>weights.ranked(t)*factor;
}

export function route(g,s,rules,left,{limit=50000,avoid,order,factor=1.5,investigate=false,unverified=[],menu=[1,2,3,4]}={}){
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
  const explore=unverified.map(a=>distances(g,a,[],true));
  // Test a new surface with a controlled body. A cargo left on it
  // may be irretrievable or needed for another crossing.
  const known=new Set(g.conditions.filter(c=>c.linked.length).flatMap(c=>c.plates));
  // Prefer informative approaches which leave a contact in place.
  // A tie between two short paths can conceal a costly recovery.
  const firm=i=>i>=0&&!g.water[i]&&!g.wall[i];
  const clear=i=>known.has(i)||g.step.slice(1).every(d=>firm(d[i]));
  const target=t=>unverified.some(i=>t.agents.includes(i)||clear(i)&&t.crates.includes(i));
  const trapped=explore.length?Array.from({length:g.count},(_,i)=>
    ![[1,2],[3,4]].some(([d,e])=>firm(g.step[d][i])&&firm(g.step[e][i]))):[];
  const approach=t=>2*min(explore,d=>min(t.agents,i=>d[i]<0?Infinity:d[i],g.w+g.h))-
    t.crates.reduce((v,i)=>v+(known.has(i)?2:trapped[i]||unverified.includes(i)&&!clear(i)?-g.w:0),0);
  const goal={holds:t=>(wins(g,t)||engages(t)||target(t))&&(done=true),worth:()=>0,charge:v=>v};
  const estimate=order?order(weights):explore.length?approach:
    estimateTravel(g,s,rules,weights,factor,latent.length>0);
  const run=(operators,n)=>alternatives(s,operators,[goal],{identify,remaining:left,limit:n,estimate,
    complete:()=>done,avoid:op=>avoid?.has(op.command)});
  let result=run(ops,limit),expanded=result.expanded;
  if(result.cut&&!result.paths.length&&s.agents.length>1&&g.conditions.length&&(s.mirrors.length||rules.some(t=>t.permute))){
    const {vector,key}=coverage(g);
    // Preserve the primitive action budget and the failed probes at the root.
    const active=ops.filter(t=>!avoid?.has(t.command));
    for(const width of [240,144,560]){
      const second=layerSearch(s,t=>t===s?active:ops,goal.holds,identify,key,vector,left,Math.min(limit,58000),width);
      expanded+=second.expanded;
      if(second.path)return {expanded,path:second.path};
    }
  }
  if(result.cut&&!result.paths.length&&s.mirrors.length&&controls.slice(0,4).join()==='1,2,3,4'){
    // A tied front can be exhausted by equivalent turns. Try the other
    // readings of the two axes before declaring the search unsuccessful.
    for(const [a,b]of [[4,2],[2,4],[3,1],[4,1],[1,4],[2,3],[3,2]]){
      const rev=x=>x%2?x+1:x-1;
      const rotated=[a,rev(a),b,rev(b)].map(d=>ops[d-1]).concat(ops.slice(4));
      result=run(rotated,Math.min(15500,Math.floor(limit/12)));
      expanded+=result.expanded;
      if(result.paths.length)break;
    }
  }
  return {expanded,cut:result.cut,path:result.paths[0]?.path};
}
