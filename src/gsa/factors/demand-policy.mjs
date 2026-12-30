// Experimental portfolio. A passive proposal is compared only on
// identical inputs. Withdrawals never fall back to a historic shortcut.
import {constructPlan} from './construct-plan.mjs';
import {composeMotion} from './participant-plans.mjs';

export const demandFields='attempts direct obligations guarded tested considered rejected projected prepared combined breadth links forecast matched resumed invalidated forgotten verified credit open cuts developed peak auxiliary maxAuxiliary';
export const demandCounts=()=>Object.fromEntries(demandFields.split(' ').map(k=>[k,0]));
export function requestPlan(d,ctx,remaining,options,stats){
  const scale=options.smallerSearch?0.25:options.largerSearch?2:1;
  const trial=constructPlan(d,ctx.state,{remaining,limit:400000*scale,relations:250000*scale,
    noInverse:options.omitInversion,noMeans:options.omitMeans,breadth:options.blindBreadth});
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
      if(forget){
        stats.forgotten++;
        ctx.steps=undefined;ctx.pending=undefined;
        return;
      }
    }
  }
}
