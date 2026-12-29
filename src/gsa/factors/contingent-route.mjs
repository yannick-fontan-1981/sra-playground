// A failed simulation can mean that a prerequisite was misread. Vary
// one type of relation, keep the roles, goals and operators in place,
// then cross-check the proposed action sequences under every survivor.
import {quantifiers,applies} from './cohorts.mjs';
import {responseAt} from './condition-branches.mjs';
import {configure,transition,wins,closed} from './processes.mjs';
import {route} from './routes.mjs';
import {encoded} from './collections.mjs';

export const contingencyCounts=()=>({called:0,blocked:0,laws:0,refuted:0,duplicates:0,
  searched:0,expanded:0,solved:0,plans:0,simulated:0,supported:0,robust:0,
  chosen:0,selected:0,paid:0,granted:0,denied:0,credited:0});
const profile=(op,k)=>Array.from({length:k+1},(_,n)=>applies(op,n,k)!==applies(op,0,k));

export function viable(g,study,relation){
  const child={bindings:{subject:'any',op:relation.op,event:'state',delay:0}};
  return g.conditions.every((c,i)=>{
    if(relation.conditions?.[i])return true;
    const data=study?.memo.get(c)?.record;
    if(!data||data.key!==c.plates.join(','))return true;
    return data.rows.every(row=>{
      const forecast=responseAt(child,data.k,row.history);
      return row.changed==null||forecast==null||forecast===row.changed;
    });
  });
}
export function alternatives(g,study,stats){
  const base=g.relation;
  const lengths=[...new Set(g.conditions.flatMap((c,i)=>!base.conditions?.[i]&&
    c.linked.length&&c.plates.length?[c.plates.length]:[]))];
  if(!lengths.length||lengths.some(k=>k>128))return [];
  const known=new Set(),result=[];
  for(const op of [base.op,...quantifiers]){
    const key=encoded(lengths.map(k=>profile(op,k)));
    if(known.has(key)){stats.duplicates++;continue}
    known.add(key);
    const relation={...base,op};
    stats.laws++;
    if(!viable(g,study,relation)){stats.refuted++;continue}
    result.push(relation);
  }
  return result;
}
// Execute a possible route without prescribing its intermediate states.
export function crossCheck(g,s,model,path){
  let current=s;
  for(const {command}of path){
    const watch={};
    current=transition(g,current,command,model,watch);
    if(!current||watch.risk)return false;
    if(wins(g,current))return true;
  }
  return false;
}
export function contingent(g,state,model,menu,left,avoid,study,stats,remaining,
    {solve=route,limit=32000}={}){
  stats.called++;
  if(left<1||remaining<1||!g.conditions.some(c=>c.plates.length&&c.linked.some(t=>closed(state,t))))return;
  stats.blocked++;
  const base=g.relation;
  const rivals=alternatives(g,study,stats);
  const others=rivals.filter(r=>r.op!==base.op);
  if(!others.length)return;
  const proposals=new Map();
  let expanded=0;
  try{
    for(const hypothesis of others){
      const cap=Math.min(limit,Math.floor(remaining/others.length),remaining-expanded);
      if(cap<1)break;
      configure(g,state,hypothesis);
      const trial=solve(g,state,model,left,{menu,limit:cap,avoid});
      expanded+=trial.expanded;stats.expanded+=trial.expanded;stats.searched++;
      const path=trial.path;
      if(!path?.length||path.length>left||!wins(g,path.at(-1).edge.state))continue;
      if(!path.every(t=>menu.includes(t.command<0?6:t.command))||avoid?.has(path[0].command))continue;
      if(!crossCheck(g,state,model,path))continue;
      stats.solved++;
      const key=encoded(path.map(t=>t.command));
      if(!proposals.has(key))proposals.set(key,{path,hypothesis,support:0});
    }
    stats.plans+=proposals.size;
    if(!proposals.size)return;
    for(const relation of rivals){
      configure(g,state,relation);
      for(const p of proposals.values()){
        stats.simulated++;
        if(crossCheck(g,state,model,p.path)){stats.supported++;p.support++}
      }
    }
    const winner=[...proposals.values()].sort((a,b)=>b.support-a.support||a.path.length-b.path.length)[0];
    if(winner.support===rivals.length)stats.robust++;
    stats.chosen++;
    return {...winner,classes:rivals.length,choices:proposals.size};
  }finally{configure(g,state,base)}
}
