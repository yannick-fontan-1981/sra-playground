// A correspondence is a one-step, revisable claim. It cannot inherit
// the authority of a solved trajectory. Compare commitments before any
// peer act is sent to the learner. No counterfactual rollout is added.
import {canTestRoute,uncommitted} from './surface-advisor.mjs';
import {agrees} from './public-learner.mjs';
import {contains} from './scene.mjs';
import {renewal,tentative} from './model-outcome.mjs';

// Protect a delivered effect, an investigation, or a supported plan.
// Merely producing a forecast is insufficient to show its desirability.
// Evidence of an arrival can be shared even if the sponsor differs.
function continuation(p,incumbent,plan,context,mode,result){
  const peer=!!context.measuredByPeer;
  const confirmed=p.observed>0&&p.revalidated===p.continuation.length&&
    !(peer&&mode==='personal');
  const support=renewal(plan,{verified:confirmed},{
    renewModel:mode!=='guarded',testModel:mode!=='strict'
  });
  const prior=support.plan;
  const point=incumbent?.d===6&&incumbent.p;
  const stay=!!(point&&p.origin&&contains(p.origin,point));
  const shared=!!(point&&p.region&&contains(p.region,point));
  const boundary={confirmed,peer,stay,shared,advice:support.advice};
  const decide=(reason,eligible)=>({...result(reason,eligible),boundary});
  if(!uncommitted(prior,context.busy))return decide('commitment');
  if(!prior)return decide('silent',true);
  if(prior.route?.length>1||prior.agreement||prior.possibleEnd||prior.classification)
    return decide('prior-project');
  // Sharing a region is compatible with the model, not a certificate
  // that all pixels are interchangeable. Verify the actual movement.
  if(shared&&mode!=='pointwise')return decide('shared-region');
  if(!canTestRoute(prior,false,context.exhausted)&&!tentative(prior,context))
    return decide('supported-peer');
  if(confirmed)return decide('supported-continuation',true);
  // A rival point inside the stationary carrier is a plausible
  // selection, but it cannot test the proposed arrival on this turn.
  if(!p.observed&&stay&&mode!=='deferred')return decide('test-arrival',true);
  // A verified observation from an earlier episode licenses a new
  // experiment. The first return still has to confirm the new binding.
  if(!p.observed&&p.application&&mode!=='blocked'){
    const otherPossible=point&&p.choices.some(v=>v[0]===point[0]&&v[1]===point[1]);
    if(mode==='firsttest')return decide('unconditional-test',true);
    if(p.application.scope==='analogous'&&(mode!=='handover'||!otherPossible))
      return decide('test-analogy',true);
  }
  return decide('need-a-measurement');
}

// A path to a putative goal has no authority to break a commitment.
// Ask what one step can test and whether delay still permits that test.
export function reviewAddress({candidate,incumbent,plan,context,mode,remaining}){
  const p=candidate.proof.field.project;
  const same=agrees(candidate.command,incumbent);
  const projected=p.forecast;
  const head=p.continuation[0],cost=p.continuation.length;
  const inScope=p.choices.some(v=>agrees({d:6,p:v},incumbent));
  const grounded=cost>0&&cost<=remaining&&p.continuation.at(-1)===p.goal&&
    p.site!==head&&head===projected?.target&&projected.arrivals.length>0&&
    p.choices.some(v=>agrees({d:6,p:v},candidate.command));
  const evidence={kind:'address',same,cost,slack:remaining-cost,grounded,inScope,
    observed:p.observed,maintained:p.scope==='trail',condition:!!p.condition};
  const result=(reason,eligible=false)=>({...evidence,reason,eligible});
  if(same)return result('agreement');
  if(!grounded)return result('unsupported');
  if(["renewed","guarded","strict","personal","deferred","pointwise","blocked","handover","firsttest"].includes(mode))
    return continuation(p,incumbent,plan,context,mode,result);
  if(!uncommitted(plan,context.busy))return result('commitment');
  if(!plan)return result('silent',true);
  if(mode==='relay')return result('occupied');
  if(plan.route?.length>1||plan.agreement||plan.possibleEnd||plan.classification)
    return result('prior-project');
  if(mode==='simple')return result('first-proposal',true);
  if(inScope)return result('compatible');
  if(!canTestRoute(plan,false,context.exhausted)&&!tentative(plan,context))return result('supported-peer');
  if(!p.observed&&!context.exhausted&&cost<remaining)return result('wait-for-measurement');
  return result(p.observed?'verified-arrival':'last-funded-test',true);
}

export function reviewField({candidate,incumbent,plan,context,mode,remaining}){
  if(candidate.proof.field.project.kind==='address')
    return reviewAddress({candidate,incumbent,plan,context,mode,remaining});
  const p=candidate.proof.field.project;
  const same=agrees(candidate.command,incumbent);
  const local=p.source==='local-measurement';
  const compatible=incumbent?.d===6&&Array.isArray(incumbent.p)&&
    p.places?.some(box=>contains(box,incumbent.p))||false;
  const cost=p.residual.length,slack=remaining-cost;
  const informative=new Set(p.expected.map(r=>r.changes.join(','))).size>1;
  const progress=p.expected.some(t=>t.changes.includes(p.roles.site));
  const guaranteed=p.expected.length>0&&p.expected.every(t=>t.changes.includes(p.roles.site));
  const evidence={cost,slack,informative,progress,guaranteed,compatible,local};
  const result=(reason,eligible=false)=>({...evidence,reason,eligible,same});
  if(same)return result('agreement');
  if(!cost||slack<0||!progress||p.roles.prior===p.roles.target||!p.roles.margin)
    return result('unsupported');
  if(!uncommitted(plan,context.busy))return result('commitment');
  if(!plan)return result('silent',true);
  if(mode==='relay')return result('occupied');
  // The simple comparator permits an alternative to any isolated
  // exploratory gesture. Both rules retain protected plans.
  if(plan.route?.length>1||plan.agreement||plan.possibleEnd||plan.classification)
    return result('prior-project');
  if(mode==='simple')return result('first-proposal',true);
  if(compatible)return result('shared-objective');
  const weak=canTestRoute(plan,false,context.exhausted)||tentative(plan,context);
  if(!weak)return result('unpriced-recovery');
  if(local&&guaranteed)return result('measured-progress',true);
  if(!informative)return result('no-discrimination');
  if(!context.exhausted&&slack>0)return result('wait-for-evidence');
  return result('last-funded-test',true);
}
