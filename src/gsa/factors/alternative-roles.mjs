// Preserve the status quo as a competing explanation. Scores belong to
// the same candidate list. Never compare raw log weights across menus.
export function probabilities(scores){
  if(!scores.length||!scores.every(Number.isFinite))throw Error('Need finite scores');
  let high=-Infinity;
  for(const v of scores)high=Math.max(high,v);
  const masses=scores.map(x=>Math.exp(x-high));
  const total=masses.reduce((s,x)=>s+x,0);
  return masses.map(x=>x/total);
}
function ranks(scores){
  const order=scores.map((_,i)=>i).sort((i,j)=>scores[j]-scores[i]);
  const result=[];
  for(let i=0;i<order.length;){
    let j=i+1;
    while(j<order.length&&scores[order[i]]-scores[order[j]]<=1e-9)j++;
    const value=(i+j-1)/2;
    for(;i<j;i++)result[order[i]]=value;
  }
  return result;
}
export function readings(observed,flat){
  if(observed.length!==flat.length)throw Error('Mismatched menus');
  const a=probabilities(observed),b=probabilities(flat);
  const u=ranks(observed),v=ranks(flat);
  const index=observed.map((_,i)=>i);
  return {observed,flat,posterior:index.map(i=>(a[i]+b[i])/2),
    either:index.map(i=>Math.max(a[i],b[i])),log:index.map(i=>(observed[i]+flat[i])/2),
    robust:index.map(i=>-Math.max(u[i],v[i]))};
}
export function top(scores,ban,ids,other){
  let best;
  for(let j=0;j<scores.length;j++){
    if(ban.has(j))continue;
    if(best===undefined||scores[j]>scores[best]+1e-9){best=j;continue}
    if(scores[best]>scores[j]+1e-9)continue;
    if(other&&other[j]>other[best]+1e-9){best=j;continue}
    if(other&&other[best]>other[j]+1e-9)continue;
    if(ids[j]<ids[best])best=j;
  }
  return best;
}
export function shortlist(scores,limit,ids,refine=false){
  const {observed,flat,posterior}=scores;
  if(ids.length!==observed.length||!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid shortlist');
  const used=new Set();
  while(used.size<Math.min(limit,ids.length)){
    const first=used.size===0;
    const next=first?observed:used.size===1?flat:posterior;
    used.add(top(next,used,ids,refine&&first?flat:undefined));
  }
  return [...used];
}
