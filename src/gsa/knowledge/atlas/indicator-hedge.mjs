// Search over commitments before seeing which one will be useful.
// A case is paid for twice only when its continuation really differs.
function debit(cost,stats,k,n=1){
  if(cost.budget[k]<n){stats.lack=k+'-limit';return false}
  cost.budget[k]-=n;
  stats[k]=(stats[k]??0)+n;
  return true;
}

function start(cost,stats){
  if(!cost.open()){stats.lack='opportunity-limit';return false}
  return debit(cost,stats,'walks');
}

// Reverse completion costs. A state records the missing contributors
// *after* reaching a site. A predecessor of v either already visited v
// or made its first visit on that edge. The receiver cannot be crossed.
function inverse({bySite,rivals},pred,k,cost,stats){
  if(!start(cost,stats))return;
  const {receiver,parts}=rivals[k];
  const bit=new Map(parts.map((j,i)=>[j,1<<i]));
  const width=1<<parts.length,encode=(at,bits)=>width*at+bits;
  const queue=[{at:receiver,bits:0,route:[]}];
  const paths=new Map([[encode(receiver,0),[]]]);
  for(const {at,bits,route}of queue){
    if(!debit(cost,stats,'search'))return;
    for(const u of pred[at]){
      if(!debit(cost,stats,'edges'))return;
      if(u===receiver||bySite.get(u)===1-k)continue;
      const renewed=bit.get(at);
      for(const before of renewed?[bits,bits|renewed]:[bits]){
        if(renewed&&before!==bits&&!debit(cost,stats,'edges'))return;
        if((bit.get(u)??0)&before)continue;
        const id=encode(u,before);
        if(paths.has(id))continue;
        const r=[at,...route];
        paths.set(id,r);
        queue.push({at:u,bits:before,route:r});
      }
    }
  }
  return at=>paths.get(encode(at,(width-1)&~(bit.get(at)??0)));
}

function order(a,b){
  for(let i=0;i<a.rank.length;i++)if(a.rank[i]!==b.rank[i])return a.rank[i]-b.rank[i];
  return 0;
}

export function hedge(state,remaining,permitUndo,cost,options={}){
  const {field,bySite}=state,{edges,start:root,goals}=field;
  const stats={};
  const pred=edges.map(()=>[]);
  for(const [i,neighbors]of edges.entries()){
    if(!debit(cost,stats,'edges',neighbors.length))return {stats};
    for(const e of neighbors)if(!e.barrier)pred[e.to].push(i);
  }
  const tables=state.rivals.map((_,k)=>stats.lack?undefined:inverse(state,pred,k,cost,stats));
  if(tables.some(t=>!t))return {stats};
  const origins=tables.map(f=>f(root));
  const frontier=[{at:root,route:[]}],seen=new Set([root]),optionsAt=[];
  if(!start(cost,stats))return {stats};
  for(const {at,route}of frontier){
    if(route.length+1>=remaining)continue;
    if(!debit(cost,stats,'search'))return {stats};
    for(const {to,barrier}of edges[at]){
      if(!debit(cost,stats,'edges'))return {stats};
      if(barrier||goals.includes(to)||seen.has(to))continue;
      const path=route.concat(to),k=bySite.get(to);
      if(k==null){
        seen.add(to);frontier.push({at:to,route:path});continue;
      }
      // The same first contact from distinct origins need not have
      // the same reversibility, even when the outward lengths agree.
      const suffix=tables[k](to);
      if(!suffix)continue;
      const undo=permitUndo&&tables[1-k](at),reset=origins[1-k];
      const back=undo&&(!reset||undo.length<=reset.length)
        ?{host:'undo',route:undo}:reset?{host:'reset',route:reset}:null;
      const yes=path.length+suffix.length;
      const no=back?path.length+1+back.route.length:Infinity;
      if(yes>remaining)continue;
      const rank=options.nearest?[path.length,yes]:
        options.noProtection?[yes,path.length]:
        [Number(no>remaining),Math.max(yes,Math.min(no,remaining+1)),yes+Math.min(no,remaining+1),yes,path.length];
      optionsAt.push({path,k,suffix,back,yes,no,rank});
    }
  }
  const rival=optionsAt.sort(order);
  if(!rival.length)return {stats,lack:origins.some(Boolean)?'insufficient-time':'incompatible-assignments'};
  const best=rival[0];
  // Each candidate first contact/return pair was a graph search
  // result. Charge the comparisons and the two distinct decision arms.
  if(!cost.test(rival.length)||!cost.assess(2,2))return {stats,lack:'evaluation-limit'};
  const alternatives=rival.map(({path,k,yes,no,back})=>({
    k,path,complete:yes,recover:back?no:null,via:back?.host,both:no<=remaining
  }));
  return {stats,alternatives,origins,best};
}
