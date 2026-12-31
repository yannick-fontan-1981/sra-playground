import {preservePossibilities} from './preserve-possibilities.mjs';

// A reference to a dormant unit is compatible with support in either
// direction. It could enable its holder, or require the holder in turn.
// Nothing here proves that a different menu operation will succeed.
function estimate(n,free,links,held,law){
  const additions=law==='dependent'?Math.min(links,held):law==='any'?held:0;
  const usable=law==='requires'?n-links:law==='opposite'?links:n;
  const capacity=free?Math.min(usable,free+additions):0;
  return n+Math.max(0,n-capacity);
}

export function protectSchedule(r,contacts,remaining,live,confirmed,options,q){
  if(!contacts.length||r.pending.some(t=>t.state==='partial'))return;
  const n=r.pending.length,[free,held]=r.vector,links=r.pending.filter(t=>t.links).length;
  if(!links||!free)return;
  // No closed-form cost for the complement when authorization can
  // alternate between many bearers. Keep the hypothesis in the reader.
  const cases=live.filter(t=>t!=='unrelated');
  if(!options.ignoreRefusal&&!confirmed.has('coincident'))cases.push('requires');
  if(options.symmetric&&!confirmed.has('independent'))cases.push('opposite');
  if(!cases.length)return;
  const prior=cases.map(law=>({price:0,remaining:estimate(n,free,links,held,law)}));
  const after=contacts.map(t=>cases.map(law=>{
    const related=t.category==='coincident';
    const denied=law==='requires'&&related||law==='opposite'&&!related;
    if(denied)return {price:1,remaining:estimate(n,free,links,held,law)};
    const outcome=t.effects.find(v=>v.kind===law)?.next;
    const nextFree=outcome?.[0]??free-1;
    const left=outcome?.[1]??held;
    return {price:1,remaining:estimate(n-1,nextFree,links-Number(related),left,law)};
  }));
  const comparison=preservePossibilities(remaining,prior,after,q);
  if(!comparison)return {status:'unknown',cases};
  for(const [i,t] of contacts.entries()){
    const {lost}=comparison.choices[i];
    t.consequences={plans:after[i],lost:lost.map(k=>cases[k])};
    if(!options.watchProtection)t.rank=[Number(lost.length>0),lost.length,...t.rank];
  }
  return {status:'estimated',cases,prior,retained:comparison.kept.map(i=>cases[i])};
}
