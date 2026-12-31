// Reopen the unit of change. Conditional effects act on the selected
// occurrence, on members with the same property, or on the population.
// Colour indices are names, not ordered magnitudes. Two orientations span
// the nontrivial cycles on a three-element alphabet.
export function interpretations(reading,options={}){
  const {alphabet}=reading;
  const scopes=options.local?['one']:['one','class','every'];
  const signs=alphabet.length===3?[1,-1]:[1];
  const out=[];
  for(const scope of scopes)for(const sign of signs){
    const relation=alphabet.map((x,i)=>[x,alphabet[(i+sign+alphabet.length)%alphabet.length]]);
    for(const target of ['same','other'])
      out.push({scope,relation,target});
  }
  return out;
}
export function applyAttribute(law,v,j){
  if(j<0)return v;
  const map=new Map(law.relation);
  return v.map((x,i)=>i===j||law.scope==='every'||law.scope==='class'&&x===v[j]?map.get(x):x);
}
export function mismatch(values,reference,target){
  return values.reduce((n,x,i)=>n+Number((x===reference[i])!==(target==='same')),0);
}

function lower(e,a){
  for(let i=0;i<a.length;i++)if(a[i]!==e[i])return e[i]<a[i];
  return false;
}

// Exact distances in a single hypothetical law. Reused for all first
// actions. This is an optimistic certificate of loss: individually viable
// futures may still require different, indistinguishable next choices.
function reachable(law,reading,left,remaining){
  const {contents:v,targets}=reading;
  const first={state:v,depth:0,pre:[],cost:Infinity},goals=[];
  const queue=[first],memo=new Map([[v.join(),first]]);
  for(const x of queue){
    if(!mismatch(x.state,targets,law.target)){
      x.cost=0;
      goals.push(x);
      if(x!==first)continue;
    }
    if(x.depth>=remaining)continue;
    if(!left.expansions||left.transitions<v.length)return;
    left.expansions--;
    for(let j=0;j<v.length;j++){
      left.transitions--;
      const z=applyAttribute(law,x.state,j),key=z.join();
      if(!memo.has(key)){
        const entry={state:z,depth:x.depth+1,pre:[],cost:Infinity};
        memo.set(key,entry);
        queue.push(entry);
      }
      memo.get(key).pre.push(x);
    }
  }
  for(const x of goals){
    for(const y of x.pre){
      if(y.cost<=x.cost+1)continue;
      y.cost=x.cost+1;
      goals.push(y);
    }
  }
  return z=>memo.get(z.join()).cost;
}

export function projectAttribute(reading,live,q,left,remaining,options={}){
  const {contents,targets}=reading;
  if(!left.walks)return {lack:'no-search-budget'};
  left.walks--;
  const candidates=contents.map((_,i)=>({i,branches:[],safe:0,wins:0,spent:0,remainingError:0}));
  const possible=[];
  for(const [index,law]of live.entries()){
    const cost=options.immediate?undefined:reachable(law,reading,left,remaining);
    if(!options.immediate&&!cost)return {lack:'search-limit'};
    let viable=false;
    for(const row of candidates){
      if(!left.transitions)return {lack:'transition-limit'};
      left.transitions--;
      const next=applyAttribute(law,contents,row.i);
      const delta=mismatch(next,targets,law.target);
      const n=cost?cost(next):Number(delta>0);
      const feasible=n<remaining;
      if(feasible)viable=true;
      row.branches.push({index,next,credit:!delta,cost:Number.isFinite(n)?n:null,feasible});
      row.remainingError+=delta;
      row.wins+=Number(!delta);
      if(feasible){row.safe++;row.spent+=n}
    }
    if(viable)possible.push(index);
  }
  // All viable scenarios are retained. Check whether the remaining
  // horizon pays for a continuation even after this measurement.
  const viable=possible.length;
  if(!viable)return {lack:'no-supported-continuation',candidates,possible};
  const worst=candidates.map(t=>Math.max(...possible.map(k=>t.branches[k].cost??remaining)));
  const paid=q.ask('opportunity.permitted',{'opportunity.costs':candidates.map(()=>1),
    'opportunity.available':remaining,'opportunity.reserve':0,'opportunity.fallback':worst},
    'protect-the-last-opportunity');
  const universal=paid.value??[];
  let best;
  for(const row of candidates){
    const outcomes=new Set(row.branches.map(t=>t.credit?'credit':t.next.join()));
    row.readings=outcomes.size;
    row.loss=viable-row.safe;
    row.robust=universal.includes(row.i);
    if(row.robust&&row.loss)throw Error('Inconsistent horizon');
    // Group identical predictions. A separate informative operation is
    // unnecessary when a winning command works under every living rule.
    row.rank=options.bySplits?[-row.readings,row.i]:
      options.ignoreBudget?[-row.wins,row.remainingError,row.i]:
      options.instantInformation?[-row.readings,-row.wins,row.remainingError,row.i]:
      [Number(!row.robust),row.loss,-row.wins,row.spent,-row.readings,row.remainingError,row.i];
    if(!best||lower(row.rank,best.rank))best=row;
  }
  const summary={possible,candidates};
  if(paid.status!=='found'&&!options.ignoreBudget)return {...summary,lack:'unknown-continuation-cost'};
  if(!best.robust&&!options.ignoreBudget&&!options.instantInformation&&remaining===1)
    return {...summary,lack:'irreversible-disagreement'};
  return {...summary,index:best.i,contrast:best.readings>1,coincident:best.wins===possible.length};
}
