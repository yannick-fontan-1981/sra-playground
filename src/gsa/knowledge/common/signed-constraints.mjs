// Finite changes to signed terms. Each unknown can contribute to
// several equations. Nothing here knows positions, gestures or frames.
export function aggregate(totals,rule){
  if(rule==='sum')return totals.slice();
  if(rule==='direction')return totals.map(Math.sign);
  throw Error('Unknown combination law');
}
export function totals(weights,signs){
  if(!weights.length||weights.length!==signs.length)throw Error('Unbound terms');
  const out=weights[0].map(()=>0);
  for(const [i,w]of weights.entries())for(const [j,v]of w.entries())out[j]+=v*signs[i];
  return out;
}
const reaches=(t,v,rule)=>v==null||(rule==='sum'?t:Math.sign(t))===v;
function feasible(center,radius,wanted,rule){
  if(wanted==null)return true;
  if(rule==='sum'||!wanted)return Math.abs(center-wanted)<=radius;
  return wanted>0?center+radius>0:center-radius<0;
}
// Branch on the unresolved term whose impact is greatest. Bounds are
// optimistic, so an impossibility prunes every extension of this prefix.
// A cut does not license a conclusion that no solution exists.
export function realize(weights,signs,target,rules,remaining,cost,controls={}){
  const stats={expanded:0,pruned:0,cuts:0,repeated:0,compatible:0,edges:0};
  const account=(n)=>{
    if(!cost.assess(0,n)){stats.cuts++;return false}
    stats.edges+=n;return true;
  };
  if(!rules.length||!weights.length||!cost.budget.walks||!cost.budget.search||
     !cost.assess(1)||!account(target.length*weights.length)){
    stats.cuts++;return {stats};
  }
  cost.budget.walks--;
  const n=weights.length;
  const fixed=target.map(()=>0),slack=target.map(()=>0);
  const pending=weights.map((w,i)=>{
    const terms=[];
    for(const [j,t]of w.entries())if(t&&target[j]!=null){
      terms.push([j,t]);slack[j]+=Math.abs(t);
    }
    return {i,terms};
  }).filter(t=>t.terms.length);
  pending.sort((a,b)=>b.terms.length-a.terms.length||a.i-b.i);
  const suffix=signs.slice();
  let best,limit=remaining+1;
  function solve(d,spent){
    if(stats.cuts||spent>=limit)return;
    if(!cost.budget.search){stats.cuts++;return}
    cost.budget.search--;stats.expanded++;
    if(!account(target.length*rules.length+1))return;
    if(!controls.enumerate)for(const rule of rules)for(const [j,v]of target.entries()){
      if(!feasible(fixed[j],slack[j],v,rule)){stats.pruned++;return}
    }
    if(d===pending.length){
      if(!rules.every(r=>target.every((v,j)=>reaches(fixed[j],v,r))))return;
      stats.compatible++;
      limit=spent;best=suffix.slice();return;
    }
    const {i,terms}=pending[d];
    if(!account(2+8*terms.length))return;
    for(const [j,w]of terms)slack[j]-=Math.abs(w);
    for(const v of [signs[i],controls.neutralize?0:-signs[i]]){
      suffix[i]=v;
      for(const [j,w]of terms)fixed[j]+=v*w;
      solve(d+1,spent+Number(v!==signs[i]));
      for(const [j,w]of terms)fixed[j]-=v*w;
    }
    suffix[i]=signs[i];
    for(const [j,w]of terms)slack[j]+=Math.abs(w);
  }
  solve(0,0);
  if(!best)return {stats};
  const changes=best.flatMap((v,i)=>v===signs[i]?[]:[i]);
  if(changes.length>remaining||!account(n*target.length+rules.length*target.length))return {stats};
  const result=totals(weights,best);
  if(!rules.every(r=>target.every((v,j)=>reaches(result[j],v,r))))throw Error('Invalid solution');
  return {stats,changes,best,alternatives:rules.map(r=>aggregate(result,r)),optimal:!stats.cuts};
}
