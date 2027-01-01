// A local calculator rebuilt from the common packet. The historical
// scene, chosen project and victory test are not part of this input.
import {transition,identify} from '../../factors/processes.mjs';
import {frontier} from './proximity.mjs';

const directions=[0,1,2,3,4];
export const wet=(g,s,p)=>g.water[p]&&!s.bridges.includes(p);
export const key=identify;
export function geometry(x){
  const {places:{length:count},pool}=x,{w}=pool;
  const h=count/w;
  const wall=new Uint8Array(count),water=new Uint8Array(count);
  for(const i of pool.walls)wall[i]=1;
  for(const i of pool.water)water[i]=1;
  const axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]],delta=[0,-w,w,-1,1];
  const step=directions.map(d=>Int32Array.from({length:count},(_,i)=>{
    const x=i%w+axis[d][0],y=Math.floor(i/w)+axis[d][1];
    return x>=0&&x<w&&y>=0&&y<h?i+delta[d]:-1;
  }));
  const gates=pool.gates.map(t=>({...t})),barrier=new Array(count);
  for(const t of gates)barrier[t.i]=t;
  const conditions=pool.conditions.map(t=>{
    const condition={plates:t.plates,op:t.op,linked:t.gates.map(i=>barrier[i])};
    for(const u of condition.linked)u.condition=condition;
    return condition;
  });
  return {w,h,count,axis,delta,step,wall,water,gates,barrier,conditions,
    simultaneous:pool.simultaneous,reflectors:pool.reflectors,disproved:new Set(pool.disproved)};
}

export function controls(menu,g,state){
  const ops=menu.filter(i=>i>0&&i<=4||i===5&&g.reflectors.length);
  if(menu.includes(6))for(const [k]of state.agents.entries())if(k!==state.turn)ops.push(-1-k);
  return ops;
}

export function command(x,s,d){
  return d<0?{d:6,p:x.places[s.agents[-1-d]].slice()}:{d};
}
export function advance(g,s,d,rules,watch){
  return transition(g,s,d,rules,watch);
}

// Relax all obstacles other than solid walls. Counting paid sites
// lexicographically before travel gives a lower bound for walking.
// Neither the activation of a gate nor an alternative transport is
// implied by this bound. Ties do not prefer any particular actor.
export function expenditure(g,s,origins=s.agents){
  const unit=g.count+1,dist=new Float64Array(g.count).fill(Infinity);
  const predecessor=new Int32Array(g.count).fill(-1);
  const todo=frontier();
  for(const i of new Set(origins)){dist[i]=0;todo.add({i,value:0},0)}
  let visited=0;
  for(let node;(node=todo.remove());){
    const {i,value}=node;
    if(value!==dist[i])continue;
    visited++;
    for(let d=1;d<=4;d++){
      const p=g.step[d][i];
      if(p<0||g.wall[p])continue;
      const next=value+1+(wet(g,s,p)?unit:0);
      if(dist[p]<=next)continue;
      dist[p]=next;predecessor[p]=i;
      todo.add({i:p,value:next},next);
    }
  }
  function to(site){
    if(!Number.isFinite(dist[site]))return;
    const charges=[],walk=[];
    for(let p=site;p>=0;p=predecessor[p]){
      walk.push(p);
      if(predecessor[p]>=0&&wet(g,s,p))charges.push(p);
    }
    return {count:charges.length,steps:walk.length-1,charges:charges.reverse(),walk:walk.reverse()};
  }
  return {to,visited,predecessor,dist};
}
