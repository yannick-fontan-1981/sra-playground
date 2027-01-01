// A visible object can hide an earlier support. Preserve a provisional
// value only when all predictions compatible with the other observations
// agree. A provisional value cannot teach its own provenance.
import {key} from './surface-facts.mjs';

const cover=(s,p)=>['agents','mirrors','crates','threats'].find(k=>s[k].includes(p));
export function inspectSupport(x,observed,view,cost,options={}){
  const {state:s}=observed;
  const history=x.unread??=new Map();
  if(!view.from.bridges.length&&!history.size)return;
  const readings=[];
  for(const [site,h]of history)if(!cover(s,site)){
    readings.push({site,observation:s.bridges.includes(site)?'confirmed':'refuted',age:h.age+1});
    history.delete(site);
  }
  const hidden=view.from.bridges.filter(p=>cover(s,p)&&!s.bridges.includes(p));
  if(hidden.length&&cost.assess(0,view.ways.length*(2+view.from.bridges.length)+s.bridges.length)){
    const raw=key(s),matches=view.ways.filter(t=>key({...t.state,
      bridges:t.state.bridges.filter(p=>!hidden.includes(p))})===raw);
    if(matches.length)for(const site of hidden){
      const unanimous=matches.every(t=>t.state.bridges.includes(site));
      const age=(history.get(site)?.age??0)+1;
      readings.push({site,observation:'hidden',holder:cover(s,site),age,unanimous,used:unanimous&&!options.noCarry});
      if(!unanimous||options.noCarry)continue;
      history.set(site,{age});
      s.bridges.push(site);
    }
    s.bridges.sort((a,b)=>a-b);
  }
  return readings.length?readings:undefined;
}