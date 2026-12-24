// Try serializing an assignment of movers to destinations. A subplan
// may change a shared surface or project other bodies. The next search
// is run on that simulated result, never on an untouched copy of the room.
import { bestFirst } from './best-first.ts';
import { relaySingleSteps } from '../sic/observed-relay-plan.ts';

const distance=(a,b)=>Math.abs((a%64)-(b%64))+Math.abs((a>>6)-(b>>6));
const key=s=>[s.actors,s.loads,s.reflectors,s.supports].join('/');
const costs=(path,who)=>path.reduce((v,s,i)=>v+1+Number((i?path[i-1].actor:who)!==s.actor),0);

export function attend(model,start,actor,goal,limit,guard,cap){
  const local={...model,controls:model.controls.map((a,i)=>i===actor?a:[])};
  return bestFirst(start,key,x=>distance(x.actors[actor],goal),
    x=>x.actors[actor]===goal,
    x=>relaySingleSteps(local,x).filter(t=>t.actor===actor&&guard(t))
      .map(step=>({step,pose:step.after,price:1})),
    limit,cap);
}
export function serializeGoals(m,s,who,left,guard=()=>true,{cap=6000,max=24}={}) {
  if(s.actors.length!==m.goals.length)return;
  let best,price=left+1,n=0;
  function join(state,active,path,done,goals,free){
    if(free<0||n>=max)return;
    if(!goals.length){
      const p=costs(path,who);
      if(p<price&&m.goals.every(g=>state.actors.includes(g))){best=path;price=p;}
      return;
    }
    if(!free)return;
    const actors=state.actors.map((p,i)=>i).filter(i=>!done.includes(i));
    actors.sort((a,b)=>Number(b===active)-Number(a===active));
    for(const i of actors){
      const targets=goals.slice().sort((a,b)=>distance(a,state.actors[i])-distance(b,state.actors[i]));
      for(const g of targets) {
        if(n++>=max)return;
        const capacity=Math.min(free,price-1-(left-free));
        if(capacity<0)continue;
        const leg=attend(m,state,i,g,capacity,t=>done.every(a=>t.after.actors[a]===state.actors[a])&&guard(t),cap);
        if(!leg)continue;
        join(leg.at(-1)?.after??state,leg.length?i:active,path.concat(leg),[...done,i],
          goals.filter(p=>p!==g),free-costs(leg,active));
      }
    }
  }
  join(s,who,[],[],m.goals,left);
  return best;
}
