// Synthetic populations. Nothing is sampled on import. A draw is fixed
// independently of acquisition, costs, and all of the learners' choices.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {development,forward,initialModel} from './indicator-world.mjs';
import {limits} from './indicator-limits.mjs';

export const families=['neighbor','rays','controls','leap'];
export const block=16;
const count=n=>Array.from({length:n},(_,i)=>i);
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function random(seed){
  let tick=0;
  const pick=n=>{
    assert(n>0);
    const v=parseInt(hash([seed,tick++]).slice(0,12),16)/2**48;
    return Math.floor(n*v);
  };
  const shuffle=a=>{
    const out=a.slice();
    for(let t=out.length;t>1;t--){
      const i=pick(t);
      [out[i],out[t-1]]=[out[t-1],out[i]];
    }
    return out;
  };
  return {pick,shuffle};
}

function panel(m,seed,r){
  // Sixteen different unordered pairs of cardinalities. The source
  // panel is excluded structurally, before generating any geometry.
  const sizes=count(6).flatMap(a=>count(a+1).flatMap(b=>a===1&&b===1?[]:[[1+a,1+b]]));
  const order=random([seed,'sizes']).shuffle(sizes);
  const index=m.serial;
  const [x,y]=r.shuffle(order[index]);
  const n=1+x+y;
  const places=r.shuffle(count(16)).slice(0,n).map(i=>[7+i%4*16+r.pick(3)-1,7+Math.floor(i/4)*16+r.pick(3)-1]);
  const pool=r.shuffle(count(n)),goal=pool.pop();
  return {...m,places,count:n,start:-1,goal,banks:[pool.slice(0,x),pool.slice(x)],width:1};
}

function corridors(m,ray,r){
  const w=m.width,h=m.count/w;
  const path0=ray?[0,1,...count(h-1).map(k=>(k+1)*w+1),...count(w-2).map(k=>(h-1)*w+2+k)]:
    [0,...count(h-1).map(k=>(k+1)*w),...count(w-1).map(k=>(h-1)*w+1+k)];
  const path1=[0,...(ray?[w-1]:count(w-1).map(k=>k+1)),...count(h-1).map(k=>w*(k+2)-1)];
  const sx=r.pick(2),sy=r.pick(2),swap=r.pick(2);
  const move=i=>{
    const x=sx?w-1-i%w:i%w,y=sy?h-1-Math.floor(i/w):Math.floor(i/w);
    return swap?x*h+y:y*w+x;
  };
  const paths=[path0.map(move),path1.map(move)];
  const width=swap?h:w;
  const start=move(0),goal=move(w*h-1);
  const base={...m,origin:swap?m.origin.toReversed():m.origin,width,start,goal};
  const links=paths.flatMap(path=>path.slice(1).map((v,i)=>[path[i],v]));
  if(ray){
    const arrows=count(m.count).map(()=>[[1,0],[-1,0],[0,1],[0,-1]][r.pick(4)]);
    for(const [i,j]of links)arrows[i]=[Math.sign(j%width-i%width),Math.sign(Math.floor(j/width)-Math.floor(i/width))];
    return [{...base,arrows},paths];
  }
  const cuts=count(m.count).flatMap(i=>[i+1,i+width]
    .filter(j=>j<m.count&&(j===i+width||j%width)&&!links.some(t=>t.includes(i)&&t.includes(j))&&r.pick(4)===0)
    .map(j=>[i,j]));
  return [{...base,cuts},paths];
}

function jumps(m,r){
  // Two disjoint arcs of a cycle. Building a feasible population by
  // construction avoids rejecting random failures in either physics.
  const jump=[[1,2],[1,1],[0,2],[1,3]][m.serial%4];
  const n=m.count,w=m.width;
  const can=(i,j)=>{
    const d=[Math.abs(i%w-j%w),Math.abs(Math.floor(i/w)-Math.floor(j/w))].sort((a,b)=>a-b);
    return d.every((x,k)=>x===jump[k]);
  };
  const links=count(n).map(i=>r.shuffle(count(n).filter(j=>can(i,j))));
  // Choose a start by shuffling vertices. A cycle of length >=4
  // exists for each sampling rectangle and step in the contract.
  function seek(path,minimum){
    const next=links[path.at(-1)];
    if(path.length>=minimum&&next.includes(path[0]))return path;
    if(path.length>=10)return;
    for(const v of next)if(!path.includes(v)){
      const trial=seek(path.concat(v),minimum);
      if(trial)return trial;
    }
  }
  const roots=r.shuffle(count(n));
  let path;
  for(const minimum of [8,6,4]){
    for(const i of roots){
      path=seek([i],minimum);
      if(path)break;
    }
    if(path)break;
  }
  assert(path);
  const mid=2+r.pick(path.length-3);
  return [{...m,jump,start:path[0],goal:path[mid]},[path.slice(0,mid+1),[path[0],...path.slice(mid).reverse()]]];
}

export function sample(seed,family,serial){
  const r=random([seed,family,serial]);
  const w=4+r.pick(2),h=4+r.pick(2),step=w===4&&h===4?14:12;
  const origin=[w,h].map(n=>step/2+1+r.pick(63-n*step));
  const base={width:w,count:w*h,origin,step,colors:r.shuffle(count(16)).slice(0,9),
    turned:!!r.pick(2),polarity:1,cause:0,exclusive:(serial+Math.floor(serial/4))%4!==3,serial};
  if(family==='controls')return panel(base,seed,r);
  const [m,routes]=family==='leap'?jumps(base,r):corridors(base,family==='rays',r);
  const banks=r.shuffle(routes.map(route=>{
    const free=route.slice(1,-1);
    return r.shuffle(free).slice(0,1+r.pick(Math.min(3,free.length)));
  }));
  assert(!banks[0].some(x=>banks[1].includes(x)));
  return {...m,banks};
}

export const sources=family=>({
  neighbor:[1,2],rays:[2,0],controls:[0,1],leap:[2,0]
})[family].map(i=>development()[i]);

// Isomorphism invariant of the command graph with two unordered
// contributor roles, ignoring color, screen coordinates and vertex IDs.
// A collision is conservatively treated as a single cluster.
export function structure(m){
  const ids=count(m.count),remote=!!m.places;
  const states=ids.map(i=>({...initialModel(m),at:remote?m.start:i}));
  const graph=states.map((s,i)=>ids.filter(j=>{
    if(i===m.goal||j===i)return false;
    if(j!==m.goal)return forward(m,s,j).state!==s;
    const t={...s,used:m.banks[m.cause]};
    return forward(m,t,j).credit;
  }));
  const inbound=ids.map(i=>ids.filter(j=>graph[j].includes(i)));
  function form(banks){
    let t=ids.map(i=>i===m.goal?'goal':i===m.start?'start':String(banks.findIndex(g=>g.includes(i))));
    for(let u=0;u<ids.length;u++){
      const label=list=>list.map(j=>t[j]).sort();
      t=ids.map(i=>hash([t[i],label(graph[i]),label(inbound[i])]));
    }
    return hash([remote,t.sort()]);
  }
  return [form(m.banks),form(m.banks.toReversed())].sort()[0];
}

export function drawPopulation(seed){
  assert.match(seed,/^[0-9a-f]{32}$/);
  return families.flatMap(family=>{
    const reference=sources(family).map(structure);
    return count(block).map(serial=>{
      const m=sample(seed,family,serial);
      const id=family+'-'+serial,signature=structure(m);
      const limit=limits(m);
      assert(Number.isFinite(limit.early)&&Number.isFinite(limit.late));
      return {id,family,m,signature,collision:reference.includes(signature),limit};
    });
  });
}
