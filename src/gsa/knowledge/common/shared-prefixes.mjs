// State of a set of obligations read from left to right in each
// local frame. No association with physical keys belongs here.
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const frontier=(words,pos)=>[...new Set(words.flatMap((w,i)=>
  pos[i]<w.length?[w[pos[i]]]:[]))];

// When progress in one obligation interrupts another, a completed
// obligation may be protected, and a prefix may still survive.
export function advance(words,pos,sign,law,secure=true){
  const any=words.some((w,i)=>pos[i]<w.length&&w[pos[i]]===sign);
  return words.map((w,i)=>{
    const j=pos[i];
    if(!any||secure&&j===w.length)return j;
    if(w[j]===sign)return j+1;
    if(law==='independent')return j;
    if(law==='interrupt')return 0;
    if(law!=='overlap')throw Error('Unknown inhibition');
    const recent=w.slice(0,j).concat([sign]);
    for(let n=Math.min(w.length,j+1);n>0;n--)
      if(same(w.slice(0,n),recent.slice(-n)))return n;
    return 0;
  });
}

function candidates(words,pos,law,options,g){
  const offered=frontier(words,pos);
  if(options.separateWords)return offered.slice(0,1);
  if(options.immediateWord){
    if(!g.spend('comparisons',words.length*offered.length))return;
    const score=a=>words.reduce((n,w,i)=>n+Number(w[pos[i]]===a),0);
    return [offered.reduce((a,b)=>score(b)>score(a)?b:a)];
  }
  if(options.reverseWords)offered.reverse();
  return offered;
}
const price=(words,law)=>words.reduce((s,w)=>s+(law==='overlap'?
  2*(w.length+1)**2:4),0)+2;
export function stepCost(words,law){return price(words,law)}

// Search in the product projected by the current hypothesis. Physical
// search and generation of alternatives are debited separately.
export function joinPrefixes(words,positions,law,remaining,g,cost,options={}){
  const n=words.length,goal=words.map(t=>t.length);
  if(!cost.budget.walks||!g.spend('links',3*n+1))return;
  cost.budget.walks--;
  const open=[{p:positions,at:-1}],seen=new Set([positions.join(',')]);
  let head=0,width=1,arcs=0;
  const stats=()=>({states:seen.size,expanded:head,width,arcs});
  while(head<open.length){
    if(!cost.budget.search||!g.spend('inspected',3*n))return {stop:'bounded-search',...stats()};
    cost.budget.search--;
    const id=head++,item=open[id];
    const moves=candidates(words,item.p,law,options,g);
    if(!moves)return {stop:'comparison-budget',...stats()};
    for(const action of moves){
      if(!g.spend('constraints',price(words,law)+3*n))return {stop:'transition-budget',...stats()};
      const p=advance(words,item.p,action,law,!options.noProtection),key=p.join(',');
      arcs++;
      if(seen.has(key))continue;
      seen.add(key);
      open.push({p,at:id,action});
      width=Math.max(width,open.length-head);
      if(same(p,goal)){
        const plan=[];
        let next=open.at(-1);
        while(next.at>=0){
          plan.push(next.action);
          next=open[next.at];
        }
        if(!g.spend('formed',plan.length,1))return {stop:'proposal-budget',...stats()};
        if(plan.length>remaining)return {stop:'outside-horizon',...stats()};
        return {plan:plan.reverse(),...stats()};
      }
    }
  }
  return {stop:'exhausted-product',...stats()};
}

// Simple propagation of exclusivity. A partial set never authorizes
// a positive reply by elimination unless all rivals are excluded.
export function reduceMenu(domains,g){
  const possible=domains.map(t=>t.slice());
  for(let k=0;k<=possible.length;k++){
    if(!g.spend('constraints',possible.reduce((s,v)=>s+v.length+2,0)))return;
    const fixed=possible.filter(v=>v.length===1).map(v=>v[0]);
    const used=new Set(fixed);
    if(used.size!==fixed.length||possible.some(v=>!v.length))return;
    let changed=false;
    for(const [i,v]of possible.entries()){
      if(v.length<=1)continue;
      possible[i]=v.filter(a=>!used.has(a));
      changed||=possible[i].length<v.length;
    }
    if(!changed)return possible;
  }
}

// Demand a certificate for every current dynamics, not just a good
// ordering under the first one. A failure enlists that dynamics as
// a possible producer of an alternative. Every search is charged.
export function agreement(words,pos,models,remaining,g,cost,options={}){
  const tried=new Set(),queue=[...models],trials=[];
  while(queue.length){
    const law=queue.shift();
    if(tried.has(law))continue;
    tried.add(law);
    const result=joinPrefixes(words,pos,law,remaining,g,cost,options);
    if(!result?.plan){
      trials.push({law,result:result??null});
      // An exhaustive failure for a possible world prevents any
      // claim of universal completion under this search protocol.
      if(!options.oneLaw&&result?.stop==='exhausted-product')
        return {trials,stop:'no-common-continuation'};
      return {trials,stop:result?.stop??'search-limit'};
    }
    const plan=result.plan,tests=[];
    for(const rival of models){
      if(options.oneLaw&&rival!==law)continue;
      if(!g.spend('formed',1,1))return {trials,stop:'hypothesis-limit'};
      let p=pos;
      for(const k of plan){
        if(!g.spend('constraints',price(words,rival)))return {trials,stop:'verification-limit'};
        p=advance(words,p,k,rival,!options.noProtection);
      }
      const complete=words.every((w,i)=>p[i]===w.length);
      tests.push({rival,last:p,complete});
    }
    trials.push({law,result,tests});
    if(tests.every(t=>t.complete))return {law,plan,trials};
    const block=tests.find(t=>!t.complete&&!tried.has(t.rival));
    if(block)queue.unshift(block.rival);
  }
  return {trials,stop:'no-witness-among-individual-plans'};
}
