// A gesture can fulfil the plan while contradicting a secondary
// prediction. Test the claim of that plan before revising its alphabet.
export function planEvidence(plan,facts,observed){
  if(!plan||facts.length!==observed.length)throw Error('Unpaired forecasts');
  const direct=t=>t.relation===plan.relation||t.credit||!!plan.study&&t.relation==='predictedChange';
  const stated=facts.some(direct);
  const primary=[],other=[];
  for(const [i,t]of facts.entries()){
    const out=observed[i];
    if(out.id!==t.id)throw Error('Forecast mismatch');
    if(out.matched==null)continue;
    const pledged=stated?direct(t):t.projection||t.position;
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
