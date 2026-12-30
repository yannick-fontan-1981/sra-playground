// Development-only observation of proposal losses. Records the proposals
// before the final comparison without modifying their priority. No reward, level
// number or hidden outcome enters the summary.
export function proposalSummary(cases){
  if(!cases)return;
  return [...cases.values()].map(q=>({site:q.place.p,open:q.open,equal:q.t.holds,
    observed:q.t.observed,learned:q.learned??null,dispute:!!q.revision?.disputed}));
}
export function tripInspection(reader,plans,graph){
  const trace=reader?.inspection;
  if(!trace)return;
  const first=plans[0],visit=plans.find(q=>q.study===reader),task=visit?.trialInference;
  const decision={...trace,leader:first?.relation,lead:first?.command.d,
    candidates:plans.length,viewpoints:graph?.states.size??0};
  if(!task||!first)return decision;
  const {site,view,proof}=task;
  const offer={command:visit.command.d,loss:first.utility-visit.utility,
    via:!!proof.recalled,site,steps:proof.remaining,risk:proof.risk,known:proof.learned??null,
    direct:!!proof.agreement,priority:plans.indexOf(visit)};
  decision.offer=offer;
  if(!first.discovery||!graph)return decision;
  const to=view.m.at(site)?.source;
  if(!to)return decision;
  const target=to.map((u,i)=>u+first.discovery.from[i]-view.actor.source[i]).join(',');
  const distances=graph.distances(target);
  const options=[...(graph.forward.get(graph.first)??[])].map(([d,e])=>({
    d,fresh:e.fresh,remaining:distances.get(e.to)??null}));
  decision.survey={truncated:graph.truncated,ambiguous:!!graph.ambiguous,budget:graph.budget,
    target:graph.states.has(target),via:!!first.discovery.via,route:first.route,options,
    compare:graph.compare(target,visit.command.d,first.route)??null};
  return decision;
}
