// The joint event is a property of a complete assignment, not of each output
// independently. Preserve shared causes through branches and reconvergence.
import {actualSettings} from './variations/decomposition.mjs';
import {realizationsOf} from './variations/abstraction.mjs';

export function sharedForecast(model,proposal,limit=128){
  const {g,cable,models}=model;
  if(cable.ambiguous||limit<1)return;
  const n=g.inputs.length;
  let hypotheses=[{values:proposal.projected.slice(0,n),weight:1}];
  for(const [j,rule]of models.entries()){
    const next=[],sources=cable.parents[j];
    for(const {values,weight}of hypotheses){
      if(sources.some(i=>values[i]==null))return;
      const {p}=rule.forecast(sources.map(i=>values[i]));
      if(!(p>=0&&p<=1))return;
      if(p<1)next.push({values:values.concat(0),weight:weight*(1-p)});
      if(p>0)next.push({values:values.concat(1),weight:weight*p});
      if(next.length>limit)return; // no renormalization of a partial population
    }
    hypotheses=next;
  }
  const ports=cable.parents.slice(models.length);
  const output=ports.map(()=>0),possibilities=new Set();
  let joint=0;
  for(const {values,weight}of hypotheses){
    const tuple=ports.map(([i])=>values[i]);
    if(tuple.some(k=>k==null))return;
    tuple.forEach((bit,j)=>{output[j]+=weight*bit});
    possibilities.add(tuple.join(''));
    if(tuple.every(Boolean))joint+=weight;
  }
  return {joint:Math.min(1,joint),marginals:output,possibilities:[...possibilities]};
}

export const compatibleRead=t=>t.outputs.map((v,i)=>t.supported[i]&&t.invariant[i]?v:null);

// The table distinguishes an inaccessible setting from an unmeasured one.
// Only an exhaustive table of admissible controls may establish impossibility.
export function testIndependence(requests,read,exhaustive=false){
  const outcomes=actualSettings(requests,read),pairs=[];
  const width=outcomes[0]?.length??0;
  for(let a=0;a<width;a++)for(let b=a+1;b<width;b++){
    const states=['00','01','10','11'].map(pair=>{
      const fits=q=>(q[a]==null||q[a]===+pair[0])&&(q[b]==null||q[b]===+pair[1]);
      const proved=outcomes.findIndex(q=>q[a]!=null&&q[b]!=null&&fits(q));
      const status=proved>=0?'reachable':exhaustive&&!outcomes.some(fits)?'excluded':'unknown';
      return {pair,status,...proved>=0&&{witness:requests[proved]}};
    });
    pairs.push({a,b,states});
  }
  return pairs;
}

// Keep the consumer visible. Omitting, postponing and reversing a preparation
// may preserve its terminal effect while changing its first useful instant.
export function silentConsumers(before,after,previous,current){
  return before.flatMap((value,k)=>value!=null&&after[k]===value&&previous?.[k]!=null&&
    current?.[k]!=null&&previous[k]!==current[k]?[k]:[]);
}

export function preparationRoles(start,plan,advance,read,terminal=()=>false){
  function play(operations){
    let s=start;
    const rows=[read(start,0)];
    for(const [j,op]of operations.entries()){
      if(terminal(s,j))break;
      s=advance(s,op,j);
      if(s==null)break;
      rows.push(read(s,j+1));
    }
    return rows;
  }
  const ref=play(plan),results=[];
  for(let i=0;i<ref.length-2;i++){
    const before=ref[i],after=ref[i+1];
    const omitted=play(plan.filter((_,j)=>j!==i));
    for(let j=i+1;j<ref.length-1;j++){
      const moved=plan.slice();
      moved.splice(i,1);moved.splice(j,0,plan[i]);
      const later=play(moved);
      for(const k of silentConsumers(before,after,ref[j],ref[j+1])){
        const effect=ref[j+1][k],without=omitted[j]?.[k]??null,delayed=later[j+1]?.[k]??null;
        results.push({i,j,consumer:k,effect,without,delayed,
          removal:without==null?'unknown':effect===without?'retained':'lost',
          order:delayed==null?'unknown':effect===delayed?'flexible':'sensitive'});
      }
    }
  }
  return results;
}

// Other assignments of a satisfied predicate can support additional consumers.
export function implementations(states,origin,read){
  const desired=read(origin);
  return desired.flatMap((b,k)=>{
    if(b!==1)return [];
    const rows=realizationsOf(states,origin,t=>read(t)[k]);
    const compatible=rows.filter(t=>read(t).every(x=>x===1));
    return [{k,rows,compatible}];
  });
}

// Search up to the actual deadline. A requirement may lapse along a path
// only if explicitly declared terminal. Respect permanent invariants even
// when a detour offers the same terminal assignment at a lower cost.
export function restoreBy(start,targets,neighbors,read,deadline,permanent=[],limit=8192){
  const goals=new Set(targets),seen=new Set([start]),queue=[{s:start,d:0}];
  const initial=read(start);
  if(permanent.some(k=>initial[k]!==1))return;
  for(let j=0;j<queue.length&&j<limit;j++){
    const item=queue[j],{s,d}=item;
    if(goals.has(s)&&read(s).every(v=>v===1)){
      const path=[],temporary=new Set();
      for(let p=item;p.parent;p=p.parent){
        path.unshift(p.s);
        read(p.s).forEach((v,k)=>{if(initial[k]===1&&v===0)temporary.add(k)});
      }
      return {path,temporary:[...temporary]};
    }
    if(d>=deadline)continue;
    for(const next of neighbors(s)){
      if(seen.has(next))continue;
      const v=read(next);
      if(!v||permanent.some(k=>v[k]!==1))continue;
      seen.add(next);
      queue.push({s:next,d:d+1,parent:item});
      if(queue.length>limit)return;
    }
  }
}

export const consumerCounts=()=>Object.fromEntries('plans compared redirected states changed contrary unresolved excluded partial alternatives restored temporary prerequisites lost reordered chosen confirmed expected matched'.split(' ').map(k=>[k,0]));

export function reviseJoint(model,all,counts){
  counts.plans++;
  // Keep the whole prior ranking when the propagation budget would require
  // truncating alternatives in any one of the compared settings.
  if(model.cable.ambiguous||all.length>1024||model.models.length>32||
    model.cable.parents.length-model.models.length>16){
    counts.unresolved++;return;
  }
  const forecasts=[];
  for(const t of all){
    const h=sharedForecast(model,t);
    if(!h){counts.unresolved++;return}
    forecasts.push(h);
  }
  for(const [i,h]of forecasts.entries()){
    const t=all[i];
    counts.states++;
    if(Math.abs(h.joint-t.joint)<1e-10)continue;
    counts.changed++;
    if(!h.joint&&t.joint)counts.contrary++;
    // A forecast remains a hypothesis. Keep explicit claims intact.
    t.independent=t.joint;
    t.joint=h.joint;
  }
}

export function verifyConsumers(all,here,n,left,path,counts,seen){
  if(all.length>1024||all[0].outputs.length>16)return;
  const states=all.map(t=>t.state),obs=all.map(compatibleRead),read=i=>obs[i];
  const pairs=testIndependence(states,read,true);
  for(const {states:rows}of pairs)for(const {status}of rows){
    if(status==='excluded')counts.excluded++;
    if(status==='unknown')counts.partial++;
  }
  const roles=preparationRoles(here,path.map(t=>t.factor),(s,j)=>s^(1<<j),read,s=>read(s).every(t=>t===1));
  counts.prerequisites+=roles.length;
  counts.lost+=roles.filter(t=>t.removal==='lost').length;
  counts.reordered+=roles.filter(t=>t.order==='sensitive').length;
  const current=implementations(states,here,read);
  const goals=[...new Set(current.flatMap(t=>t.compatible))].filter(s=>!seen.has(s));
  counts.alternatives+=goals.length;
  const restoration=goals.length&&restoreBy(here,goals,s=>Array.from({length:n},(_,j)=>s^(1<<j)),read,left);
  if(restoration){
    counts.restored++;
    if(restoration.temporary.length)counts.temporary++;
  }
  return {pairs:pairs.map(({a,b,states})=>({a,b,settings:states.map(q=>q.status)})),roles,
    alternatives:goals.length,...restoration&&{restoration}};
}
