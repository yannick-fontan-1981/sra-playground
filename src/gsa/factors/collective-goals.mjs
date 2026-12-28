// Joint target constraints for collections of interchangeable tokens.
// Keep track of individuals only to explain displacements. The required
// sets remain anonymous, including during counterfactual comparisons.
import {actionTable,origins,backwardCosts} from './inverse-images.mjs';
import {indices,distinct,sorted,sameSequence,sameEncoding} from './collections.mjs';

const follows=(q,a)=>q.map(j=>a.p[j]);
const fulfills=(q,members,target)=>members.every((group,i)=>
  sameSequence(sorted(group.map(j=>q[j])),sorted(target[i])));

// Is there a path for this pair if every command must move both or
// neither? Infeasibility in this relaxation is a necessary asymmetry,
// irrespective of how the rest of the board moves.
export function coupled(a,b,goalsA,goalsB,operators,limit=12000){
  const queue=[[a,b]],seen=new Set([a+'/'+b]);
  for(const [x,y]of queue){
    if(goalsA.includes(x)&&goalsB.includes(y))return {possible:true,visited:seen.size};
    for(const {p} of operators){
      const u=p[x],v=p[y];
      if(x===u||y===v||u==null||v==null)continue;
      const key=u+'/'+v;
      if(seen.has(key))continue;
      if(seen.size>=limit)return {possible:null,visited:seen.size};
      seen.add(key);queue.push([u,v]);
    }
  }
  return {possible:false,visited:seen.size};
}

export function demands(current,target,word,operators){
  if(!word?.length||target.length!==current.length)return;
  const n=word[0].p.length;
  if(!n||word.some(op=>op.p.length!==n||new Set(op.p).size!==n))return;
  const table=actionTable(n,word,(i,t)=>({end:t.p[i]}));
  const reverse=target.map(goal=>origins(table,word,goal));
  if(reverse.some(t=>!t))return;
  const requests=indices(word.length+1).map(k=>reverse.map(t=>sorted(t.frontiers[k])));
  if(!sameEncoding(requests[0],current.map(sorted)))return;
  const individuals=current.flat(),members=current.map(()=>[]);
  let at=0;
  for(const [i,list]of current.entries())for(const _ of list)members[i].push(at++);
  const roles=members.flatMap((v,i)=>v.map(()=>i));
  const line=[individuals];
  for(const op of word)line.push(follows(line.at(-1),op));
  if(!line.every((q,i)=>fulfills(q,members,requests[i])))return;
  // Departure from a shared orbit is meaningful only when a common
  // movement is possible. Test all admissible interchangeable targets.
  const separations=[];
  for(let a=0;a<individuals.length;a++)for(let b=0;b<a;b++){
    if(!operators.some(t=>[a,b].every(i=>t.p[individuals[i]]!==individuals[i])))continue;
    const hit=line.slice(1).findIndex((q,i)=>
      (q[a]===line[i][a])!==(q[b]===line[i][b]));
    if(hit<0)continue;
    const check=coupled(individuals[a],individuals[b],target[roles[a]],target[roles[b]],operators);
    if(check.possible===false)separations.push({pair:[a,b],first:hit,visited:check.visited});
  }
  const intervals=[];
  for(const i of indices(individuals.length)){
    for(let a=1;a<word.length-1;a++){
      if(line[a-1][i]===line[a][i])continue;
      let b=a;
      while(b<word.length&&line[b+1][i]===line[a][i])b++;
      if(a===b||b===word.length||sameSequence(line[a],line[b]))continue;
      // A legal exchange of two preparations is assessed on all
      // contract members. A concealed non-member may still differ.
      const plan=word.slice(a,b).reduce(follows,line[a-1]);
      const omitted=word.slice(b+1).reduce(follows,plan);
      intervals.push({i,at:line[a][i],enter:a-1,leave:b,
        restored:line[b+1][i]===line[a-1][i],sufficientWithout:fulfills(omitted,members,target)});
      a=b;
    }
  }
  const exchanges=[];
  for(let i=1;i<word.length;i++){
    const a=word[i-1],b=word[i];
    if(a===b)continue;
    const universal=a.p.every((x,j)=>b.p[x]===a.p[b.p[j]]);
    const swapped=follows(follows(line[i-1],b),a);
    const local=fulfills(swapped,members,requests[i+1]);
    exchanges.push({at:i-1,universal,local,
      sameIndividuals:sameSequence(swapped,line[i+1])});
  }
  return {requests,separations,intervals,exchanges,
    conjectures:distinct(word).filter(t=>t.guessed).length};
}

// Reprice a probe from its resulting state and from each restorable
// state with the SAME knowledge. Unavailable controls are never free.
export function recovery(current,target,operators,answer,alternatives,remaining,solve){
  const choices=[];
  for(const t of alternatives){
    if(!t?.state||sameEncoding(t.state,current)||sameEncoding(t.state,target))continue;
    const route=solve(t.state,operators,target,remaining-1);
    if(!route?.path?.length)continue;
    const path=route.path.map(v=>v.command);
    const proof=demands(t.state,target,path,operators);
    if(!proof)continue;
    const steps=path.length+1;
    choices.push({host:t.host,ref:t.ref,steps,state:t.state,unknown:proof.conjectures,
      commands:path.map(op=>op.command)});
  }
  if(!choices.length)return;
  return {continue:answer?.path?.length??null,choices:choices.sort((a,b)=>a.steps-b.steps)};
}
export function cheaper(proof,b,previous,initial){
  // An incomplete search is not a proof of impossibility. The two
  // prices have to be comparable before changing physical state.
  if(!Number.isFinite(proof?.continue)||b.left<2)return;
  for(const v of proof.choices){
    const undo=v.host==='undo',state=undo?previous:initial;
    if(v.unknown||v.steps>b.left||v.steps>=proof.continue||
      !(undo?b.canUndo:b.canReset)||!state||state.ref!==v.ref)continue;
    return {host:v.host,before:state,question:proof,reconsiderDistribution:v,
      rationale:'retain measured transitions and restore the less costly starting distribution'};
  }
}

// Relax the joint goal onto individual and paired obligations.
// A shared move pays once. Taking the maximum (never summing these
// prices) also works when one physical step can satisfy many goals.
// Each abstraction must include every legal real transition. Dropping
// a phase restriction is allowed; dropping a competing operator is not.
export function obligations(operators,target,order=2,limit=60000){
  if(!operators.length||!target.length)return;
  const n=operators[0].p.length,size=target.flat().length;
  if(!size||n*operators.length>limit||size>n)return;
  if(operators.some(t=>t.p.length!==n||new Set(t.p).size!==n||
    t.p.some(x=>!Number.isInteger(x)||x<0||x>=n)))return;
  const table=actionTable(n,operators,(j,t)=>({end:t.p[j]}));
  const inverse=Array.from(table.values(),t=>t.incoming.map(g=>g[0]));
  const singles=target.map(goals=>backwardCosts(goals,u=>inverse.map(p=>p[u])));
  const pairs=[];
  const groups=target.length;
  for(let a=0;a<groups&&order>=2;a++)for(let b=0;b<=a;b++){
    if(a===b&&target[a].length<2)continue;
    if((1+pairs.length)*n*n>limit)break;
    const goals=target[a].flatMap(u=>target[b].filter(v=>v!==u).map(v=>u*n+v));
    const values=backwardCosts(goals,k=>{
      const u=Math.floor(k/n),v=k%n;
      return inverse.map(p=>p[u]*n+p[v]);
    });
    pairs.push({a,b,values});
  }
  return summarizeCosts(n,target,1,singles,pairs,size);
}

function summarizeCosts(n,target,count,singles,pairs,size){
  const quote=(places,phase=0)=>{
    if(!Number.isInteger(phase)||phase<0||phase>=count||places.length!==target.length||
      places.some((p,i)=>p.length!==target[i].length))return;
    let solo=0,dual=0;
    for(const [i,list]of places.entries())for(const u of list)
      solo=Math.max(solo,singles[i].costs.get(phase*n+u)??Infinity);
    for(const {a,b,values}of pairs)for(const u of places[a])for(const v of places[b]){
      if(u!==v)dual=Math.max(dual,values.costs.get((phase*n+u)*n+v)??Infinity);
    }
    return {solo,dual,bound:Math.max(solo,dual)};
  };
  const tables=singles.concat(pairs.map(t=>t.values));
  return {quote,variables:size,pairs:pairs.length,...count>1&&{contexts:count},
    states:tables.reduce((n,t)=>n+t.costs.size,0),edges:tables.reduce((n,t)=>n+t.edges,0)};
}

// The relaxation ignores visual identities, risk and time restrictions.
// Retain it exactly while its operator images and role-specific goals
// agree. Never carry a route or the transitory holders of the roles.
export function rememberCosts(context,operators,target){
  const key=JSON.stringify([target,distinct(operators.map(a=>a.p.join(','))).sort()]);
  if(context.distances?.key===key)return {...context.distances.costs,reused:true};
  const costs=obligations(operators,target);
  context.distances=costs?{key,costs}:undefined;
  return costs&&{...costs,reused:false};
}

// Keep the command history in the reverse problem as well. The reverse
// of a transition may start from multiple distinct controller states.
// A bound which ignores these states is safe, but misses the price of
// arming a command and of temporarily excluding a member from motion.
export function stagedCosts(operators,target,count,{limit=60000,locked=false}={}){
  const n=operators[0]?.p.length;
  const terms=target.flat();
  if(!n||!terms.length||!Number.isSafeInteger(count)||count<1||count*n>limit||
    count*n*target.length>limit||!operators.length||operators.length*n>limit||
    terms.some(i=>!Number.isSafeInteger(i)||i<0||i>=n)||
    terms.length!==new Set(terms).size)return;
  const reverse=indices(count).map(()=>[]);
  for(const t of operators){
    if(!Number.isInteger(t.when)||!reverse[t.when]||!Number.isInteger(t.next)||!reverse[t.next]||
      t.p.length!==n||new Set(t.p).size!==n||t.p.some(x=>!Number.isInteger(x)||x<0||x>=n))return;
    const inverse=Array(n);
    for(const [i,v]of t.p.entries())inverse[v]=i;
    reverse[t.next].push({back:t.when,inverse});
  }
  const allContexts=goals=>indices(count).flatMap(k=>goals.map(i=>k*n+i));
  const singles=target.map(goals=>backwardCosts(allContexts(goals),k=>
    reverse[Math.floor(k/n)].map(({back,inverse})=>back*n+inverse[k%n])));
  const pairs=[];
  let capacity=limit-count*n*target.length;
  for(const [a,goals]of target.entries())for(let b=0;b<=a;b++){
    if(a===b&&goals.length<2)continue;
    if(count*n*n>capacity)break;
    capacity-=count*n*n;
    const ends=allContexts(goals).flatMap(k=>target[b].filter(v=>v!==k%n).map(v=>k*n+v));
    const values=backwardCosts(ends,k=>{
      const u=Math.floor(k/n)%n,v=k%n;
      return reverse[Math.floor(k/(n*n))].flatMap(({back,inverse:p})=>
        locked&&((p[u]===u)!==(p[v]===v))?[]:[(back*n+p[u])*n+p[v]]);
    });
    pairs.push({a,b,values});
  }
  return summarizeCosts(n,target,count,singles,pairs,terms.length);
}

// Swapping commands can invalidate the second one or change its map.
// Compare the complete suffix on the controller, including its final
// context, before declaring two preparations independent.
export function stagedOrder(initial,target,word,operators,limit=4096){
  const index=new Map();
  for(const op of operators){
    const key=JSON.stringify([op.when,op.source]);
    if(index.has(key))return;
    index.set(key,op);
  }
  function simulate(commands){
    let places=initial,state=0;
    for(const {source}of commands){
      const op=index.get(JSON.stringify([state,source]));
      if(!op)return;
      places=places.map(list=>sorted(follows(list,op)));
      state=op.next;
    }
    return {places,state,success:sameEncoding(places,target.map(sorted))};
  }
  const reference=simulate(word);
  if(!reference?.success)return;
  const comparisons=[];
  for(let i=1;i<word.length;i++){
    if(word[i-1].source===word[i].source)continue;
    if((comparisons.length+1)*word.length>limit)return {comparisons,cut:true};
    const other=word.slice();
    [other[i-1],other[i]]=[other[i],other[i-1]];
    const rival=simulate(other);
    comparisons.push({at:i-1,known:!!rival,preservesGoal:rival?.success??null,
      preservesContext:rival?rival.state===reference.state:null});
  }
  return {comparisons,cut:false};
}
