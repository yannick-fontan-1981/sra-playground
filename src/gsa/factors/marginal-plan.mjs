// One population may have several roles in independent totals. Each
// grant changes every marginal at once, including explicitly empty rows.
import {minimize,support} from './balance.mjs';
import {sameSequence,distinct} from './collections.mjs';
export function prefixDomain(path,incidences,{from=0,mandatory=false,allowed,prices}={}){
  if(!Number.isInteger(from)||from<0||from>path.length||distinct(path).length!==path.length)
    throw Error('Invalid path');
  const terms=[],out=[];
  for(let end=0;end<=path.length;end++){
    if(end)terms.push(...incidences(path[end-1]));
    if((!end&&mandatory)||allowed&&!allowed.includes(end))continue;
    const address=end===from?undefined:path[end<from?end:end-1];
    const cost=address==null?0:prices?.(address,Math.abs(end-from))??1;
    out.push({prefix:path.slice(0,end),end,terms:[...terms],cost,address});
  }
  return out;
}
export function aggregate(choices,count){
  const loads=Array(count).fill(0);
  for(const option of choices)for(const [j,n] of option.terms){
    if(!Number.isFinite(loads[j])||!Number.isFinite(n))throw Error('Unknown margin');
    loads[j]+=n;
  }
  return loads;
}
export function marginalPlan(domains,limits,left,{all=false,limit=8192,look=1024}={}){
  const eligible=all?domains.map(row=>row.filter(t=>t.end>0)):domains;
  const price=t=>t.cost;
  const supportProof=look?support(eligible,limits,{limit:look}):undefined;
  const r=minimize(supportProof?.open??eligible,limits,{price,limit,ceiling:left});
  if(!r.choice)return r;
  const totals=aggregate(r.choice,limits.length);
  if(!totals.every((v,k)=>v>=limits[k][0]&&v<=(limits[k][1]??limits[k][0])))throw Error('Inconsistent quotas');
  return {...r,proof:{cost:r.cost,optimal:r.optimal,totals,unused:r.choice.filter(t=>!t.end).length,
    excluded:supportProof?.removed.length,cut:supportProof?.cut,nodes:supportProof?.nodes}};
}
export function marginTotals(axes){
  const bounds=axes.map(quotas=>quotas.reduce(([lo,hi],cell)=>{
    const [m,n=m]=Array.isArray(cell)?cell:[cell];
    if(!Number.isSafeInteger(m)||!Number.isSafeInteger(n)||m<0||n<m)throw Error('Bad margin');
    return [lo+m,hi+n];
  },[0,0]));
  const low=Math.max(...bounds.map(t=>t[0])),high=Math.min(...bounds.map(t=>t[1]));
  return {low,high,possible:low<=high};
}
// Joint evidence can distinguish unit toggles, a continuous prefix
// and a suffix. Each reading retains all rival answers consistent so far.
export function reachRules(path,events){
  const laws=['prefix','suffix','independent'];
  return laws.filter(law=>{
    let active=new Set();
    for(const {at,seen} of events){
      if(!path.includes(at))return false;
      const row=law==='suffix'?path.slice().reverse():path;
      const old=active.has(at);
      if(law==='independent'){
        if(old)active.delete(at);else active.add(at);
      }else active=new Set(row.slice(0,row.indexOf(at)+Number(!old)));
      if(seen!=null&&!sameSequence(path.filter(i=>active.has(i)),path.filter(i=>seen.includes(i))))return false;
    }
    return true;
  });
}
