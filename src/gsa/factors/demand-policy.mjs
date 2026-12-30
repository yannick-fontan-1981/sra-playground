// Experimental portfolio. A passive proposal is compared only on
// identical inputs. Withdrawals never fall back to a historic shortcut.
import {constructPlan} from './construct-plan.mjs';
import {contest} from './conditional-refusal.mjs';
import {reconsider} from './reconsider.mjs';
import {composeMotion,motionSearch} from './participant-plans.mjs';

export const demandFields='attempts direct obligations guarded tested considered rejected projected prepared combined breadth links forecast matched resumed invalidated forgotten verified credit open cuts developed peak auxiliary maxAuxiliary reviews reviewCost reviewCuts replaced avoided';
export const demandCounts=()=>Object.fromEntries(demandFields.split(' ').map(k=>[k,0]));
export function requestPlan(d,ctx,remaining,options,stats,scope){
  const scale=options.smallerSearch?0.25:options.largerSearch?2:1;
  const relaxation=scope?{}:undefined;
  if(scope)ctx.discrimination=undefined;
  let trial=constructPlan(d,ctx.state,{remaining,relaxation,limit:400000*scale,relations:250000*scale,
    noInverse:options.omitInversion,noMeans:options.omitMeans,breadth:options.blindBreadth});
  if(scope){
    if(options.quietScope){
      // Observing the alternative must not spend the balance of the
      // player's later resumption check or modify a scheduled action.
      const shadow=contest(d,ctx,remaining,{...trial,meter:{...trial.meter}},options,scope,relaxation);
      if(shadow.log.scope)trial.log.shadowCost=shadow.meter;
    }else trial=contest(d,ctx,remaining,trial,options,scope,relaxation);
  }
  const {steps,method,log,meter}=trial;
  stats.attempts++;
  stats.developed+=meter.expanded;stats.auxiliary+=meter.work;
  stats.peak=Math.max(stats.peak,meter.expanded);stats.maxAuxiliary=Math.max(stats.maxAuxiliary,meter.work);
  stats.obligations+=log.obligations?.length??0;
  stats.guarded+=Number(!!log.indirect?.length);
  stats.tested+=Number(!!log.need);
  stats.considered+=log.considered;
  stats.rejected+=Object.values(log.rejected).reduce((n,x)=>n+x,0);
  stats.cuts+=Number(meter.cut);
  if(!steps?.length)stats.open++;
  else{
    stats.projected++;
    stats[{established:'direct',placement:'prepared',interleaved:'combined',breadth:'breadth'}[method]]++;
    stats.links+=log.links?.length??0;
    stats.forecast+=log.links?.filter(l=>l.diff).length??0;
  }
  // This receipt leaves the player through the ordinary telemetry. It
  // contains only the bound facts and the proposal at decision time.
  ctx.invention={...log,meter,passive:!!options.needPassive,
    predicted:steps?.map(t=>t.op.select==null?t.op.input:{select:t.op.select})};
  if(options.needPassive)return composeMotion(d,ctx.state,{remaining});
  if(options.reviewReturn)ctx.account={limit:meter.limit,used:meter.expanded};
  ctx.pending=log.links??[];
  ctx.paid=0;
  return trial;
}
export function afterDemand(ctx,stats,forget){
  const paid=++ctx.paid;
  stats.verified++;
  for(const l of ctx.pending){
    if(l.diff?.at===paid)stats.matched++;
    if(l.resume===paid){
      stats.resumed++;
      if(ctx.account)ctx.reviewDue=true;
      if(forget){
        stats.forgotten++;
        ctx.steps=undefined;ctx.pending=undefined;
        return;
      }
    }
  }
}

// A new review draws from the unused balance of the previous search.
// Subsequent public contradictions still trigger normal model repair.
export function reviewReturn(d,ctx,remaining,options,stats){
  ctx.reviewDue=false;
  const account=ctx.account;
  const changes=ctx.steps.reduce((n,t)=>n+Number(t.op.select!=null),0);
  if(!changes||!account)return;
  const request={price:ctx.steps.length,changes,uncertain:ctx.repairs>0,remaining,
    allowance:account.limit-account.used,strict:options.strictReserve};
  const {steps,proof}=reconsider(request,(horizon,limit)=>{
    const budget={limit,expanded:0,exact:true,cut:false};
    const steps=motionSearch(d,ctx.state,horizon,budget,false);
    return {steps,expanded:budget.expanded,cut:budget.cut};
  });
  const charge=proof.expanded??0;
  account.used+=charge;
  stats.developed+=charge;stats.reviewCost+=charge;
  stats.peak=Math.max(stats.peak,account.used);
  stats.reviews++;
  if(proof.cut)stats.reviewCuts++;
  if(steps){
    if(ctx.discrimination)ctx.discrimination=undefined;
    stats.replaced++;
    stats.avoided+=changes;
    ctx.steps=steps;
    ctx.pending=[];
    ctx.paid=0;ctx.method='established';
  }
  return proof;
}
