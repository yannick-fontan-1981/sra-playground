// Look for an arrangement that can be reused by more than one actor.
// A candidate consists of a launch, a destination and all the other
// supports which must stay usable during successive journeys.
import { partitions, origins } from './rendezvous.mjs';
import { walks, crossing } from './crossing.mjs';
import { bestFirst } from './best-first.ts';
import { stepsUsed } from './conditional-surfaces.mjs';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { cuts, secure } from './dependencies.mjs';
import { keepExits } from './conditional-evidence.mjs';

const distance=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
const key=({s:x,who})=>[x.actors,x.reflectors,x.loads,x.supports,x.subjects??[],who].join('/');
const persistent=(x,p)=>x.loads.includes(p)||x.reflectors.includes(p);

export function stations(m,s) {
  const arrival=partitions(m,s);
  if(s.actors.some(p=>arrival.has(p))||!m.platforms?.length||!s.reflectors.length)return [];
  const controls=[...new Set([...m.gates.filter(g=>arrival.has(g.cell)&&!g.closedWhenPressed)
    .map(g=>g.control),...m.platforms.filter(t=>t.activeWhenPressed).map(t=>t.control)])]
    .filter(p=>p!=null);
  if(controls.length>s.reflectors.length+s.loads.length-1)return [];
  const sites=[];
  for(const [i,from] of s.reflectors.entries()){
    const sub={...m,arms:[m.arms[i]]};
    for(const p of m.floor){
      if(arrival.has(p)||controls.includes(p))continue;
      const starts=origins(sub,{reflectors:[p]},arrival);
      const usable=[...starts.keys()].filter(q=>!controls.includes(q));
      if(usable.length)sites.push({i,from,p,launch:usable,controls});
    }
  }
  return sites.sort((a,b)=>b.launch.length-a.launch.length||distance(a.from,a.p)-distance(b.from,b.p));
}

function assemble(m,s,who,left,guard,request) {
  const {i,p,controls}=request;
  const mobile=x=>[...x.loads,...x.reflectors.filter((_,j)=>j!==i)];
  const rank=({s:x})=>{
    const holding=mobile(x);
    const distances=holding.map(q=>new Map(controls.map(k=>[k,distance(q,k)])));
    const cost=minimumAssignment(controls,distances,60);
    return 7*distance(x.reflectors[i],p)+cost*4+controls.filter(q=>!holding.includes(q)).length*11;
  };
  const steady=x=>x.reflectors[i]===p&&controls.every(q=>persistent(x,q));
  const expand=walks({...m,trigger:''},guard);
  let nodes=0;
  const chain=bestFirst({s,who},key,rank,({s:x})=>steady(x),
    x=>{
      nodes++;
      return expand(x).filter(t=>mobile(t.pose.s).length>=controls.length);
    },left,3400)?.flat();
  if(!chain)return {nodes};
  const active=chain.at(-1)?.actor??who;
  const free=left-stepsUsed(chain,who);
  const after=chain.at(-1)?.after??s;
  const rest=crossing(m,after,active,free,t=>guard(t)&&steady(t.after),{cap:5400,wet:4});
  return {nodes:nodes+rest.nodes,prefix:stepsUsed(chain,who),path:rest.path&&chain.concat(rest.path)};
}

export function coordinated(m,s,who,left,guard) {
  const controls=cuts(m,s);
  if(!s.reflectors.length&&controls.length>1&&s.loads.length>=controls.length){
    const viable=keepExits(m,s);
    const result=secure(m,s,who,left,t=>guard(t)&&viable(t),controls,14000);
    if(result?.path)return {method:'maintain-exits',result,provenance:{controls,tail:result.free}};
  }
  const attempts=[];
  for(const request of stations(m,s).slice(0,4)){
    const result=assemble(m,s,who,left,guard,request);
    attempts.push({request,nodes:result.nodes});
    if(result.path)return {method:'reusable-passage',result,provenance:{preparation:result.prefix,attempts}};
  }
}
