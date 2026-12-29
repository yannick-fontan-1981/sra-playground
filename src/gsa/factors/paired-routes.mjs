// Two explanations may agree on a route while making different predictions
// for another one. Cross-check the same command sequence in both, without
// counting a shared successful trajectory as independent evidence.
import {commonCandidates} from './variations/abstraction.mjs';
import {singleMessages} from './variations/recursion.mjs';
import {deliberate} from './inquiry.mjs';
import {siteId} from './completion.mjs';

export const pairedCounts=()=>({contacts:0,shared:0,formed:0,investigations:0,alternatives:0,
  same:0,diverged:0,overlong:0,unconfirmed:0,compatible:0,shorter:0,clearer:0,
  equal:0,offers:0,selected:0,changed:0,reviewed:0,matched:0,missed:0,unread:0,credit:0});

// Q01.070. A plan is certified in each view separately. A trajectory
// is a sequence of positions, not a vote for the name of the destination.
export function certify(models,goal,path,remaining){
  const steps=path.map(siteId);
  const trial=deliberate(models.map(m=>m.makeModel(goal)),[steps],{remaining})[0];
  const valid=trial?.reports.filter(t=>t.success&&t.readings.length===path.length)??[];
  const refused=models.flatMap(({variation},i)=>trial?.reports[i]?.success&&
    trial.reports[i].readings.length===path.length?[]:[variation??'undetermined']);
  return {accepted:valid.length,total:models.length,refused,
    results:singleMessages(valid.map(t=>JSON.stringify(t.readings)))};
}
export function arbitrate(original,candidate){
  const comparable=t=>commonCandidates(t.base.results,t.base.results,t.other.results);
  const overlap=comparable(candidate);
  if(candidate.length>original.length)return {result:'overlong'};
  if(overlap.length!==1||candidate.base.total!==candidate.base.accepted||
    candidate.base.results.length!==1||candidate.other.results.length!==1)
    return {result:'unconfirmed'};
  const history=comparable(original);
  // Avoid a more ambiguous successful path. If one view alone can see
  // the previous path there is no reason to treat that as extra support.
  if(history.length&&candidate.other.accepted<original.other.accepted)return {result:'unconfirmed'};
  const visible=JSON.parse(overlap[0]);
  if(candidate.exposure>original.exposure)return {result:'equal'};
  if(candidate.length<original.length)return {result:'shorter',visible};
  if(candidate.exposure<original.exposure)return {result:'clearer',visible};
  return {result:'equal'};
}
export function exposure(h,path,route){
  // Reserve the possibility of recognizing the actor again. A repeated,
  // unexplained mark at an intermediate landing could conceal its identity.
  const contacts=[];
  for(const site of path.slice(0,-1)){
    const t=route.relays.get(site);
    if(!t||t.plain||t.occupied||!t.pattern||!(t.peers?.length>=2)||
      h.reading.targets.includes(t)||h.reading.related.includes(t))continue;
    contacts.push(siteId(t));
  }
  return singleMessages(contacts).length;
}
const commands=p=>p.commands??p.steps.map(siteId);
export function resolveRoutes(h,active,other,left,counts,passive){
  const {paths}=active;
  for(const original of paths){
    if(!original.goal||original.precursor)continue;
    const candidate=other.paths.find(t=>!t.precursor&&t.goal===original.goal&&
      t.extrapolation?.some(v=>['transferred','rebound'].includes(v.status)));
    if(!candidate)continue;
    counts.alternatives++;
    const summary=p=>({steps:commands(p),length:p.steps.length,
      base:certify(active.models,p.goal,p.steps,left),
      other:certify(other.models,p.goal,p.steps,left),
      exposure:exposure(h,p.steps,p===original?active:other)});
    const revise=()=>{const before=summary(original),after=summary(candidate);
      return {before,after,...arbitrate(before,after)}};
    if(JSON.stringify(commands(original))===JSON.stringify(commands(candidate))){
      counts.same++;continue;
    }
    counts.diverged++;
    const choice=revise(),{result,visible}=choice;
    counts[result]++;
    if(visible)counts.compatible++;
    const switched=!!visible&&!passive;
    if(switched){
      counts.offers++;
      // Keep the original comparison with other goals. Here the only
      // change is the path to this same goal. The public offer, review
      // and expected first contact remain anchored in the active model.
      const base=active.models[0];
      const {steps,commands:directions,extrapolation}=candidate;
      const lead=base.relays.get(steps[0])??steps[0];
      if(visible[0]!==siteId(lead))continue;
      const prev=original.steps[0];
      Object.assign(original,{steps,commands:directions,extrapolation,
        ...original.resubmit(candidate.raw),tested:{models:choice.after.base.total,
          agreement:choice.after.base.accepted,legal:choice.after.base.accepted,distinction:0}});
      choice.changed=prev!==steps[0];
    }
    original.comparison={...choice,switched,questions:['Q01.070','Q14.045']};
  }
}
