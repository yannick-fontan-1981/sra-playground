// A refusal might attach to a single transition or to its destination
// for this participant. Keep the latter local and defeasible. A single
// earlier successful entry can disprove it.
import {sameSequence} from './collections.mjs';
import {compileField} from './role-field.mjs';
import {constructPlan} from './construct-plan.mjs';
import {advancePolicy} from './contingent-future.mjs';
import {chooseFork} from './choose-fork.mjs';

const equal=(a,b)=>a.mode===b.mode&&sameSequence(a.places,b.places);
const locations=s=>s.places.slice().sort((a,b)=>a-b);
const edge=(i,x,a)=>[i,x,a].join('/');
const compile=(ctx,forbidden)=>compileField(ctx.field,ctx.signs,ctx.goals,{...ctx,forbidden});
function event(ctx,d){
  const free=compile(ctx,new Set());
  for(let h=ctx.history.length-1;h>=0;h--){
    const {from,op,to}=ctx.history[h];
    if(op.input==null)continue;
    for(const i of d.groups[from.mode]){
      const origin=from.places[i];
      if(!ctx.forbidden.has(edge(i,origin,op.input)))continue;
      const y=free.shift(from,op)?.places[i];
      if(y!=null&&y!==origin&&to.places[i]===origin)return {receiver:i,source:origin,target:y};
    }
  }
}
// Raw coordinates, names of actions and prior labels never identify
// a cause. Compare entire effects after projecting the observed prefix.
export function broadenRefusal(ctx,d,steps){
  if(!ctx.forbidden?.size||!ctx.history?.length||!steps?.length)return;
  const e=event(ctx,d);
  if(!e)return;
  const {receiver:i,target}=e;
  if(!steps.some(t=>t.state.places[i]===target))return;
  const prevented=new Set(ctx.forbidden);
  for(const a of d.actions){
    for(const [x,y] of d.steps[i][a].entries())if(y===target)prevented.add(edge(i,x,a));
  }
  if(prevented.size===ctx.forbidden.size)return;
  const rival=compile(ctx,prevented);
  const proof={...e,extra:prevented.size-ctx.forbidden.size,checked:0};
  for(const {from,op,to} of ctx.history){
    proof.checked++;
    if(!equal(rival.shift(from,op)??from,to))return {proof:{...proof,reason:'contradiction'}};
  }
  let pose=ctx.state;
  for(const [k,t] of steps.entries()){
    const y=rival.shift(pose,t.op)??pose;
    if(!equal(t.state,y)){
      if(sameSequence(locations(t.state),locations(y)))return {proof:{...proof,reason:'ambiguous'}};
      return {rival,proof:{...proof,at:k+1,local:t.state.places,alternative:y.places},next:y};
    }
    pose=y;
  }
}
// Reuse is conditional on the whole projected continuation. A public
// refusal may leave the state unchanged but it still consumes a turn.
export function remainsValid(domain,pose,steps){
  if(!steps?.length)return false;
  for(const t of steps){
    const next=domain.shift(pose,t.op);
    if(!next||!equal(next,t.state))return false;
    pose=next;
  }
  return domain.accepts(pose);
}
export const scopeFields='questioned refuted ambiguous detours robust alternatives forecasts predicted changes attempts charged declined exhausted observations contradicted continued recomputed';
export const scopeCounts=()=>Object.fromEntries(scopeFields.split(' ').map(k=>[k,0]));

export function contest(d,ctx,remaining,trial,options,stats,relaxation){
  const question=broadenRefusal(ctx,d,trial.steps);
  if(!question)return trial;
  const {proof,rival,next}=question,{steps,meter}=trial;
  stats.questioned++;
  trial.log.scope=proof;
  if(!rival){
    if(proof.reason==='ambiguous')stats.ambiguous++;
    else stats.refuted++;
    return trial;
  }
  // Both alternative routes share a ceiling and, where available,
  // the relaxation computed for the less restricted edge relation.
  function plan(pose,left){
    const limit=meter.limit-meter.expanded,relations=meter.relations-meter.work;
    if(limit<=0||relations<=0||left<1)return;
    const branch=constructPlan(rival,pose,{remaining:left,limit,relations,relaxation});
    meter.expanded+=branch.meter.expanded;
    meter.work+=branch.meter.work;
    if(branch.meter.cut)stats.exhausted++;
    if(branch.steps?.length)return branch;
  }
  const alternative=plan(ctx.state,remaining);
  const shared=remainsValid(d,ctx.state,alternative?.steps);
  stats.detours+=Number(!!alternative);stats.robust+=Number(shared);
  proof.other=alternative?.steps.length;proof.shared=shared;
  const at=proof.at,local=steps[at-1].state;
  const tail=steps.slice(at);
  const branch=options.onlyDetour?undefined:plan(next,remaining-at);
  proof.branch=branch?.steps.length;
  stats.alternatives+=Number(!!branch);
  const means=[];
  // A detour is valid without reading only when the public forecasts
  // agree through its final command.
  if(shared)means.push({effect:'objective',name:'bypass',forecast:()=>
    ({goal:true,cost:alternative.steps.length})});
  if(!options.onlyDetour){
    means.push({effect:'objective',name:'test',forecast:({domain},i)=>{
      const pose=i?next:local;
      if(domain.accepts(pose))return {goal:true,cost:at};
      return {goal:false,next:{domain,pose},signal:locations(pose),need:'finish',cost:at};
    }});
    for(const path of [tail,branch?.steps]){
      if(!path?.length)continue;
      means.push({effect:'finish',path,forecast:({domain,pose})=>
        remainsValid(domain,pose,path)?{goal:true,cost:path.length}:{stop:true}});
    }
  }
  const answer=chooseFork({beliefs:[{domain:d,pose:ctx.state},{domain:rival,pose:ctx.state}],
    means,remaining,read:!options.ignoreReading,limit:meter.limit-meter.expanded});
  if(!answer){stats.declined++;proof.reason='unavailable';return trial}
  const {result,decision}=answer;
  meter.expanded+=result.counts.expanded;
  stats.forecasts+=result.counts.predictions;
  proof.offers=result.first;proof.questions=answer.stats.questions;
  proof.worst=result.tree?.worst;
  if(decision==null){stats.declined++;proof.reason=result.verdict;return trial}
  stats.predicted++;
  proof.choice=means[decision].name;
  if(options.quietScope)return trial;
  if(proof.choice==='bypass'){
    stats.changes++;
    const log={...alternative.log,scope:{...proof,previous:steps.length}};
    return {...alternative,log,meter};
  }
  stats.attempts++;
  const follow=pose=>means[advancePolicy(result.tree,locations(pose))?.command]?.path;
  ctx.discrimination={at,alternative:next,local,normalTail:follow(local),alternateTail:follow(next)};
  return trial;
}

// Validate the actual reading before taking a conditional continuation.
// The local revision is authoritative. A broader law never enters
// persistent memory merely because the agent avoided its test.
export function settleFork(ctx,scope,changed,compile){
  const q=ctx.discrimination;
  if(!q||!scope)return;
  if(q.at!==ctx.paid+1){
    if(changed){ctx.discrimination=undefined;scope.recomputed++}
    return;
  }
  ctx.discrimination=undefined;
  const pose=changed?q.alternative:q.local;
  if(!equal(ctx.state,pose)){scope.recomputed++;return}
  scope.observations++;
  if(changed)scope.contradicted++;
  const steps=changed?q.alternateTail:q.normalTail;
  if(!remainsValid(compile(ctx),ctx.state,steps)){
    scope.recomputed++;return;
  }
  scope.continued++;
  if(changed||!ctx.steps||steps.length!==ctx.steps.length||
    steps.some((t,k)=>t.op!==ctx.steps[k].op)){
    ctx.steps=steps.slice();
    ctx.pending=[];ctx.paid=0;ctx.reviewDue=false;ctx.method='resumed';
  }
}
