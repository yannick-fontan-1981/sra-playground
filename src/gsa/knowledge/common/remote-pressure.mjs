// Keeping a beneficial condition permanently can make access
// impossible. Can a downstream operation restore it from the other side?
import {closed} from '../../factors/processes.mjs';
import {services} from './access-cuts.mjs';
import {meter,explore} from './surface-search.mjs';
import {reaches} from './motion-bounds.mjs';
import {opportunities,preparation} from './secondary-motion.mjs';

// Optimistic structural separation. A site not connected to the goal
// without this entrance is considered upstream, even if a later
// observation or another mode of transport could remove that distinction.
export function bank(g,sites,entrance,ledger){
  if(!ledger.pay(5*g.count+sites.length))return;
  const seen=new Set(sites);
  if(seen.has(entrance))return;
  for(const p of seen)for(let d=1;d<=4;d++){
    const t=g.step[d][p];
    if(t>=0&&t!==entrance&&!g.wall[t])seen.add(t);
  }
  return seen;
}

export function restore(g,x,sites,ledger,settings){
  const s=x.state;
  if(s.agents.length!==1||sites.length!==1||!s.crates.length)return;
  const rivals=g.conditions.filter(c=>c.op==='all'&&
    c.linked.some(t=>!t.reversed&&!t.submerged)&&c.linked.some(t=>t.reversed&&!t.submerged));
  if(!rivals.length)return;
  const required=services(g,s,sites,ledger,settings);
  if(!required?.length)return;
  const choices=[];
  for(const c of rivals){
    const bound=required.find(o=>o.gate.condition===c);
    if(!bound)continue;
    for(const t of c.linked){
      if(!t.reversed||t.submerged)continue;
      const side=bank(g,sites,t.i,ledger);
      if(!side||side.has(s.agents[0]))continue;
      for(const target of c.plates){
        if(side.has(target))continue;
        const options=opportunities(g,target,s.crates.length+s.agents.length,ledger);
        if(!options)return;
        for(const plan of options){
          if(!plan.line.includes(t.i)||!side.has(plan.origin)||
            !plan.controls.every(k=>side.has(k)))continue;
          choices.push({target,entrance:t.i,access:bound.sites,side,plan,gate:bound.gate});
        }
      }
    }
  }
  return choices;
}

// A release can be reused. Moving a contiguous column one unit
// relinquishes its origin for the next load. The order in which to
// carry, occupy and release is left to the transition search.
export function rankRecovery(g,sites,choice,settings){
  const {side,entrance,gate,plan:{line,origin,controls}}=choice;
  const span=g.w+g.h;
  const metric=(a,b)=>Math.abs(a%g.w-b%g.w)+Math.abs(Math.floor(a/g.w)-Math.floor(b/g.w));
  const least=(cells,p)=>Math.min(span,...cells.map(i=>metric(i,p)));
  return s=>{
    const actor=s.agents[s.turn],load=s.crates;
    const destination=side.has(actor);
    const held=!closed({...s,agents:[]},gate);
    if(destination&&held)return least(sites,actor);
    const occupied=load.includes(entrance);
    const remote=load.filter(p=>!side.has(p)&&p!==entrance&&
      !(line.includes(p)&&occupied&&destination));
    if(remote.length&&!settings.ignoreBank){
      // Transfer stock before shutting the route used to reach it.
      const distance=remote.reduce((v,p)=>v+metric(p,entrance),0);
      const obstructed=Number(held)+Number(occupied);
      return span*(2+remote.length+obstructed)+distance+
        least(remote,actor)+metric(actor,entrance);
    }
    const free=load.filter(i=>!line.includes(i));
    const gap=line.filter(p=>!load.includes(p));
    const loaded=load.includes(origin);
    let run=0;
    while(run+1<line.length&&load.includes(line[run+1]))run++;
    const unfilled=settings.ignoreColumn?0:2*span*gap.length/line.length;
    const loose=settings.ignoreRun?0:2*(line.length-1-run);
    const travel=Math.min(span,...free.map(i=>metric(origin,i)+metric(actor,i)));
    const cost=loaded&&!settings.ignoreReuse?least(controls,actor):travel;
    return span+unfilled+loose+3*cost;
  };
}

export function remote(g,x,need,ctx,ledger,settings){
  if(need.task.law.sample!=null||ctx.cost.budget.walks<2||ctx.cost.available<8)return;
  const part=meter(ctx.cost,true);
  const choices=restore(g,x,need.sites,part,settings);
  if(!choices?.length||!part.open())return;
  const ranks=choices.map(q=>settings.plainCause?
    preparation(g,[{target:q.target,candidates:[q.plan]}],need.sites,settings):
    rankRecovery(g,need.sites,q,settings));
  const rank=s=>Math.min(...ranks.map(f=>f(s)));
  const result=explore(g,x,x.laws,ctx,part,settings,rank,s=>reaches(s,need.sites));
  ledger.stats.remote={links:choices.map(({target,entrance,access,side,plan})=>({
    target,entrance,access,side:side.size,plan})),...part.stats,length:result?.legs.length??0};
  ledger.stats.expanded+=part.stats.expanded;
  ledger.stats.transitions+=part.stats.transitions;
  if(!settings.traceOnly)return result?.legs;
}