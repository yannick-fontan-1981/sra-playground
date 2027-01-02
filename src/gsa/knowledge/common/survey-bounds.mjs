// Reapply the substitution question to two procedures answering the same
// yes/no request. A certificate can displace the full projection only if
// it covers every viable provider. No result from that projection is read.
import {decide} from './survey-services.mjs';

// In the relaxed primitive transition there are no closing gates. A walk,
// displacement and area step move the acting body at most one grid edge.
// The remaining possible nonlocal transition exchanges the actor with an
// agent, crate or threat. Mirrors can redirect the ray, never receive it.
export function bound(labels,short,state,laws,pay){
  const population=[...state.agents,...state.crates,...state.threats];
  const labelsOf=state.agents.map(p=>labels[p]);
  const residents=new Set(population.map(p=>labels[p]).filter(q=>short.has(q)));
  if(!pay(1+state.agents.length+population.length+short.size))return;
  if(!residents.size)return {noTarget:true,regions:0};
  const candidates=[];
  for(const [i,rows]of laws.entries()){
    if(!pay(1+rows.length))return;
    const remote=rows.filter(t=>!t.area&&t.permute&&(t.range==null||t.range>1)).length;
    if(remote&&labelsOf[i]>=0)candidates.push({
      region:labelsOf[i],complete:remote===rows.length,plural:rows.length>1});
  }
  let firm=false;
  for(const target of residents){
    if(!pay(1+2*candidates.length))return;
    let eligible=0,guaranteed=false,uncertain=false;
    for(const t of candidates){
      if(t.region===target)continue;
      guaranteed||=t.complete;uncertain||=t.plural;
      if(t.complete||t.plural)eligible++;
    }
    // A provider with several nonlocal laws can play either role,
    // but cannot serve as its own substitute.
    if(guaranteed&&uncertain&&eligible>1)return {open:true,regions:residents.size};
    firm||=guaranteed;
  }
  return {noCertain:!firm,noPair:firm,regions:residents.size};
}

export function substituteSurvey(labels,short,x,ctx,ledger,o={}){
  // A closing gate may displace an actor by more than the assumed step.
  // Do not use this certificate with the non-relaxed transition.
  const complete=!o.presentOnly;
  const limit=complete?bound(labels,short,x.state,x.laws,ledger.pay):{};
  if(!limit)return;
  const facts={'bounded-domain':complete,'decision-only':!o.needWitnesses,'same-projection':complete,
    'no-possible-contact':!!limit.noTarget,'no-complete-provider':!!limit.noCertain,
    'no-distinct-rival':!!limit.noPair,'projection-available':true};
  const proof=decide(facts,ctx.cost,o);
  if(!proof)return;
  const substitute=proof.selected.includes('short-proof');
  return {proof,limit,substitute,applied:substitute&&!o.auditBounds&&!o.passive&&!o.unlinked};
}
