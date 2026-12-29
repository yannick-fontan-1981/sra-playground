import {applies} from './cohorts.mjs';
import {closed,transition,copy} from './processes.mjs';
import {affected,conversionDelta} from './contact-trials.mjs';

const roles=['agents','crates','mirrors','threats'];
export function cascade(g,s,z){
  const gates=g.gates.filter(t=>closed(s,t)!==closed(z,t));
  return {opened:gates.filter(t=>closed(s,t)).map(t=>t.i),
    closed:gates.filter(t=>closed(z,t)).map(t=>t.i),
    vacated:affected(s,z),produced:conversionDelta(s,z).surfaces};
}
export function varyMediator(g,s,d,rules,site){
  const category=['crates','threats'].find(k=>s[k].includes(site));
  if(!category)return;
  const before=copy(s);
  before[category]=before[category].filter(i=>i!==site);
  const control=transition(g,before,d,rules);
  return {category,site,response:control&&cascade(g,before,control),
    sameSource:g.conditions.every(c=>carriers(c,s).active===carriers(c,before).active)};
}
export function meeting(results,needs){
  return results.flatMap((result,j)=>needs.flatMap((need,i)=>{
    if(!need.support.every(v=>result.provided.includes(v))||
       need.free.some(v=>result.occupied.includes(v)))return [];
    return [{j,i,provided:result.provided,when:result.at}];
  }));
}
export function delaySupply(results,needs,horizon){
  const meet=meeting(results,needs);
  return meet.map(t=>({...t,ready:t.when<=horizon,canDelay:t.when+1<=horizon}));
}
export function carriers(c,s){
  const at=c.plates.map(p=>{
    const sources=(c.participants??roles).flatMap(k=>s[k]?.includes(p)?[{k,p}]:[]);
    if(s.covered?.includes(p))sources.push({k:'covered',p});
    return sources;
  });
  return {at,active:applies(c.op,at.filter(t=>t.length).length,at.length)};
}
export function replacement(c,s,z){
  const start=carriers(c,s),end=carriers(c,z);
  const gone=c.plates.filter((_,i)=>start.at[i].length&&
    !start.at[i].some(t=>end.at[i].some(v=>t.k===v.k)));
  const gap=copy(s);
  for(const k of roles.concat('covered'))if(gap[k])gap[k]=gap[k].filter(i=>!gone.includes(i));
  const active=carriers(c,gap).active;
  return {gone,simultaneous:[start.active,end.active],delayed:[start.active,active,end.active],
    lostAt:[start.active,active,end.active].findIndex(v=>!v)};
}
export function alternatives(c,s){
  const current=carriers(c,s);
  return c.plates.flatMap((site,i)=>current.at[i].length?[]:roles.flatMap(k=>
    c.participants&&!c.participants.includes(k)?[]:s[k].flatMap((p,j)=>
      c.plates.includes(p)?[]:[{site,k,j,p}])));
}
export function substitutions(c,s,allowed=()=>true,limit=128){
  const bank=alternatives(c,s),groups=Array.from(new Set(bank.map(t=>t.site)));
  const pending=[{state:s,used:[],i:0}],answers=[];
  let tested=0;
  for(const {state,used,i}of pending){
    if(++tested>limit)return {answers,cut:true};
    if(carriers(c,state).active){answers.push(used);continue}
    if(i===groups.length)continue;
    if(pending.length>limit)return {answers,cut:true};
    pending.push({state,used,i:i+1});
    for(const t of bank){
      if(t.site!==groups[i]||used.some(v=>t.k===v.k&&t.j===v.j)||!allowed(t,state))continue;
      if(roles.some(k=>state[k].includes(t.site)))continue;
      const next=copy(state);next[t.k][t.j]=t.site;
      pending.push({state:next,used:used.concat(t),i:i+1});
      if(pending.length>limit)break;
    }
  }
  return {answers,cut:false};
}
export function supports(g,s,z){
  const additions=g.conditions.flatMap((c,j)=>!carriers(c,s).active&&carriers(c,z).active?[j]:[]);
  const covered=(z.covered??[]).filter(p=>!s.covered?.includes(p));
  return {additions,covered,actor:z.agents[z.turn]};
}
export function departure(g,z,rules,products){
  return [1,2,3,4].map(d=>{
    const n=transition(g,z,d,rules);
    if(!n||n.agents[z.turn]===products.actor)return {d,leaves:false};
    const held=products.additions.filter(j=>carriers(g.conditions[j],n).active);
    const uncovered=products.covered.filter(i=>!n.covered?.includes(i));
    return {d,leaves:true,held,uncovered,ready:held.length===products.additions.length};
  });
}
export function passengers(s,z){
  return z.agents.flatMap((p,j)=>j!==s.turn&&s.agents[j]!==p?
    [{j,p,by:s.turn,from:s.agents[j]}]:[]);
}
export function finalExit(g,z,rules,pair){
  // Distinguish a free end after the first exit from a genuine handoff
  // in which the second participant can also depart independently.
  const pairs=[];
  for(const [a,b]of [[pair.by,pair.j],[pair.j,pair.by]]){
    const choices=[];
    for(let d=1;d<=4;d++){
      const q=transition(g,{...z,turn:a},d,rules);
      if(!q||q.agents[a]===z.agents[a]||q.agents[b]!==z.agents[b])continue;
      const follow=[1,2,3,4].filter(e=>{
        const n=transition(g,{...q,turn:b},e,rules);
        return n&&n.agents[b]!==q.agents[b]&&n.agents[a]===q.agents[a];
      });
      choices.push({d,follow});
    }
    pairs.push({first:a,next:b,choices,success:choices.some(t=>t.follow.length)});
  }
  return pairs;
}
