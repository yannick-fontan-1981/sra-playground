// Partition a joint obligation only after the present capabilities have
// a single working assignment. Every effect still acts on the whole state.
import {accountFor} from './supply.mjs';
import {expenditure} from './surface-facts.mjs';
import {explore,meter} from './surface-search.mjs';
import {ranker,reaches} from './motion-bounds.mjs';

const group=(s,regions,i)=>regions[s.agents[i]];
function supports(s,regions,i){
  const part=group(s,regions,i);
  return s.crates.filter(p=>regions[p]===part);
}
export function obligations(s,sites,regions,settings={}){
  if(s.agents.length!==sites.length)return;
  const active=s.agents.flatMap((p,i)=>sites.includes(p)?[]:[i]);
  if(new Set(active.map(i=>group(s,regions,i))).size<2)return;
  const relevant=active.map(actor=>({actor,available:supports(s,regions,actor).length,
    handed:Number(actor!==s.turn)}));
  relevant.sort((a,b)=>a.available-b.available||a.handed-b.handed||a.actor-b.actor);
  if(settings.inverted)relevant.reverse();
  return relevant;
}

function attempt(g,x,need,ctx,part,settings,actor,protectedActors,note){
  const s=x.state;
  if(!part.open()||!part.pay(10*g.count))return;
  const inventory=accountFor(g,s),sources=supports(s,inventory.regions,actor);
  const open=need.sites.filter(t=>!s.agents.includes(t));
  const distances=expenditure(g,s,[s.agents[actor]]);
  const routes=open.map(p=>({site:p,route:distances.to(p)})).filter(t=>t.route)
    .sort((a,b)=>a.route.count-b.route.count||a.route.steps-b.route.steps);
  const entry=routes[0]?.route.charges[0];
  note.target=open;note.supply=sources;
  note.required=routes[0]?.route.count??null;
  note.front=entry??null;
  const placed=t=>need.sites.includes(t);
  const final=z=>placed(z.agents[actor])&&(settings.abandonEarlier||
    protectedActors.every(i=>placed(z.agents[i])));
  // With several possible end sites leave the choice open. Against
  // a single remaining demand, estimate from the unsatisfied participant.
  // Never count proximity of an earlier beneficiary as a fresh resource.
  let value=()=>0;
  if(open.length===1){
    const barriers=entry!=null&&sources.length&&!settings.noProvision?[{site:entry}]:[];
    const h=ranker(g,x,{sites:open,demand:{barriers}},ctx,part,settings);
    if(!h)return;
    value=settings.jointEstimate?h:z=>h({...z,agents:[z.agents[actor]]});
  }
  return explore(g,x,x.laws,ctx,part,settings,value,final,actor);
}

export function regions(g,x,need,ctx,ledger,settings){
  if(need.task.law.sample!=null||x.laws.some(t=>t.length!==1))return;
  const sequence=obligations(x.state,need.sites,need.stock.regions,settings);
  if(!sequence||sequence.length>=ctx.cost.budget.walks||ctx.cost.available<sequence.length+5)return;
  const stages=ledger.stats.stages=[];
  const placed=x.state.agents.flatMap((p,i)=>need.sites.includes(p)?[i]:[]);
  const legs=[];
  let state=x.state;
  for(const job of sequence){
    const {actor}=job;
    if(need.sites.includes(state.agents[actor])){placed.push(actor);continue}
    const note={...job,protect:placed.slice()};
    const sub=meter(ctx.cost,true);
    const t=attempt(g,{...x,state},need,{...ctx,remaining:ctx.remaining-legs.length},
      sub,settings,actor,placed,note);
    ledger.stats.transitions+=sub.stats.transitions;
    ledger.stats.expanded+=sub.stats.expanded;
    stages.push({...note,expanded:sub.stats.expanded,transitions:sub.stats.transitions,
      cut:sub.stats.cut??null,length:t?.legs.length??null,after:t?.state.agents??null});
    if(!t)return;
    state=t.state;
    legs.push(...t.legs);
    placed.push(actor);
  }
  const full=reaches(state,need.sites);
  ledger.stats.composed=full;
  if(full&&!settings.payOnly)return legs;
}
