// Joint target constraints for collections of interchangeable tokens.
// Keep track of individuals only to explain displacements. The required
// sets remain anonymous, including during counterfactual comparisons.
import {actionTable,origins} from './inverse-images.mjs';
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
