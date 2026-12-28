// Shared geometry and public operators. Optimistic distances and
// reflected pairs propose subgoals. Only transition() supplies edges.
import {opposite,passable} from './geometry.mjs';
import {transition} from './processes.mjs';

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

// Distinguish places separated by uncertain crossings. These
// components only help retain different intermediate achievements.
export function topology(g,passGates=false){
  const zone=new Int16Array(g.count).fill(-1);
  let region=0;
  for(let i=0;i<g.count;i++){
    if(zone[i]>=0||g.wall[i]||g.water[i]||!passGates&&g.barrier[i])continue;
    const q=[i];zone[i]=++region;
    for(const j of q)for(let k=1;k<=4;k++){
      let p=g.step[k][j];
      if(p>=0&&zone[p]<0&&!g.wall[p]&&!g.water[p]&&(passGates||!g.barrier[p])){zone[p]=region;q.push(p)}
    }
  }
  return zone;
}

export function reach(g,span=true){
 const tables=new Map();
 return (i,j)=>{
   if(!tables.has(i))tables.set(i,distances(g,i,[],span));
   const d=tables.get(i)[j];
   return d<0?g.w+g.h:d;
 };
}

export function actions(g,s,menu,rules){
  const controls=menu.filter(k=>k>=1&&k<=5);
  if(menu.includes(6))for(const [i] of s.agents.entries())controls.push(-1-i);
  return controls.map(command=>({command,project(state){
    const result=transition(g,state,command,rules);
    if(result)return {state:result};
  }}));
}

// For equal travel on two rays meeting at a reflector, infer all
// pivot positions from a known endpoint. The other endpoint can be
// either a source or a destination. Dynamic blockers are left to the
// forward simulator.
export function* reflected(g,known,d,e){
  const open=passable(g);
  let pivot=known;
  for(let range=1;range<Math.max(g.w,g.h);range++){
    pivot=g.step[opposite(d)][pivot];
    if(!open(pivot))break;
    let other=pivot;
    for(let j=0;j<range&&open(other);j++)other=g.step[e][other];
    if(open(other))yield {pivot,other,range};
  }
}
