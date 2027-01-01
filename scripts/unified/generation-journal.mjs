// Read-only summaries made AFTER a decision. They never call a proposer,
// enumerate extra hypotheses or modify the evidence they are measuring.
import {digest} from './harness.mjs';

export function rupture(event){
  const {proof:p,review:r}=event;
  const stopped=p.cost.cuts||p.attempts.some(t=>t.cut);
  if(!p.inputs.length)return stopped?'limited-reading':'unpublished';
  if(!p.requests.length)return 'no-need';
  if(!p.eligible&&!p.plans&&!p.attempts.length)return 'unmatched';
  if(!p.plans)return stopped||p.lack==='capacity'?'limited-search':'no-realization';
  if(!p.command)return p.decision.chosen==null?'excluded':'withheld';
  if(!r)return 'unknown';
  if(r.credit)return 'credit';
  if(r.outcome==='contradicted'||r.reads.some(t=>t.status==='contradicted'))return 'contradicted';
  if(!r.reads.length||r.reads.every(t=>t.status==='unmeasured'))return 'unresolved';
  return 'observed';
}

export function journal(e){
  const {proof:p,applied:a,review:r}=e;
  const cost=(r??a??p).cost;
  const reason=rupture(e);
  return {at:p.at,scope:p.scope,remaining:p.remaining,stage:reason,
    published:p.inputs,missing:p.missing,reference:e.reference?.reason,
    origin:digest(p.requests.map(x=>[x.rel,x.roots,x.missing])),
    questions:digest(p.requests.map(x=>[x.end,x.effect,x.test,x.information])),
    demands:p.requests.length,eligible:p.eligible,candidates:p.plans,
    admissible:p.decision.rows.length,rejected:p.decision.rejected.length,
    rights:p.lack,forecast:digest(p.forecasts),command:p.command??null,
    feedback:r&&(r.credit?'credit':r.outcome??r.reads.map(t=>t.status)),
    paid:cost.spent,branches:cost.branches,cuts:cost.cuts,
    stopped:p.attempts.flatMap(t=>t.cut?[t.cut]:[])};
}
