import {match,publicPattern} from './bindings.mjs';
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>b[i]===v);

export function remainingPalette(before,after,selected,filled,needed){
  const stock=before.slice();
  const valid=Number.isInteger(selected)&&selected>=0&&selected<before.length;
  const value=valid?stock.splice(selected,1)[0]:undefined;
  const compact=valid&&same(stock,after);
  const stable=same(before,after);
  return {stable,compact,value,readBack:after[selected],residual:after.length,
    ready:filled===needed,excess:after.length>0&&filled===needed};
}
export function currentAddress(values,requested,prior){
  const options=values.flatMap((t,i)=>t===requested?[i]:[]);
  if(!options.length)return;
  const index=options.includes(prior)?prior:options[0];
  return {index,reassigned:prior!=null&&index!==prior,observed:values[index]};
}

export function reservation(target,query,exact=true){
  if(target.length!==query.length)throw Error('different arity');
  if(exact)return match(target,query);
  const unused=new Set(target.map((_,k)=>k));
  return query.map((x,i)=>{
    const j=target.findIndex((t,k)=>t===x&&unused.has(k));
    if(j<0)return 0;
    unused.delete(j);
    return j===i?2:1;
  });
}
export function reservationTests(target,guess){
  const unique=new Map();
  for(let i=0;i<guess.length;i++)for(let j=i;j<guess.length;j++){
    const t=guess.slice();
    [t[i],t[j]]=[t[j],t[i]];
    const key=JSON.stringify(t);
    if(unique.has(key))continue;
    const first=reservation(target,t),loose=reservation(target,t,false);
    if(!same(first,loose))unique.set(key,{query:t,first,loose});
  }
  return [...unique.values()];
}

export function probeClasses(domain,query,feedback,price){
  const groups=new Map(),mask=feedback.evidence.map(x=>x!=null);
  const empty=feedback.absent==null?undefined:0;
  let direct=0;
  for(const candidate of domain){
    if(same(candidate,query)){direct++;continue}
    const observation=publicPattern(match(candidate,query),empty,mask);
    const key=JSON.stringify(observation);
    groups.set(key,1+(groups.get(key)??0));
  }
  const sizes=[...groups.values()];
  return {query,price,direct,worst:Math.max(0,...sizes),
    uncertainty:sizes.reduce((v,n)=>v+n*n,0),sizes};
}
export function diagnosticQuery(domain,queries,feedback,remaining,price,restore=()=>0){
  if(domain.length<2||!queries.length)return;
  let best;
  for(const q of queries){
    const pay=price(q),cost=restore(q);
    if(!Number.isFinite(pay)||pay<=0||!Number.isFinite(cost)||cost<0||pay+cost>remaining)continue;
    const row=probeClasses(domain,q,feedback,pay);
    if(row.worst&&pay+cost+q.length+1>remaining)continue;
    const value=[row.worst,row.uncertainty,pay+cost,-row.direct];
    const j=best?value.findIndex((v,k)=>v!==best.value[k]):-1;
    if(!best||j>=0&&value[j]<best.value[j])best={...row,value,restore:cost};
  }
  return best;
}
