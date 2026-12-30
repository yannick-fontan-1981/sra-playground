// Two independent forecasts: one survey predicts attainable vantage
// points, another plan proposes a test at a particular receiver. Ask
// which order still allows both measurements. An incomplete simulated
// graph cannot certify that a route is impossible.
import {key} from './scene.mjs';
export const orderFields='surveys paired feasible disjoint shared unreachable unresolved aligned compete protected timely critical deferred favorable proposed issued diverted supported stalled credited';
export const orderCounts=()=>Object.fromEntries(orderFields.split(' ').map(t=>[t,0]));

export class SurveyGraph{
  constructor(origin,budget){
    this.first=key(origin);
    this.budget=budget;
    this.forward=new Map();
    this.reverse=new Map();
    this.states=new Set([this.first]);
  }
  remember(from,d,to,fresh){
    const a=key(from),b=key(to);
    if(a===b)return;
    if(!this.forward.has(a))this.forward.set(a,new Map());
    if(!this.reverse.has(b))this.reverse.set(b,new Set());
    const row=this.forward.get(a);
    if(row.has(d)&&row.get(d).to!==b)this.ambiguous=true;
    row.set(d,{to:b,fresh});
    this.reverse.get(b).add(a);
    this.states.add(b);
  }
  distances(target){
    const queue=[target],dist=new Map([[target,0]]);
    for(const at of queue){
      for(const next of this.reverse.get(at)??[]){
        if(dist.has(next))continue;
        dist.set(next,dist.get(at)+1);queue.push(next);
      }
    }
    return dist;
  }
  // Travel to the first projected measurement, then take a shortest
  // directed continuation to the other one. A prior measurement may
  // have consumed part of the resource budget already.
  compare(site,visit,explore){
    if(this.ambiguous||this.truncated||!this.states.has(site)||site===this.first)return;
    const toSite=this.distances(site),start=this.forward.get(this.first);
    const a=start?.get(visit),b=start?.get(explore[0]);
    if(!a||!b||!toSite.has(a.to))return;
    const direct=1+toSite.get(a.to);
    let at=this.first,seen=0,cost=0;
    for(const d of explore){
      const e=this.forward.get(at)?.get(d);
      if(!e)return;
      at=e.to;cost++;seen=e.fresh;
      if(at===site||seen>0)break;
    }
    if(!cost||!seen)return;
    const delay=toSite.get(at);
    // The graph is a search outward from the current site. Absence
    // of a continuation can certify only the bounded forecast.
    const later=delay!=null?cost+delay:undefined;
    const first=toSite.has(b.to)?1+toSite.get(b.to):undefined;
    const immediate=a.fresh>=b.fresh;
    const reserve=this.budget-direct;
    const risk=first==null||first>this.budget;
    const postpones=later==null||later>this.budget;
    // Check the reverse order using the actual destination of exploration.
    const onward=this.distances(at).get(site);
    const both=onward!=null&&onward+direct<=this.budget;
    return {direct,first:first??null,later:later??null,expense:cost,
      onward:onward??null,seen,immediate,postpones,risk,both,reserve,
      directFresh:a.fresh,alternativeFresh:b.fresh};
  }
}

export function preferVisit(sorted,graph,counts,compareOrder,contrastProgress=false,guard){
  if(!graph)return;
  counts.surveys++;
  const exploration=sorted[0];
  if(!exploration?.discovery)return;
  const eligible=sorted.filter(t=>t.trialInference?.site&&t.trialInference?.proof?.agreement);
  if(eligible.length!==1)return;
  const visit=eligible[0],{proof,site,view}=visit.trialInference;
  counts.paired++;
  if(visit.command.d===exploration.command.d){counts.shared++;return}
  if(exploration.discovery.via||proof.learned!==true){counts.protected++;return}
  if(view.m.hit(exploration.discovery.from)!==view.actor){counts.disjoint++;return}
  const to=view.m.at(site)?.source;
  if(!to)return;
  const pixel=to.map((u,i)=>u+exploration.discovery.from[i]-view.actor.source[i]);
  const q=graph.compare(key(pixel),visit.command.d,exploration.route);
  if(!q){counts.unresolved++;return}
  if(q.reserve<0||proof.remaining>graph.budget){counts.unreachable++;return}
  counts.feasible++;
  if(q.direct===proof.remaining)counts.aligned++;
  if(q.first!=null&&q.direct>=q.first){
    counts.timely++;
    // A tie in distance and immediate information can conceal a
    // different effect on a requirement that is already satisfied.
    if(!guard||!q.immediate||q.direct!==q.first||q.direct!==proof.remaining)return;
    const interference=guard(graph,visit.trialInference,exploration.command.d);
    if(!interference)return;
    visit.study.interference.proposed++;
    return nominate(visit,exploration,graph,counts,q,false,interference);
  }
  counts.compete++;
  if(q.risk)counts.critical++;
  if(q.postpones)counts.deferred++;
  if(q.both)counts.favorable++;
  const progress=visit.study?.continuity?.prefer(visit.trialInference,q,graph.budget);
  if(progress)return nominate(visit,exploration,graph,counts,q,false,undefined,progress);
  // If even the first step closes a supported alternative, preserve
  // that alternative. For a longer commitment, also check that the
  // proposed order preserves both opportunities or yields no less
  // immediately visible information before the resource runs out.
  // Two models predict the same distance. Equal immediate information
  // need not favour the longer route merely because it still fits.
  const earlier=contrastProgress&&q.immediate&&q.direct===proof.remaining&&
    q.first!=null&&q.direct<q.first&&q.later!=null&&q.direct<q.later;
  if(!earlier&&!q.risk&&!(compareOrder&&q.postpones&&(q.both||q.immediate)))return;
  if(!q.immediate&&!q.both)return;
  return nominate(visit,exploration,graph,counts,q,earlier);
}
function nominate(visit,exploration,graph,counts,q,earlier,interference,progress){
  const {proof}=visit.trialInference;
  counts.proposed++;
  const decision={...q,earlier,...interference&&{interference},...progress&&{progress},
    available:graph.budget,goalSteps:proof.remaining,
    alternative:exploration.command.d,utilityDifference:exploration.utility-visit.utility};
  visit.trialInference.proof.order=decision;
  visit.inference.order=decision;
  return visit;
}
