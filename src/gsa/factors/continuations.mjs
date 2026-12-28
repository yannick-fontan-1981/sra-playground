// Necessary successor and predecessor relations of an unbroken path.
// Positive evidence here is not sufficient for a complete continuation.
// Vertices which may be skipped must not enter these equations.
export function obligations(edges,start,goal,open){
 if(start===goal||!open.has(goal)||open.has(start))return;
 const vertices=[start,...open];
 const domains=new Map();
 for(const i of vertices)if(i!==goal){
   const candidates=new Set(edges[i].map(t=>t.to).filter(j=>i!==j&&open.has(j)));
   domains.set(i,candidates);
 }
 const next=new Map(),prior=new Map();
 const stop=reason=>({impossible:reason,forced:next.size});
 for(let progress=true;progress;){
   progress=false;
   const incoming=new Map();
   for(const to of open)if(!prior.has(to))incoming.set(to,[]);
   let force;
   for(const [i,vs] of domains)if(!next.has(i)){
     for(const to of vs){
       if(prior.has(to)||next.get(to)===i)vs.delete(to);
       else incoming.get(to).push(i);
     }
     if(!vs.size)return stop('no successor');
     if(vs.size===1)force=[i,...vs];
   }
   for(const [to,vs] of incoming){
     if(!vs.length)return stop('no predecessor');
     if(vs.length===1)force=[vs[0],to];
   }
   if(!force)break;
   const [i,to]=force;
   next.set(i,to);prior.set(to,i);progress=true;
   let v=to;
   while(next.has(v)){
     if(v===i)return stop('closed cycle');
     v=next.get(v);
   }
   if(v===goal){
     let k=start,n=0;
     while(next.has(k)){k=next.get(k);n++}
     if(k===goal&&n!==open.size)return stop('premature arrival');
   }
 }
 return {forced:next.size,successor:next.get(start),
   options:next.has(start)?[next.get(start)]:[...domains.get(start)]};
}

// Count shortest continuations on the reversed graph. The physical
// length of a jump is not a lower bound on the number of decisions.
export function precedents(edges,goal){
 if(!edges[goal])return;
 const before=edges.map(()=>new Set()),distance=edges.map(()=>Infinity),ways=edges.map(()=>0);
 for(const [i,list] of edges.entries())for(const {to} of list)before[to].add(i);
 const queue=[goal];
 distance[goal]=0;ways[goal]=1;
 for(const i of queue){
   for(const j of before[i]){
     const cost=distance[i]+1;
     if(cost<distance[j]){
       distance[j]=cost;queue.push(j);
     }
     if(distance[j]===cost)ways[j]=Math.min(Number.MAX_SAFE_INTEGER,ways[j]+ways[i]);
   }
 }
 return {distance,ways};
}

export function descent({edges,start,goal},limit){
 const stats=precedents(edges,goal);
 if(!stats||!Number.isFinite(stats.distance[start])||stats.distance[start]>limit)return;
 const {distance,ways}=stats;
 let i=start;
 const path=[];
 while(i!==goal){
   const step=edges[i].find(e=>distance[e.to]===distance[i]-1);
   if(!step)return;
   path.push(step);
   i=step.to;
 }
 return {path,expanded:distance.filter(Number.isFinite).length,
   backward:{cost:path.length,ways:ways[start],
     alternatives:edges[start].map(e=>[e.to,Number.isFinite(distance[e.to])?1+distance[e.to]:null])}};
}

// Carry an acquired subproduct into the next slice without rewinding.
// Every projected edge is checked in the current graph, and a collision
// invalidates this construction before any command can be issued.
export function slices({edges,start,domains,required,goal},limit,example){
 if(goal!=null||!edges[start]||!domains?.length||!domains.every(n=>Number.isSafeInteger(n)&&n>=2)||
    domains.reduce((a,b)=>a*b,1)!==edges.length||edges.length-1>limit||
    new Set(required??[]).size!==edges.length)return;
 let word=example?.word.slice()??[];
 if(example){
   const {axes}=example;
   if(new Set(axes).size!==axes.length||!axes.every(j=>domains[j])||
      !word.every(j=>axes.includes(j))||word.length+1!==axes.reduce((n,j)=>n*domains[j],1))return;
 }
 for(const [j,n] of domains.entries()){
   if(example?.axes.includes(j))continue;
   const block=word;
   word=block.slice();
   for(let i=1;i<n;i++)word.push(j,...block);
 }
 const path=[],seen=new Set([start]);
 let from=start;
 for(const factor of word){
   const options=edges[from].filter(e=>e.factor===factor);
   if(options.length!==1||seen.has(options[0].to)||!edges[options[0].to])return;
   const [step]=options;
   seen.add(step.to);path.push(step);from=step.to;
 }
 if(required.some(i=>!seen.has(i)))return;
 return {path,expanded:0,construction:{layers:domains.length,verified:path.length,
   ...example&&{reused:{source:example.ref,axes:example.axes,steps:example.word.length,
     copies:edges.length/(example.word.length+1)}}}};
}

// A history can record acquired facts, or it can be the path being
// edited. Returning to an old site need not have the same meaning.
export function revisit(path,to,truncate){
 const old=path.indexOf(to);
 if(old<0)return {path:path.concat(to),first:true};
 if(truncate)return {path:path.slice(0,old+1),first:false,removed:path.length-old-1};
 return {path:path.concat(to),first:false,removed:0};
}
