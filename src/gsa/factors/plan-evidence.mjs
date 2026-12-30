// A gesture can fulfil the plan while contradicting a secondary
// prediction. Test the claim of that plan before revising its alphabet.
// A direction that achieved its predicted symbolic operation may
// produce an unrelated geometric displacement. Preserve all measured
// readings. Postpone the disruptive control experiment for this step.
export function controlEvidence(study,completion,counts){
  if(!study?.review||study.active||study.trial)return false;
  counts.available++;
  if(completion?.matched===false){counts.failed++;return false}
  if(completion?.matched!==true||completion.refuted||completion.donated||completion.layout===false){
    counts.unsettled++;return false;
  }
  counts.fulfilled++;
  study.review=false;
  counts.postponed++;
  return true;
}

export function ownsClaim(plan,facts){
  if(plan.declared&&facts.some(t=>t.intended))return t=>t.intended||t.credit;
  const direct=t=>t.relation===plan.relation||t.credit||!!plan.study&&t.relation==='predictedChange';
  return facts.some(direct)?direct:t=>t.projection||t.position;
}

export function planEvidence(plan,facts,observed){
  if(!plan||facts.length!==observed.length)throw Error('Unpaired forecasts');
  const declared=ownsClaim(plan,facts);
  const primary=[],other=[];
  for(const [i,t]of facts.entries()){
    const out=observed[i];
    if(out.id!==t.id)throw Error('Forecast mismatch');
    if(out.matched==null)continue;
    const pledged=declared(t);
    (pledged?primary:other).push({relation:t.relation,satisfied:out.matched});
  }
  const failed=primary.some(x=>!x.satisfied);
  const kept=primary.length>0&&!failed;
  return {kept,failed,primary,secondaryFailure:other.some(t=>!t.satisfied)};
}

export const counts=()=>({observations:0,owned:0,satisfied:0,refuted:0,incidental:0,withheld:0,inspected:0});
export function reviewMotion(plan,facts,observed,totals){
  const evidence=planEvidence(plan,facts,observed);
  totals.observations++;
  totals.owned+=+(evidence.primary.length>0);
  totals.satisfied+=+evidence.kept;
  totals.refuted+=+evidence.failed;
  totals.incidental+=+(evidence.kept&&evidence.secondaryFailure);
  totals[evidence.kept?'withheld':'inspected']++;
  return evidence;
}
