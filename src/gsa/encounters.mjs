import { chambers, population } from './chambers.mjs';

const count=(a,f)=>a.filter(f).length;
const contents=(s,rooms)=>s.bodies.filter(b=>rooms.has(b.room));
const incident=(g,z)=>g.sides.filter(r=>z.has(r)).length;
const has=(b,k)=>b.ink===k;

export function readEncounters(rows){
  const graph=chambers(rows);
  if(!graph)return;
  const s=population(graph,rows);
  if(!s||s.opened.size)return;
  const labels=new Set(s.bodies.map(b=>b.ink));
  const goal=s.bodies.filter(b=>s.bodies.every(t=>t===b||(t.size<b.size&&t.ink!==b.ink)));
  if(goal.length!==1||labels.size<3)return;
  const offers=[];
  const local=graph.rooms.map((_,i)=>s.bodies.filter(b=>b.room===i&&b!==goal[0]));
  for(const [k,g]of graph.gates.entries()){
    const [left,right]=g.sides.map(i=>local[i]);
    const counts=new Map();
    for(const x of left)for(const y of right){
      if(x.size!==y.size||x.ink===y.ink)continue;
      const id=[x.ink,y.ink,x.size].join();
      if(!counts.has(id))counts.set(id,{x,y,n:0});
      counts.get(id).n++;
    }
    for(const {x,y,n}of counts.values()){
      const pair=[x,y].sort((a,b)=>count([...left,...right],t=>has(t,b.ink))-count([...left,...right],t=>has(t,a.ink)));
      offers.push({k,score:n,total:left.length+right.length,source:pair[0].ink,
        partner:pair[1].ink,size:x.size});
    }
  }
  const [seed]=offers.sort((a,b)=>b.score-a.score||b.total-a.total);
  if(!seed)return;
  return {graph,goal:goal[0],labels,seed,offers};
}

const area=(g,s,rooms)=>{
  const a=new Set(rooms);
  for(const r of a)for(const e of g.edges[r])if(s.opened.has(e.gate))a.add(e.to);
  return a;
};
function paths(g,s,from){
  const todo=[{group:from,path:[]}],seen=new Set(from);
  for(const {group,path}of todo)for(const q of group)for(const e of g.edges[q]){
    if(seen.has(e.to))continue;
    const next=area(g,s,[e.to]);
    for(const t of next)seen.add(t);
    todo.push({group:next,path:[...path,e.gate]});
  }
  return todo.slice(1).map(({group,path})=>({group,path,bodies:contents(s,group)}));
}
export function suggest(m,s,left,pivot){
  const {graph:g,seed,goal,offers,labels}=m;
  const choices=g.gates.map((_,i)=>i).filter(i=>!s.opened.has(i));
  if(!choices.length)return;
  if(!s.opened.size)return {k:seed.k,reason:'initial'};
  const cluster=area(g,s,g.gates[seed.k].sides);
  const active=contents(s,cluster);
  const target=s.bodies.find(b=>b.ink===goal.ink);
  if(!target)return;
  const adult=active.filter(t=>!labels.has(t.ink)&&t.size>seed.size).sort((a,b)=>b.size-a.size);
  const current=adult[0]?.size??0;
  // Distances between already linked rooms can still matter. Let the
  // caller select the point of departure, retaining all feasible roots.
  const ordered=pivot!=null&&cluster.has(pivot)?area(g,s,[pivot]):cluster;
  const seen=paths(g,s,ordered);
  const toGoal=seen.find(t=>t.bodies.includes(target))?.path??[];
  const spare=left-toGoal.length;
  const match=(a,c,size)=>a.some(t=>has(t,c)&&(size==null||size===t.size));
  const food=seen.filter(t=>!t.bodies.includes(target));
  const outside=offers.filter(o=>!incident(g.gates[o.k],cluster)&&!s.opened.has(o.k));
  const select=(k,reason)=>({k,reason,current,need:target.size,toGoal,spare});
  const via=(t,reason)=>select(t.path[0],reason);
  if(toGoal.length&&spare<=0)return select(toGoal[0],'deadline');
  if(current<target.size){
    const nutrient=t=>match(t.bodies,seed.partner,seed.size);
    const population=t=>match(t.bodies,seed.source);
    const parallel=food.find(t=>t.bodies.some(q=>!labels.has(q.ink)));
    if(parallel)return via(parallel,'coordinate');
    if(!adult.length){
      if(match(active,seed.partner,seed.size)&&outside.length)return select(outside[0].k,'parallel');
      const partner=food.find(nutrient);
      if(partner)return via(partner,'prepare');
    }
    if(toGoal.length===1&&adult.length>1&&outside.length)return select(outside[0].k,'mature');
    // Prefer a detour via usable material if none lies on the direct path.
    const supply=food.filter(population);
    const canGrow=supply.some(q=>q.path.every((k,i)=>k===toGoal[i]));
    if(!canGrow&&supply.length)return via(supply[0],'supplement');
  }
  if(toGoal.length)return select(toGoal[0],'approach');
  return select(choices[0],'advance');
}

export const criteria=['emergence','largest','population','diversity','available','mass'];
export function loci(m,s){
  if(!s.opened.size)return;
  const rooms=[...area(m.graph,s,m.graph.gates[m.seed.k].sides)];
  const rows=rooms.map(r=>{
    const local=s.bodies.filter(t=>t.room===r);
    const gained=local.filter(t=>!m.labels.has(t.ink));
    return {emergence:Math.max(0,...gained.map(t=>t.size)),
      largest:Math.max(0,...local.map(t=>t.size)),population:local.length,
      diversity:new Set(local.map(t=>t.ink)).size,
      available:count(m.graph.edges[r],e=>!s.opened.has(e.gate)),
      mass:local.reduce((v,t)=>v+t.size,0)};
  });
  return {rooms,rows};
}
