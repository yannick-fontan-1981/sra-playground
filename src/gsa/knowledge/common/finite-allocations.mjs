// One finite domain per decision, shared lower and upper bounds on
// consumable quantities. A value may be a single claim or contribute
// to several totals, with repetitions. The caller owns the ledger.
// Incomplete enumeration can never justify a unique conclusion.
const count=(m,v)=>m.get(v)??0;
export function enumerateAllocations({fields,least,most,claims,step,room,retain,limit=256,
  measureMultiplicity=false,unitContributions=false}){
  const keys=[...most.keys()],stock=new Map(),state=Array(fields.length),possible=[];
  let incomplete=false;
  // The unit case needs no new table. It retains its old accounting
  // and traversal. In the joint case compile optimistic residual bounds
  // at each depth, charging the work before examining an alternative.
  const reserves=[];
  const surface=terms=>{
    if(!measureMultiplicity)return terms;
    // Resolve the multiplicity only after the full vector has been
    // assembled and charged. Each comparator pays the same inspection.
    if(!room(terms.length*2+1))return;
    const unique=[...new Set(terms)];
    return unitContributions?unique:terms;
  };
  if(claims){
    reserves[fields.length]=new Map();
    for(let i=fields.length-1;i>=0;i--){
      if(!room(2*keys.length+fields[i].permitted.length))return {possible,incomplete:true};
      const remaining=new Map(reserves[i+1]),high=new Map();
      for(const option of fields[i].permitted){
        const entries=claims(fields[i].i,option);
        if(!room(4*entries.length))return {possible,incomplete:true};
        const active=surface(entries);
        if(!active)return {possible,incomplete:true};
        const amounts=new Map();
        for(const k of active){
          if(!most.has(k))return {possible,incomplete:true};
          const n=count(amounts,k)+1;
          amounts.set(k,n);high.set(k,Math.max(n,count(high,k)));
        }
      }
      for(const [k,n]of high)remaining.set(k,n+count(remaining,k));
      reserves[i]=remaining;
    }
  }
  function expand(i){
    if(!step(2+keys.length))return void(incomplete=true);
    let deficit=0;
    for(const k of keys){
      const d=Math.max(0,count(least,k)-count(stock,k));
      if(claims&&d>count(reserves[i],k))return;
      deficit+=d;
    }
    if(!claims&&deficit>fields.length-i)return;
    if(i===fields.length){
      const ok=retain(state);
      if(ok===undefined||ok&&possible.length===limit)return void(incomplete=true);
      if(ok)possible.push(state.slice());
      return;
    }
    const f=fields[i];
    if(!room(3*f.permitted.length))return void(incomplete=true);
    for(const v of f.permitted){
      const terms=claims?claims(f.i,v):[v];
      if(claims&&!room(3*terms.length))return void(incomplete=true);
      const active=claims?surface(terms):terms;
      if(!active)return void(incomplete=true);
      let admissible=true;
      for(const k of active){
        const n=count(stock,k)+1;
        if(n>count(most,k))admissible=false;
        stock.set(k,n);
      }
      if(admissible){state[f.i]=v;expand(i+1)}
      for(const k of active)stock.set(k,count(stock,k)-1);
      if(incomplete)return;
    }
  }
  expand(0);
  return {possible,incomplete};
}
