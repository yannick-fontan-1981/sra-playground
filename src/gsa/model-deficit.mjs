import policy from './repair-policy.json' with {type:'json'};
export {policy};

// Residuals are actual pixel transitions, not labels from the evaluator.
export function residual(before,after,command){
  const changes=[];
  for(let y=0;y<before.length;y++)for(let x=0;x<before[y].length;x++){
    const from=before[y][x],to=after[y][x];
    if(from!==to)changes.push({p:[x,y],from,to});
  }
  return {command,changes};
}
export function deficit(review,event,plan=policy){
  const {diagnosis:d,status}=review;
  // First let an unfinished inquiry use its own operators.
  if(!['end','unverified'].includes(status)||d?.actor)return;
  const changes=event.changes;
  const facts=[status==='unverified'?'forecast-unreadable':d?.conflict?'multiple-sources':'no-source'];
  if(changes.length)facts.push('visible-change');
  if(changes.length===2&&changes[0].from===changes[1].to&&changes[0].to===changes[1].from)
    facts.push('exchange');
  const applicable=plan.repairs.filter(r=>r.needs.every(t=>facts.includes(t))).sort((a,b)=>a.cost-b.cost);
  const over=changes.length>plan.budget.maxDelta;
  return {facts,question:status==='unverified'?'locate predicted body':'locate control source',
    command:event.command,changed:changes.length,expected:review.witness??null,
    considered:plan.repairs.map(r=>({id:r.id,missing:r.needs.filter(t=>!facts.includes(t))})),
    operators:over?[]:[...new Set(applicable.map(r=>r.operator))],
    limit:over?'delta budget':!applicable.length?'no applicable reader':null};
}
