// Closure from reachable interventions, stopped at a potential change.
// Crossing a different intervention cannot be treated as an empty path.
// Each label (destination, cell) is a separate paid development.
import {key} from '../../factors/scene.mjs';

export function passages(x,menu,ends,cost,g){
  const b=cost.budget;
  if(!b.walks||!g.spend('formed',ends.size,1))return;
  b.walks--;
  const reverse=new Map(),front=[],links=new Map();
  const stats={targets:ends.size,cells:0,edges:0,peak:0};
  for(const [id,t]of x.sites){
    if(t.distinct&&!ends.has(id)&&!x.spent.has(id))continue;
    if(!g.spend('links',t.neighbors.length))return;
    for(const {d,to}of t.neighbors){
      if(!menu.includes(d)||x.blocked.has(id+'/'+d))continue;
      if(!reverse.has(to))reverse.set(to,[]);
      reverse.get(to).push({id,d});
    }
  }
  for(const end of ends){
    links.set(end,new Map());
    front.push({end,at:end,next:null,length:0});
  }
  for(let i=0;i<front.length;i++){
    if(!b.search)return;
    b.search--;stats.cells++;
    stats.peak=Math.max(stats.peak,front.length-i);
    const node=front[i],to=node.at,paths=links.get(node.end);
    for(const {id,d}of reverse.get(to)??[]){
      if(!g.spend('links',3))return;
      stats.edges++;
      if(paths.has(id))continue;
      const q={end:node.end,at:id,to,d,next:node.length?node:null,length:node.length+1};
      paths.set(id,q);
      if(!ends.has(id))front.push(q);
    }
  }
  return {stats,links};
}

export const distance=(paths,from,to)=>paths.links.get(to)?.get(from)?.length??Infinity;
export function route(paths,x,to,remaining,g){
  let t=paths.links.get(to)?.get(key(x.pose));
  if(!t||t.length>remaining||!g.spend('formed',t.length*2))return;
  const path=[];
  while(t){
    path.push({d:t.d,site:t.to});
    t=t.next;
  }
  return path;
}
