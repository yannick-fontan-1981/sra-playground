// A projected transition can exercise a necessary condition without
// entailing completion. Derive the contact AND the observation to make
// from the same obligation. A later observation can disclose other effects.
import {closed} from '../../factors/processes.mjs';
import {expenditure} from './surface-facts.mjs';
import {estimates} from './motion-bounds.mjs';

import {contacts} from './contact-status.mjs';

export function exercised(g,s,due){
  return contacts(s,due.plates)&&due.gates.every(p=>{
    const gate=g.barrier[p];
    const c=gate?.condition;
    return c?.op==='all'&&!gate.reversed&&c.plates.length===due.plates.length&&
      c.plates.every(i=>due.plates.includes(i))&&!closed(s,gate);
  });
}

// Removing an opportunity may raise the minimum resource bill even if
// it does not disconnect the optimistic graph. This is evidence about a
// relaxed walk, not an exclusion of other means such as remote control.
export function marginal(g,s,need,claims,part,settings){
  const assessed=[];
  const {walk,sites}=need;
  const targets=sites.map(site=>({site,prior:walk.to(site)?.count}));
  for(const {gates,plates}of claims){
    if(!part.pay(6*g.count+gates.length+sites.length))return;
    const wall=g.wall.slice();
    for(const i of gates)wall[i]=1;
    const excluding=expenditure({...g,wall},s,s.agents.filter(p=>!wall[p]));
    const positions=targets.map(({site,prior})=>{
      const next=wall[site]?undefined:excluding.to(site)?.count;
      return {site,before:prior??null,after:next??null,
        required:prior!=null&&(next==null||next>prior)};
    });
    const close=sites.some(p=>gates.some(i=>i===p||g.step.some(a=>a[p]===i)));
    const use=settings.uncut||(settings.localGate?close:positions.some(t=>t.required));
    assessed.push({gates,plates,positions,close,use});
  }
  part.stats.marginal=assessed;
  return claims.filter((_,i)=>assessed[i].use);
}

// An optimistic, re-evaluated distance to the cause of an effect. A
// moving participant can engage a site but cannot be left there for
// free. Once independent holders suffice, reorient toward the goal.
export function towards(g,plates,goals,ledger,options){
  const targets=[...new Set([...plates,...goals])];
  const fields=estimates(g,null,targets,false,ledger,true);
  if(!fields)return;
  const tables=new Map(targets.map((p,i)=>[p,fields[i]]));
  const scale=g.w+g.h;
  return s=>{
    const pending=plates.filter(p=>!s.crates.includes(p)&&!s.threats.includes(p)&&
      !s.mirrors.includes(p)&&!s.covered?.includes(p)&&
      !(options.transientHolders&&s.agents.includes(p)));
    const focus=pending.length?pending:goals;
    let distance=scale;
    for(const p of focus)for(const a of s.agents){
      const k=tables.get(p)[a];
      if(k>=0)distance=Math.min(distance,k);
    }
    const n=options.omitOccupancy?0:pending.length;
    return n*scale+(options.omitApproach?0:distance);
  };
}
