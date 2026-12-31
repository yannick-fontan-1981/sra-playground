// A correspondence is a one-step, revisable claim. It cannot inherit
// the authority of a solved trajectory. Compare commitments before any
// peer act is sent to the learner. No counterfactual rollout is added.
import {canTestRoute,uncommitted} from './surface-advisor.mjs';
import {agrees} from './public-learner.mjs';
import {contains} from './scene.mjs';
import {tentative} from './model-outcome.mjs';

export function reviewField({candidate,incumbent,plan,context,mode,remaining}){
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
