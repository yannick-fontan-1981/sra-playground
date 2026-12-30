import {scopeCounts} from './conditional-refusal.mjs';
import {demandCounts} from './demand-policy.mjs';
import {VariableControls,motionCounts} from './variable-controls.mjs';
import {sameEncoding as same} from './collections.mjs';
// A multi-step proposal can be endorsed by a past trajectory. Carry
// evidence, never a command. The remaining route must be explicitly
// recomputed from the new observation by a currently eligible plan.
export const token=c=>c.p??c.d;
export const executable=(c,path)=>Array.isArray(path)&&path.length>0&&same(path[0],token(c));
export function continuation(plan,old){
  return !!old&&executable(plan.command,plan.route)&&same(old.path,plan.route);
}
export function grounds(facts,observed){
  const answers=new Map(observed.map(a=>[a.id,a]));
  const chosen=facts.filter(t=>t.projection);
  const required=chosen.length?chosen:facts.filter(t=>t.position);
  const probes=[];
  for(const t of required){
    const result=answers.get(t.id);
    if(result?.matched===false)return [];
    if(result?.matched!==true)continue;
    const belief=t.appraisal?.expected??.5;
    probes.push({id:t.id,belief});
  }
  return probes;
}
export class Pursuit{
  constructor(options={},stats={}){
    if(options.variableControls)this.controls=new VariableControls(stats.participants??=motionCounts(),
      options.staticControls||options.fixedRoles,options.staticControls||options.fixedResponses,options.offerTargets,options,
      options.needDrive?(stats.demand??=demandCounts()):undefined,
      options.compareRefusal?(stats.possibleRefusal??=scopeCounts()):undefined);
    this.opts=options;
    this.credit=new Map();
  }
  reset(){this.live=undefined;this.controls?.reset()}
  observe(plan,ref,facts,observed,won,judgements){
    const old=this.live;
    this.live=undefined;
    if(!executable(plan.command,plan.route))return;
    const matches=continuation(plan,old);
    if(matches&&plan.route.length===1){
      // Only realized and previously announced paths can teach a
      // preference for the type of plan that began the prediction.
      const prior=this.credit.get(old.family);
      const yes=(prior?.yes??0)+Number(won),no=(prior?.no??0)+Number(!won);
      this.credit.set(old.family,{ref,yes,no});
    }
    if(won||plan.route.length===1)return;
    const probes=grounds(facts.map((f,i)=>({...f,appraisal:judgements?.[i]?.proof})),observed);
    if(!probes.length&&!this.opts.noObservationProof)return;
    const belief=probes.length?Math.min(...probes.map(t=>t.belief)):.5;
    this.live={ref,path:plan.route.slice(1),family:matches?old.family:plan.relation,probes,belief,
      first:matches?old.first:ref,kept:1+(matches?old.kept:0)};
  }
  assess(plans){
    const old=this.live;
    if(!old)return;
    const learned=this.credit.get(old.family);
    if(!this.opts.noHistory&&(!learned||learned.yes<=learned.no))return;
    const ratio=this.opts.noHistory?1:learned.yes/(learned.yes+learned.no);
    const support=Math.log1p(old.kept)*ratio*(this.opts.noExpected?1:old.belief);
    if(!(support>0))return;
    const reference=plans.reduce((best,p)=>Number.isFinite(p.utility)&&(!best||best.utility<p.utility)?p:best,null);
    if(!reference)return;
    const alternative={score:reference.utility,command:token(reference.command),relation:reference.relation};
    for(const p of plans){
      if(!continuation(p,old)||!Number.isFinite(p.utility)||p.utility<-.8)continue;
      p.progress={ref:old.ref,first:old.first,family:old.family,kept:old.kept,probes:old.probes,learned,
        support,score:p.utility,alternative};
      if(!this.opts.observePursuit)p.utility+=support;
    }
  }
}
