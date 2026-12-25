import {centreOf} from './centroid-field.mjs';
import {allocations,sameMask} from './centroid-paint.mjs';
import {action,contact,distance,span,legal,accepted,fulfilled} from './centroid-motion.mjs';

export function inverse(s,g,i,d){
  const n=g.ports.length;
  const fixed=g.ports.filter(j=>j!==i);
  return d.map((v,a)=>n*v-fixed.reduce((sum,j)=>sum+s.loc[j][a],0));
}
function* orders(indices){
  if(!indices.length){yield [];return}
  for(const v of indices)for(const q of orders(indices.filter(x=>x!==v)))yield [v,...q];
}
function prep(m,s,k){
  const others=m.groups.flatMap((g,i)=>i===k?[]:[centreOf(s,g)]);
  return {others,active:m.paints.filter((p,i)=>!s.spent.includes(i))};
}
function propose(m,s,k,i,p,t,env){
  if(!legal(m,p)||s.loc.some((u,j)=>span(p,u)<(i===j?3:5)))return;
  const g=m.groups[k],n=g.ports.length;
  let x=p[0],y=p[1];
  for(const j of g.ports)if(i!==j){x+=s.loc[j][0];y+=s.loc[j][1]}
  const q=[Math.floor(x/n),Math.floor(y/n)];
  if(!m.free[q[0]+m.w*q[1]]||env.others.some(b=>span(b,q)<5||span(b,p)<5))return;
  if(g.ports.some(j=>span(q,j===i?p:s.loc[j])<5))return;
  if(s.loc.some((u,j)=>i!==j&&span(q,u)<5))return;
  if(env.active.some(r=>r!==t&&contact(q,r.p)))return;
  return q;
}
function extend(m,node,i,p){
  const s=node.s;
  const a=s.focus===i?[p]:[s.loc[i],p];
  const t=action(m,{...s,focus:i},p);
  return {s:t.s,path:node.path.concat(a),cost:node.cost+a.length};
}
function residual(m,s,g,d){
  // If no single inverse is inside the field, favour a redistribution
  // which creates admissible slack in the remaining sum.
  let best=Infinity;
  for(const i of g.ports){
    const [x,y]=inverse(s,g,i,d);
    const lack=Math.max(0,3-x,x-m.w+3)+Math.max(0,2-y,y-m.h+3);
    best=Math.min(best,lack);
  }
  return best;
}
function targets(t,goal){
  const out=[];
  for(let r=0;r<=(goal?5:4);r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
    const p=[t.p[0]+i,t.p[1]+j];
    if(contact(t.p,p,goal))out.push(p);
  }
  return out;
}
// Plan in sums of unrounded anchor positions. A single click can jump
// between legal derived centres, even across a forbidden intermediate site.
export function aim(m,s,k,t,limit,width=14){
  const g=m.groups[k],n=g.ports.length,isGoal=m.targets.includes(t);
  const env=prep(m,s,k),ends=targets(t,isGoal);
  let beam=[{s,cost:0,path:[]}],best;
  const seen=new Map();
  for(let depth=0;beam.length&&depth<Math.min(limit,2*n+3);depth++){
    const options=[];
    for(const b of beam){
      m.visited++;
      const ports=g.ports.slice().sort((i,j)=>Number(j===b.s.focus)-Number(i===b.s.focus));
      for(const i of ports){
        const cost=b.cost+(b.s.focus===i?1:2);
        if(cost>limit||cost>=(best?.cost??Infinity))continue;
        let reached=false;
        for(const d of ends){
          const [x,y]=inverse(b.s,g,i,d);
          for(let u=0;u<n*n;u++){
            const p=[x+u%n,y+Math.floor(u/n)];
            if(propose(m,b.s,k,i,p,t,env)){
              const z=extend(m,b,i,p);
              if(isGoal?!sameMask(z.s.masks[k],t.mask):z.s.spent.length===s.spent.length)continue;
              best=z;reached=true;break;
            }
          }
          if(reached)break;
        }
        if(reached||cost+1>=Math.min(limit+1,best?.cost??Infinity))continue;
        for(const p of m.samples){
          const q=propose(m,b.s,k,i,p,t,env);
          if(!q||contact(q,t.p,isGoal))continue;
          const z=extend(m,b,i,p);
          const score=5*z.cost+distance(q,t.p)+.68*residual(m,z.s,g,t.p)/n;
          options.push({...z,score,key:[i,...q].join()});
        }
      }
    }
    if(best)return best;
    beam=[];
    options.sort((a,b)=>a.score-b.score);
    for(const z of options){
      if(seen.get(z.key)<=z.cost)continue;
      seen.set(z.key,z.cost);
      beam.push(z);
      if(beam.length>=width)break;
    }
  }
}
function supply(m,s,k,recipe,left,width){
  let best;
  for(const list of orders(recipe.need)){
    const stations=list.map(id=>m.paints[id]).concat(m.targets[recipe.goal]);
    let t=s;const path=[],links=[];
    for(const u of stations){
      const r=aim(m,t,k,u,Math.min(left,best?.path.length??Infinity)-path.length,width);
      if(!r)break;
      path.push(...r.path);t=r.s;
      links.push({end:path.length,k,at:u.p,mark:u.mask,goal:m.targets.includes(u)});
    }
    if(links.length!==stations.length||accepted(m,t,k)!==recipe.goal)continue;
    if(!best||path.length<best.path.length)best={path,links,s:t};
  }
  return best;
}
export function centroidPlan(m,limit,width=14){
  const choices=allocations(m);
  const first=m.groups.findIndex(g=>g.ports.includes(m.s.focus));
  const groups=[first,...m.groups.flatMap((_,i)=>i===first?[]:[i])];
  for(const a of choices)for(const order of orders(groups)){
    const path=[],links=[];
    let s=m.s;
    for(const k of order){
      const r=supply(m,s,k,a[k],limit-path.length,width);
      if(!r)break;
      for(const t of r.links)links.push({...t,end:t.end+path.length});
      path.push(...r.path);s=r.s;
    }
    if(fulfilled(m,s))return {path,links,choices:choices.length,assignment:a,visited:m.visited};
  }
}
