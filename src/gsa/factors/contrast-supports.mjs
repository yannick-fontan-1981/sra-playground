// Compare predicted effects independently of their addresses. First
// compare the support that an intervention would exercise. An unchanged
// forecast can still be worth testing on a visibly different material.
// Candidates with unknown effects keep their original order.
export function contrastedProbe(choices,project,witnessed){
  if(choices.length<2||!witnessed.length)return;
  const known=witnessed.map(project);
  const signatures=new Set(known.filter(Boolean).map(v=>v.join(',')));
  if(!signatures.size)return;
  const effects=choices.map(project);
  const first=effects[0];
  if(!first||!signatures.has(first.join(',')))return;
  const other=effects.findIndex(p=>p&&!signatures.has(p.join(',')));
  if(other<=0)return;
  return {choice:choices[other],before:first,after:effects[other],
    skipped:other,measured:signatures.size,distinct:new Set(effects.filter(Boolean).map(p=>p.join(','))).size};
}
