// A query is a binding of observed labels to a finite list of places.
// A label may persist, disappear, or be present with multiplicity. Do
// not infer consumption solely from the first palette.
export function assignments(stock,n,reusable,limit=15000){
  if(!stock.length||n<1||n>10)return [];
  const out=[],word=[];
  function extend(){
    if(word.length===n){out.push(word.slice());return}
    for(const x of stock){
      if(!reusable&&word.includes(x))continue;
      word.push(x);extend();word.pop();
      if(out.length>limit)break;
    }
  }
  extend();
  return out.length<=limit?out:[];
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
    const query=domain[i],parts=new Map();
    let largest=0,sum=0;
    tried++;
    for(const target of domain){
      const k=bucket(target,query),n=(parts.get(k)??0)+1;
      parts.set(k,n);
      sum+=2*n-1;
      largest=Math.max(largest,n);
      if(best&&largest>best.largest)break;
    }
    // For equal information, distribute experiments over labels
    // without prior evidence instead of retesting the same material.
    const novelty=[...new Set(query)].reduce((v,x)=>v+1/(1+(used.get(x)??0)),0);
    if(!best||largest<best.largest||largest===best.largest&&
        (sum<best.sum||sum===best.sum&&novelty>best.novelty))
      best={query,largest,sum,novelty,groups:parts.size};
  }
  return {...best,tried};
}
