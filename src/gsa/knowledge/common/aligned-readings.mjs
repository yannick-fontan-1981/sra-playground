// Small public panels. The caller supplies trials in arbitrary order;
// never trust positional alignment across observations. Distinct roles
// have been varied while comparison conditions are held fixed.
const known='established';
const int=Number.isSafeInteger,vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(int);
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export function comparable({past,returns,deadline},meter){
  const fail=(reason,condition='unknown')=>({reason,condition});
  if(!Array.isArray(past)||past.length<2||past.length>12||
      !Array.isArray(returns)||returns.length!==past.length)return fail('population');
  const n=past.length,w=past[0]?.values?.length;
  if(!int(w)||w<1||w>12||!int(deadline))return fail('horizon');
  if(!meter.spend('inspected',n*(5*w+26)))return fail('intake-limit');
  const basis=past[0],byRole=new Map();
  for(const e of returns){
    if(!e||!int(e.role)||byRole.has(e.role))return fail('ambiguous-role','contradicted');
    byRole.set(e.role,e);
  }
  const roles=[],rows=[],answer=[],identities=new Set(),symbols=new Set();
  for(const p of past){
    if(!p||!int(p.role)||identities.has(p.role))return fail('ambiguous-role','contradicted');
    const a=byRole.get(p.role);
    if(!a)return fail('unmatched-role');
    if(p.source!=='observation'||a.source!=='observation')return fail('unobserved');
    if(!vec(p.values,w)||!int(a.value))return fail('missing-reading');
    if(!int(p.frame)||!int(p.channel)||p.frame!==basis.frame||p.channel!==basis.channel||
      p.channel!==a.channel||p.frame!==a.frame)return fail('different-frame','contradicted');
    if(!vec(p.follow,w-1)||!same(p.follow,basis.follow))return fail('changed-intervention','contradicted');
    if(!vec(p.times,w)||!same(p.times,basis.times)||p.times.some((t,i)=>t<0||i&&p.times[i-1]>=t))
      return fail('different-horizon','contradicted');
    if(!int(a.at)||a.at<=p.times.at(-1)||!int(a.op))return fail('missing-window');
    if(a.at>deadline)return fail('expired-return','expired');
    if(a.op!==returns[0].op||a.at!==returns[0].at)return fail('unmatched-challenge','contradicted');
    identities.add(p.role);roles.push(p.role);rows.push(p.values.slice());answer.push(a);
    for(const value of p.values)symbols.add(value);
  }
  // A common column fixes its symbol under any admissible renaming.
  // Covering every symbol suffices. Failure of this test is inconclusive.
  if(!meter.spend('comparisons',n*(w+5)))return fail('calibration-limit');
  const fixed=commonSymbols(rows);
  const choices=answer.every(a=>int(a.choice))?answer.map(a=>a.choice):null;
  const flags={
    'fixed-signs':fixed.size===symbols.size?known:'unknown',
    'decision-relevant':choices?known:'unknown','one-per-role':known,
    'controlled':known,'measured':known,'same-probe':known,'observed-return':known
  };
  const raw={histories:rows,interventions:roles,last:rows.map(t=>t.at(-1)),
    continuation:answer.map(a=>a.op),return:answer.map(a=>a.value),choices};
  const scope={frame:basis.frame,channel:basis.channel,roles,times:basis.times.slice(),
    follow:basis.follow.slice(),at:answer[0].at,op:answer[0].op,deadline};
  return {n,w,raw,scope,flags,calibration:{total:symbols.size,fixed:[...fixed].sort((a,b)=>a-b)}};
}

export function commonSymbols(rows){
  const fixed=new Set();
  for(let i=0;i<rows[0].length;i++)
    if(rows.every(t=>t[i]===rows[0][i]))fixed.add(rows[0][i]);
  return fixed;
}
