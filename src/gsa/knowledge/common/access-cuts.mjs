// A conditional cut in the relaxed *walking* model. An exchange,
// a changed hazard or a newly observed passage can defeat the premise.
// Keeping a condition true is a means. Only the projected global
// arrangement authorizes an end, even after several local successes.
import {jointApproach} from './joint-approach.mjs';
import {prerequisitesFor} from './approach-prerequisites.mjs';
import {approaches} from './approach-supply.mjs';
import {closed} from '../../factors/processes.mjs';
import {explore,meter} from './surface-search.mjs';
import {ranker,reaches} from './motion-bounds.mjs';

function quota(g,ends,denied){
  // Every component must have at least as many eligible participants as
  // final positions. All positions in a component are interchangeable here.
  const components=new Int32Array(g.count).fill(-1);
  const remaining=new Map();
  for(const p of ends){
    if(denied.has(p)||g.wall[p])return ()=>true;
    if(components[p]===-1){
      const todo=[p];
      components[p]=p;
      for(const i of todo)for(let d=1;d<=4;d++){
        const j=g.step[d][i];
        if(j>=0&&components[j]===-1&&!g.wall[j]&&!denied.has(j)){
          todo.push(j);
          components[j]=p;
        }
      }
    }
    const id=components[p];
    remaining.set(id,(remaining.get(id)??0)+1);
  }
  return agents=>{
    const due=new Map(remaining);
    for(const i of agents)if(due.has(components[i]))
      due.set(components[i],due.get(components[i])-1);
    return [...due.values()].some(n=>n>0);
  };
}
export function isolated(g,s,ends,denied){
  return quota(g,ends,denied)(s.agents);
}
// The same component labels remain valid when the participants move.
// Re-evaluate the quotas on every reading, never the previous verdict.
export function interference(g,s,ends){
  const denied=new Set(s.threats.flatMap(i=>g.step.map(row=>row[i])));
  const safe=quota(g,ends,denied),relaxed=quota(g,ends,new Set());
  return agents=>safe(agents)&&!relaxed(agents);
}

export function services(g,s,ends,ledger,settings){
  const candidates=g.conditions.filter(c=>c.linked.length&&c.plates.length&&
    !c.plates.some(p=>ends.includes(p))&&c.op!=='constant');
  if(!candidates.length||!ledger.pay((1+candidates.length)*(5*g.count+s.agents.length+ends.length)))return;
  if(isolated(g,s,ends,new Set()))return;
  return candidates.flatMap(c=>{
    // Group barriers controlled in the same direction. Either of two
    // parallel openings may serve the same reachability obligation.
    const gates=c.linked.filter(t=>!t.reversed&&!t.submerged);
    if(!gates.length)return [];
    const sites=gates.map(t=>t.i);
    if(!settings.withoutCut&&!isolated(g,s,ends,new Set(sites)))return [];
    return [{plates:c.plates,sites,gate:gates[0]}];
  });
}
function independent(z,obligation,settings){
  // Test whether the passage would still work after the participants
  // leave. This is a counterfactual on the condition, not a transition.
  return !closed(settings.temporary?z:{...z,agents:[]},obligation.gate);
}

function debit(ledger,part,note){
  const a=part.stats;
  ledger.stats.transitions+=a.transitions;
  ledger.stats.expanded+=a.expanded;
  Object.assign(note,{expanded:a.expanded,transitions:a.transitions,cut:a.cut??null});
}
export function maintain(g,x,need,ctx,ledger,settings){
  if(need.task.law.sample!=null||x.laws.some(ls=>ls.length!==1))return;
  const {sites}=need;
  if(!g.conditions.length||x.state.agents.length!==sites.length)return;
  const actorLaws=x.laws;
  const {cost}=ctx;
  if(cost.budget.walks<2||cost.available<8||g.conditions.length>cost.budget.walks)return;
  const local=meter(cost,true);
  const required=services(g,x.state,sites,local,settings);
  if(!required?.length)return;
  const held=(z,o)=>independent(z,o,settings);
  let state=x.state;
  const legs=[],stages=[];
  const info=ledger.stats.services={obligations:required.map(o=>({
    plates:o.plates,sites:o.sites,open:!closed(state,o.gate),stable:held(state,o)
  })),stages};
  while(!reaches(state,sites)){
    const previous=required.filter(o=>held(state,o)),wanted=required.filter(o=>!held(state,o));
    if(!wanted.length)break;
    if(cost.budget.walks<2||cost.available<7)return;
    const preferred=settings.decomposeFirst&&settings.supplyAccess&&wanted.length===1;
    const now={...x,state},note={kept:previous.map(o=>o.plates),missing:wanted.map(o=>o.plates)};
    const improved=z=>previous.every(o=>held(z,o))&&wanted.some(o=>held(z,o));
    // A stage is a search hypothesis, not a new law of the world.
    // Keep the earliest instant of joint availability without charging
    // a second search. It may require restoration further down the path.
    const backup=settings.interim&&!settings.temporary?
      {accept:z=>required.every(o=>!closed(z,o.gate))}:undefined;
    function ordinary(){
      const part=meter(cost,true);
      if(!part.open())return;
      const placement=explore(g,now,actorLaws,{...ctx,remaining:ctx.remaining-legs.length},part,
        settings,()=>0,improved,settings.mixActors?undefined:'single',backup);
      debit(ledger,part,note);
      return placement;
    }
    let stable=preferred?undefined:ordinary();
    if(preferred)Object.assign(note,{priority:'decomposed',expanded:0,transitions:0,cut:null});
    if(settings.supplyAccess&&!stable&&(!backup?.first||settings.refuseInterim)&&
      cost.budget.walks>=2&&cost.available>=7&&(preferred||note.cut)){
      const attempt=meter(cost,true),proof={};
      const rank=approaches(g,now,wanted,attempt,settings,proof);
      if(rank&&attempt.open()){
        stable=explore(g,now,actorLaws,{...ctx,remaining:ctx.remaining-legs.length},attempt,
          settings,rank,improved,settings.mixActors?undefined:'single');
      }
      if(proof.binding){
        debit(ledger,attempt,proof);
        proof.found=!!stable;
        note.approach=proof;
        if(settings.reverseNeeds&&!stable&&cost.budget.walks>=2&&cost.available>=7){
          const budget=meter(cost,true),record={};
          const path=prerequisitesFor(g,now,wanted,sites,proof.binding.polarity,settings,budget,record);
          if(path&&budget.open()){
            stable=explore(g,now,actorLaws,{...ctx,remaining:ctx.remaining-legs.length},budget,
              settings,path.rank,z=>improved(z)&&path.met(z),'single');
          }
          debit(ledger,budget,record);
          record.found=!!stable;
          note.dependencies=record;
          if(settings.jointSupply&&!stable&&cost.budget.walks>=2&&cost.available>=8){
            const joint=meter(cost,true),info={};
            const ranks=jointApproach(g,now,wanted,sites,proof.binding.polarity,settings,cost,joint,info);
            if(ranks&&joint.open()){
              stable=explore(g,now,actorLaws,{...ctx,remaining:ctx.remaining-legs.length},joint,
                settings,ranks.rank,z=>improved(z)&&ranks.met(z),'single');
            }
            debit(ledger,joint,info);
            info.found=!!stable;
            note.joint=info;
          }
        }
      }
    }
    if(preferred&&!stable&&cost.budget.walks>=2&&cost.available>=7){
      note.recovered=true;
      stable=ordinary();
    }
    const t=stable??(!settings.refuseInterim&&backup?.first);
    if(backup?.first)note.provisional={length:backup.first.legs.length,used:!!t&&!stable};
    stages.push(note);
    if(!t)return;
    const gained=stable?wanted.filter(o=>held(t.state,o)):wanted;
    Object.assign(note,{length:t.legs.length,actor:t.state.turn,gained:gained.map(o=>o.plates),
      after:t.state});
    state=t.state;
    legs.push(...t.legs);
    if(!stable)break;
  }
  if(!legs.length||!cost.budget.walks||cost.available<6)return;
  if(!reaches(state,sites)){
    const part=meter(cost,true);
    if(!part.open())return;
    const now={...x,state},more={...ctx,remaining:ctx.remaining-legs.length};
    const base=ranker(g,now,need,more,part,settings);
    // The continuation after an intermediate condition can make use of
    // the same estimate as the ordinary search, within its reserved slice.
    const adjust=base&&settings.obligations?.(g,now,need,more,part,'continuation');
    const h=adjust?z=>adjust(z,base(z)):base;
    const result=h&&!part.stats.cut&&explore(g,now,actorLaws,more,part,settings,h,z=>reaches(z,sites));
    const note=info.resume={length:result?.legs?.length??null,
      ...part.stats.assessment&&{assessment:part.stats.assessment}};
    debit(ledger,part,note);
    if(!result)return;
    legs.push(...result.legs);
  }
  info.length=legs.length;
  if(!settings.observeOnly)return legs;
}