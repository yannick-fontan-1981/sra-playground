import {distance,relay,services,transfers} from './impulse-access.mjs';
import {complete,signature} from './impulse-dynamics.mjs';

function* assignments(m,order=[...m.loads,...m.drivers],taken=[]){
  if(!order.length){yield taken;return}
  const [i,...rest]=order;
  for(const goal of m.parts[i].goals)if(!taken.includes(goal)){
    const copy=taken.slice();copy[i]=goal;
    yield* assignments(m,rest,copy);
  }
}
function priority(m,s,goal){
  let effort=0;
  for(const i of m.loads){
    const n=distance(m,s.p[i],goal[i]);
    if(n)effort+=5+3*Math.ceil(n/m.reach)+Math.min(...m.drivers.map(j=>distance(m,s.p[j],s.p[i])));
  }
  for(const i of m.drivers){
    const a=m.parts[i];
    const n=distance(m,s.p[i],goal[i]);
    if(!n)continue;
    const changes=transfers(m,a,goal[i]).cost.get(a.zone[s.p[i]])??1;
    effort+=n+changes*5;
  }
  return effort;
}
export function options(m,s,goal,limit){
  const all=[];
  const accept=({j,s:t})=>{
    const a=m.parts[j];
    if(a.kind==='pumps')return true;
    if(goal[j]===s.p[j])return false;
    if(a.kind!=='drivers')return true;
    const {cost}=transfers(m,a,goal[j]);
    return cost.get(a.zone[s.p[j]])>cost.get(a.zone[t.p[j]]);
  };
  for(const i of m.drivers){
    const g=goal[i];
    const {near,matches,reachable,different}=services(m,s,i,limit,g,accept);
    all.push(...matches);
    if(m.drivers.length>1&&!reachable&&different)
      all.push(...relay(m,s,i,limit,g,near));
  }
  return all;
}
export function planServices(m,limit,width=64){
  m.examined=0;
  let best,expanded=0;
  for(const goals of assignments(m)){
    const known=new Map();
    let beam=[{s:m.s,actions:[],chain:[]}];
    for(let depth=0;beam.length&&depth<Math.min(limit,2*m.parts.length+6);depth++){
      const next=new Map();
      for(const node of beam){
        if(node.actions.length>=(best?.actions.length??limit))continue;
        expanded++;
        const reach=(best?.actions.length-1||limit)-node.actions.length;
        if(reach<=0)continue;
        for(const e of options(m,node.s,goals,reach)){
          const length=node.actions.length+e.actions.length;
          if(length>limit||length>=(best?.actions.length??Infinity))continue;
          const k=signature(m,e.s);
          if(known.get(k)<=length)continue;
          known.set(k,length);
          const step={from:node.actions.length,end:length,source:e.i,body:e.j,to:e.s.p[e.j],kind:e.why};
          const candidate={s:e.s,actions:node.actions.concat(e.actions),chain:node.chain.concat(step)};
          if(complete(m,e.s)){best=candidate;continue}
          candidate.score=length+priority(m,e.s,goals);
          next.set(k,candidate);
        }
      }
      if(best)break;
      beam=[...next.values()].sort((a,b)=>a.score-b.score).slice(0,width);
    }
    if(best)break;
  }
  if(best)return {...best,expanded,examined:m.examined};
}
