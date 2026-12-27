// Preserve competing patterns of satisfied constraints. The ranking
// limits the search effort. A retained pattern is never proof of success.
// All edge costs count primitive actions, including changes of focus.
export function layerSearch(start,actions,done,identify,milestone,rank,remaining,limit,width,distribute){
 let expanded=0;
 const open=new Map([[identify(start),0]]);
 let wave=[{s:start,path:[],cost:0}];
 while(wave.length){
  const out=[];
  for(const {s,path,cost}of wave){
   if(cost>=remaining)continue;
   if(expanded>=limit)return {expanded};
   expanded++;
   for(let op of actions(s,remaining-cost)){
    const e=op.project(s);
    if(!e)continue;
    const u=e.state,c=cost+(e.cost??1);if(c>remaining)continue;
    const k=identify(u);
    if(c>=(open.get(k)??Infinity))continue;
    open.set(k,c);
    const p=path.concat({command:op.command,edge:e});
    if(done(u))return {expanded,path:p};
    out.push({s:u,path:p,cost:c,rank:c+rank(u),k});
   }
  }
  if(distribute){
    wave=distribute(out.filter(u=>open.get(u.k)===u.cost),width,milestone);
    continue;
  }
  const kinds=new Set(),next=[],extra=[];
  out.sort((a,b)=>a.rank-b.rank);
  for(let u of out){
    if(open.get(u.k)!==u.cost)continue;
    const kind=milestone(u.s);
    if(kinds.has(kind))extra.push(u);
    else{kinds.add(kind);next.push(u);if(next.length>=width)break}
  }
  wave=next.concat(extra.slice(0,Math.max(0,width-next.length)));
 }
 return {expanded};
}

// Minimum cost of a distinct supply per requirement. A very large
// pool uses an optimistic relaxation for ordering only.
export function assignment(rows,n){
 if(rows.length>n)return Infinity;
 if(rows.length===1)return Math.min(...rows[0]);
 if(n>12)return rows.reduce((sum,r)=>sum+Math.min(...r),0);
 let prev=new Map([[0,0]]);
 for(let row of rows){
  const next=new Map();
  for(let [mask,w] of prev)for(let k=0;k<n;k++){
   let bit=1<<k;
   if(mask&bit)continue;
   const v=mask|bit,cost=w+row[k];
   if(cost<(next.get(v)??Infinity))next.set(v,cost);
  }
  prev=next;
 }
 return Math.min(...prev.values());
}

// Stratified retention by region, active role and concrete position.
// A branch in a new region has few chances to develop when all earlier
// routes are much closer in screen coordinates. Compare ranks locally
// before sharing a bounded number of expansions across regions.
export function spreadBranches(detail){
 const age=new Map();
 return (out,width,partition)=>{
   const groups=new Map();
   for(const v of out){
     const k=partition(v.s);
     if(!groups.has(k))groups.set(k,[]);
     groups.get(k).push(v);
   }
   const candidates=[];
   for(const [key,a]of groups){
     a.sort((p,q)=>p.rank-q.rank);
     const elapsed=age.get(key)??0;
     age.set(key,elapsed+1);
     const seen=new Map();
     for(const [i,v]of a.entries()){
       const k=detail(v.s),copies=seen.get(k)??0;
       seen.set(k,copies+1);
       v.priority=i+15*copies+Math.min(elapsed/2,50)+.13*v.rank;
       candidates.push(v);
     }
   }
   return candidates.sort((a,b)=>a.priority-b.priority).slice(0,width);
 };
}
