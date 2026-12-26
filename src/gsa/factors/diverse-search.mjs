// Preserve competing patterns of satisfied constraints. The ranking
// limits the search effort. A retained pattern is never proof of success.
// All edge costs count primitive actions, including changes of focus.
export function layerSearch(start,actions,done,identify,milestone,rank,remaining,limit,width){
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
