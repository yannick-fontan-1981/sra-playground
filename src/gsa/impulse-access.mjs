import {dirs} from './fitted-bodies.mjs';
import {evolve,hit} from './impulse-dynamics.mjs';

const route=node=>{
  const path=[];
  for(let p=node;p.prev;p=p.prev)path.push(p.d);
  if(node.start)path.push(node.start);
  return path.reverse();
};
const walk=(node,d,t)=>({s:t,d,prev:node,start:node.start,n:node.n+1});
export const distance=(m,p,q)=>Math.abs(p%m.w-q%m.w)+Math.abs(Math.floor(p/m.w)-Math.floor(q/m.w));

// Explore until a second object moves. A timed transition of the traveller
// itself remains a walk edge. Keep the phase even when the position repeats.
export function access(m,s,i,limit,visit){
  const n=m.tiles.length;
  const start=s.focus===i?0:5+i;
  const head={s:{...s,focus:i},n:+!!start,start};
  const todo=[head],seen=new Uint8Array(n*m.cycle);
  seen[s.p[i]+n*s.time]=1;
  const near=new Map();
  for(const node of todo){
    const before=node.s,p=before.p[i];
    if(node.n>limit)continue;
    if(!near.has(p))near.set(p,node);
    if(node.n===limit)continue;
    for(const d of dirs){
      const z=evolve(m,before,d);
      if(!z)continue;
      const t=z.s,q=t.p[i],k=q+n*t.time;
      const changed=t.p.findIndex((r,j)=>j!==i&&r!==before.p[j]);
      if(changed>=0){
        if(visit)visit(changed,walk(node,d,t),z);
        continue;
      }
      if(seen[k])continue;
      seen[k]=1;
      todo.push(walk(node,d,t));
    }
  }
  m.examined+=todo.length;
  return near;
}

export function services(m,s,i,limit,goal,accept){
  const a=m.parts[i],matches=[];
  const tested=new Set();
  const near=access(m,s,i,limit,(j,last,z)=>{
    const t=last.s,b=m.parts[j];
    if(b.kind==='drivers'&&b.zone[s.p[j]]===b.zone[t.p[j]])return;
    const id=[j,t.p[j],t.p[i],...m.loads.map(u=>t.p[u])].join('/');
    if(tested.has(id))return;
    tested.add(id);
    const why=z.loaded>=0?'transmit':'indirect';
    const item={s:t,actions:route(last),why,i,j};
    if(accept(item))matches.push(item);
  });
  if(s.p[i]!==goal&&near.has(goal)){
    const node=near.get(goal);
    matches.push({s:node.s,actions:route(node),i,j:i,why:'dock'});
  }
  return {near,matches,reachable:near.has(goal),different:a.zone[s.p[i]]!==a.zone[goal]};
}

function projectAlone(m,a,p,d){
  const v=m.delta[d];
  let n=0;
  while(n<m.reach||a.space[p]===2){
    if(!a.space[p+v])break;
    p+=v;n++;
  }
  if(a.space[p]===1)return p;
}

// Work backwards from a desired region. Since walking across the separating
// surface is impossible, set up a flight with a compatible region of arrival.
export function transfers(m,a,goal){
  const wanted=a.zone[goal];
  a.routes??=new Map();
  if(a.routes.has(wanted))return a.routes.get(wanted);
  const edges=[],cost=new Map([[wanted,0]]);
  for(let p=0;p<a.space.length;p++)if(a.zone[p])for(const d of dirs){
    const q=projectAlone(m,a,p,d);
    if(!q||a.zone[p]===a.zone[q])continue;
    edges.push({p,q,d,from:a.zone[p],to:a.zone[q]});
  }
  for(let more=true;more;){
    more=false;
    for(const {from,to} of edges)if(cost.has(to)&&(!cost.has(from)||cost.get(to)+1<cost.get(from))){
      cost.set(from,cost.get(to)+1);more=true;
    }
  }
  const useful=edges.filter(e=>cost.get(e.from)>cost.get(e.to));
  const value={useful,cost};
  a.routes.set(wanted,value);
  return value;
}

// Reaching the launch seat is a task for both bodies. Test a shortest
// access of the passenger, then solve the operator's access in that future.
export function relay(m,s,i,limit,goal,near){
  const a=m.parts[i],arrivals=[];
  const {useful}=transfers(m,a,goal);
  const seen=new Set();
  for(const {p,q,d} of useful){
    const rider=near.get(p);
    if(!rider||rider.n>=limit)continue;
    const waiting=p===s.p[i]?s:rider.s;
    for(const j of m.drivers)if(j!==i){
      const b=m.parts[j],faces=b.contact[i].faces[d];
      const stands=faces.map(v=>p+v).filter(x=>b.zone[x]&&
        b.zone[x]===b.zone[waiting.p[j]]&&hit(m,waiting,j,x)===-1);
      if(!stands.length)continue;
      let approach;
      for(const u of stands){
        const n=rider.n+distance(m,u,waiting.p[j])+1;
        if(n>limit)continue;
        if(!approach)approach=access(m,waiting,j,limit-rider.n-1);
        const node=approach.get(u);
        if(!node)continue;
        const z=evolve(m,node.s,d);
        if(!z||z.loaded!==i||z.s.p[i]!==q)continue;
        const k=[i,j,p,u,q].join('/');
        if(seen.has(k))continue;
        seen.add(k);
        const first=p===s.p[i]?[]:route(rider);
        arrivals.push({s:z.s,actions:first.concat(route(node),d),i:j,j:i,why:'relay'});
      }
    }
  }
  return arrivals;
}
