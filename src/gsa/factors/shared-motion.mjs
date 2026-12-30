// Translate a learned physical consequence into another observer's
// coordinates. The observer never sees the donor's task, destination,
// budget, proposed command, route or future readings.
import {key,at,vector} from './scene.mjs';
import {situate} from './passage.mjs';

export const motionFields='asked available missing ambiguous mapped predictions forecasts plans shortened proposed issued confirmed contradicted unobserved intervened';
export const motionCounts=()=>Object.fromEntries(motionFields.split(' ').map(k=>[k,0]));
export function motionFrom(s,groups,drift){
  if(!drift?.rules.size||!groups?.length)return;
  return ({m,actor},stats)=>{
    // A single reference from the same public frame is necessary.
    // Permit an offset between the visible group and the centre of a
    // measured cell, but require compatible periods and signed axes.
    const matching=groups.filter(g=>g.rate===m.stride&&m.hit(g.center)===actor&&
      g.sign.every(x=>x===1));
    if(matching.length!==1){stats[matching.length?'ambiguous':'missing']++;return}
    const [g]=matching,read=drift.projector(s,g),seen=new Map();
    stats.mapped++;
    return tile=>{
      if(seen.has(tile))return seen.get(tile);
      const point=at(g.center,vector(actor.p,tile.p),m.stride);
      const q=read(point);
      let result;
      if(q){
        stats.predictions++;
        const to=m.hit(q.to);
        if(to&&to!==tile&&to!==actor&&
            key(at(g.center,vector(actor.p,to.p),m.stride))===key(q.to)){
          stats.forecasts++;
          result={from:tile.p,to:to.p,observations:q.earlier,contradictions:q.contradictions,
            alternatives:q.alternatives.length,ref:q.ref};
        }
      }
      seen.set(tile,result);
      return result;
    };
  };
}
export function composeMotion(plans,plain,stats){
  const shifted=plans.filter(t=>t.path.some(x=>x.edge.landing));
  if(!shifted.length)return plain;
  stats.plans+=shifted.length;
  const cost=t=>t.steps+t.risk;
  // Evaluate full routes under the additional hypothesis. The fallback
  // is retained if no connection via this effect can be constructed.
  const best=plans[0];
  if(!plain.length||cost(best)<cost(plain[0]))stats.shortened++;
  return plans;
}
export function nextMotion(choice,stats){
  const i=choice.path.findIndex(p=>p.edge.landing);
  if(i<0)return;
  stats.proposed++;
  return {after:i,...choice.path[i].edge.landing};
}
export function confirmMotion(view,n,forecast){
  if(!n||forecast?.after!==0)return;
  const measured=situate(n,view.ref)?.actor;
  if(measured)return key(measured.p)===key(forecast.to);
}
export function collectMotion(stats,view,n,test,actual,credit){
  const asked=test?.proof?.shift;
  if(asked?.after!==0)return;
  if(test.command.d!==actual){stats.intervened++;return}
  stats.issued++;
  const known=credit?undefined:confirmMotion(view,n,asked);
  stats[known==null?'unobserved':known?'confirmed':'contradicted']++;
  return known;
}
