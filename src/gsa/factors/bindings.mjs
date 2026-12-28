// A query is a binding of observed labels to a finite list of places.
// A label may persist, disappear, or be present with multiplicity. Do
// not infer consumption solely from the first palette.
import {partitionBy,contingentPlan} from './opportunity.mjs';
import {allocations} from './material-flow.mjs';
export function assignments(stock,n,reusable,limit=15000){
  const supply=new Set(stock);
  if(!stock.length||!Number.isInteger(n)||n<1||n>10||!reusable&&supply.size<n)return [];
  const report={};
  const out=[...allocations(Array(n).fill(stock),supply,{limit,report,demand:reusable?()=>[]:undefined})];
  return report.cut?[]:out;
}

// Injective correspondence. A witness consumed by an exact match
// cannot justify an extra occurrence at a different address.
export function match(target,guess){
  const marks=guess.map((x,i)=>x===target[i]?2:0);
  const free=target.filter((_,i)=>!marks[i]);
  for(let i=0;i<guess.length;i++){
    if(marks[i])continue;
    const j=free.indexOf(guess[i]);
    if(j>=0){marks[i]=1;free.splice(j,1)}
  }
  return marks;
}

export function consistent(target,{guess,evidence,locks,absent}){
  const labels=match(target,guess);
  const lexicon=new Map(),inverse=new Map();
  for(let i=0;i<labels.length;i++){
    if(locks[i]!=null&&target[i]!==locks[i])return false;
    const mark=labels[i],signal=evidence[i];
    if(signal==null)continue;
    if(absent!=null&&(signal===absent)!==(mark===0))return false;
    if(lexicon.has(signal)&&lexicon.get(signal)!==mark||inverse.has(mark)&&inverse.get(mark)!==signal)return false;
    lexicon.set(signal,mark);inverse.set(mark,signal);
  }
  return true;
}

function bucket(target,guess){
  let code=0;
  for(let v of match(target,guess))code=3*code+v;
  return code;
}
export function separate(domain,history=[]){
  // Bound pairwise evaluation, retaining the same set of hidden
  // alternatives when sampling candidate experiments.
  if(domain.length<=1)return {query:domain[0],largest:domain.length,tried:domain.length};
  let best,tried=0;
  const used=new Map();
  for(const h of history)for(const x of h.guess)used.set(x,(used.get(x)??0)+1);
  const stride=Math.max(1,Math.ceil(domain.length**2/180000));
  for(let i=0;i<domain.length;i+=stride){
    const query=domain[i];
    tried++;
    const partition=partitionBy(domain,target=>bucket(target,query),{ceiling:best?.largest});
    if(!partition)continue;
    const {worst:largest,squares:sum,groups}=partition;
    // For equal information, distribute experiments over labels
    // without prior evidence instead of retesting the same material.
    const novelty=[...new Set(query)].reduce((v,x)=>v+1/(1+(used.get(x)??0)),0);
    if(!best||largest<best.largest||largest===best.largest&&
        (sum<best.sum||sum===best.sum&&novelty>best.novelty))
      best={query,largest,sum,novelty,groups};
  }
  return {...best,tried};
}

// Distinct marks can be told apart even before their names have a
// meaning. Only a known empty mark is distinguished in advance.
// A partially legible channel never acquires additional positions
// solely because they exist in the hypothesized response.
export function publicPattern(marks,absent,mask){
  const ids=new Map();
  return marks.map((v,i)=>{
    if(v==null||mask&&!mask[i])return null;
    if(absent!=null&&v===absent)return 0;
    if(!ids.has(v))ids.set(v,ids.size+1);
    return ids.get(v);
  });
}
const sameQuery=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function bindingPlan(domain,preferred,feedback,left,{limit=8192,rounds=4}={}){
  if(domain.length<2||domain.length>32||!Number.isSafeInteger(left)||left<=0)return;
  const mask=feedback.evidence.map(t=>t!=null);
  const empty=feedback.absent==null?undefined:0;
  const price=preferred.length+1;
  const horizon=Math.min(rounds,Math.floor(left/price));
  if(horizon<1)return;
  let tested=0,expanded=0,found;
  const order=states=>{
    // Testing a surviving binding is itself a possible termination.
    // Keep the old minimax choice first when both policies succeed.
    const best=states===domain?preferred:separate(states).query;
    return [best,...states.filter(t=>!sameQuery(t,best))];
  };
  function predict(target,guess){
    const credit=sameQuery(target,guess);
    const reading=credit?null:publicPattern(match(target,guess),empty,mask);
    return {reading,credit,next:target};
  }
  for(let n=1;n<=horizon;n++){
    const remaining=n*price;
    found=contingentPlan(domain,order,predict,{remaining,cost:()=>price,
      limit:Math.max(0,limit-Math.max(tested,expanded)),exhaustive:false});
    tested+=found.tested;expanded+=found.expanded;
    if(found.plan||found.status==='limit')break;
  }
  return {status:found.status,tested,expanded,horizon,price,mask,prior:preferred,
    distinguishEmpty:empty!=null,changed:!!found.plan&&!sameQuery(found.plan.action,preferred),plan:found.plan};
}
// Check even a losing branch. Incomplete feedback or an unexpected
// pattern voids the certificate. The inference itself remains revisable.
export function checkBinding(proof,feedback){
  if(!proof?.plan)return;
  const reading=publicPattern(feedback.evidence,proof.distinguishEmpty?feedback.absent:undefined,proof.mask);
  const branch=proof.plan.branches.find(b=>!b.credit&&sameQuery(b.reading,reading));
  return {reading,supported:!!branch,remaining:branch?.support,continuation:branch?.next?.action};
}
