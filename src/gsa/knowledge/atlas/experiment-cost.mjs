// The most discriminating command may tie up a resource in the wrong
// place. Price the loss of that specific option, not every movement.
// A change of role can still be useful and can itself be revised.
import {identify,wins,transition} from '../../factors/processes.mjs';
import {move} from '../../factors/scene.mjs';
import {reasoning} from './function-relations.mjs';

function supply(state){
  return {loose:state.crates?.length??0,laid:state.bridges?.length??0};
}

// Can an unscheduled test remove the option of choosing *where* to
// provide support? The claim is local to the next use of loose stock.
// An installed support could later be moved by a different mechanism.
export function commitments(before,forecast,need,q,settings,budget){
  if(!forecast||!need?.missing?.length||!before.crates?.length)return;
  if(!['combined','support'].includes(need.access)&&need.role!=='crates')return;
  const live=forecast.indices;
  if(live.length<2||live.length>32||budget.tests<live.length)return;
  budget.tests-=live.length;
  const prior=supply(before),rows=live.map(law=>{
    const after=forecast.projections[law].state;
    const available=supply(after);
    const removal=available.loose<prior.loose;
    const moved=before.crates.some(i=>!after.crates.includes(i));
    return {law,...available,removal,moved};
  });
  const lost=rows.filter(t=>settings.priceAnyShift?t.moved:t.removal);
  const loss={type:settings.priceAnyShift?'location':'role',
    purpose:need.role==='crates'?'delivery':'access',prior,rows,affected:lost.map(t=>t.law)};
  if(!lost.length)return {loss,status:'preserved'};
  // A different resource token per scenario. The threats query tests
  // whether a future choice would still have the same inputs available.
  const brain=reasoning(q,settings);
  const threats=brain.infer('interference',new Set(['products','uses','losses']),{
    produced:[live,[],[]],consumed:[[],[],live],destroyed:[[],loss.affected,[]]
  },'choice-of-where-to-use-stock');
  return {loss,link:brain.events[0],threats,status:threats?.length?'threatened':'unresolved'};
}

// A substitute must be an executable complete project and also test the
// law it actually *uses*. Counting different futures alone is unsound.
export function contrastInPlan(m,proposal,probe,observation,menu,avoid,budget){
  if(proposal?.intent!=='complete'||!proposal.path.length)return {status:'no-completion'};
  const op=proposal.path[0],actor=m.state.turn,law=proposal.assumptions?.[actor];
  const prior={op,actor,law,horizon:proposal.path.length};
  if(!move(op)||!menu.includes(op)||avoid?.has(op))return {...prior,status:'unavailable'};
  const cost=m.candidates[actor].length;
  if(budget.tests<cost)return {...prior,status:'unpriced'};
  budget.tests-=cost;
  const f=m.forecast(m.state,op);
  if(!f.indices.includes(law)||f.indices.some(i=>f.projections[i].risk))
    return {...prior,status:'unsupported'};
  const observationOf=(f,i)=>identify(f.projections[i].state);
  const matches=f.indices.filter(i=>observationOf(f,law)===observationOf(f,i));
  const baseline=observation.indices.filter(i=>observationOf(observation,law)===observationOf(observation,i));
  const contrast={...prior,probe:probe.path[0],matches,baseline,
    planned:f.projections[law].reading,displaced:observation.projections[law].reading};
  if(matches.length===f.indices.length||matches.some(i=>!baseline.includes(i)))
    return {...contrast,status:'different-question'};
  return {...contrast,status:'embedded'};
}

// Forecast two ways of retaining the same conditional project after
// taking the measurement. A rejected suffix is local evidence only. It
// says nothing about all the possible replans from that new state.
export function reuseAfter(m,proposal,observation,budget,remaining){
  const n=proposal.path.length,actor=m.state.turn,assumed=proposal.assumptions;
  if(2*n-1>budget.edges||!n||!assumed||n>256)return {status:'insufficient'};
  const law=assumed[actor],source=observation.projections[law]?.state;
  if(!source||!observation.indices.includes(law)||!Number.isSafeInteger(remaining)||n>remaining)
    return {status:'unsupported'};
  const rules=assumed.map((k,i)=>m.candidates[i]?.[k]);
  if(rules.some((x,i)=>!x||!m.live[i]?.includes(x)))return {status:'unsupported'};
  const run=start=>{
    let s=source;
    const simulation={...m.g};
    if(wins(simulation,s))return {completed:true,steps:1};
    for(let i=start;i<n;i++){
      const steps=2+i-start,op=proposal.path[i],watch={};
      if(steps>remaining)return {expired:true,steps};
      budget.edges--;
      const after=transition(simulation,s,op,rules,watch);
      if(!after||watch.risk)return {blocked:true,steps,op,risk:watch.risk};
      if(wins(simulation,after))return {completed:true,steps};
      s=after;
    }
    return {completed:false,steps:n-start+1};
  };
  const old=budget.edges,replace=run(1),prepend=run(0);
  return {status:replace.completed||prepend.completed?'available':'disrupted',replace,prepend,edges:old-budget.edges};
}

export function priceExperiment(m,question,probe,observation,menu,avoid,budget,q,settings,search,remaining){
  const audit=commitments(m.state,observation,question,q,settings,budget);
  if(!audit)return;
  const record={...audit,probe:probe.path[0],role:m.state.turn,missing:question.missing.slice()};
  if(record.status!=='threatened'||budget.walks<2||!budget.search||!budget.edges)return {record};
  const before=budget.search;
  const proposal=search();
  const trial=contrastInPlan(m,proposal,probe,observation,menu,avoid,budget);
  record.alternative={...trial,expanded:before-budget.search};
  if(trial.status!=='embedded')return {record};
  if(!settings.uncostedReuse){
    record.reuse=reuseAfter(m,proposal,observation,budget,remaining);
    if(record.reuse.status!=='disrupted')return {record};
  }
  if(settings.auditStock)return {record};
  record.selected=true;
  return {record,proposal};
}
