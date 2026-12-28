// Observable finite relations. The arguments belong to a local binding
// (coordinates, memberships, rights, counters, event indices). A missing
// observation is not a zero and a blocked transition is not a missing one.
import {indices,distinct,sorted,modulo,total,intern,sameEncoding} from './collections.mjs';
import {backwardCosts} from './inverse-images.mjs';
import {injections} from './permutation.mjs';

export const ports=['pose','command','signal','goal','order','occupancy','group','evidence','effect',
  'role','mode','access','phase','progress','offer','threat','resource','attribute','support','cost','plan'];
const set=a=>sorted(distinct(a));
const one=x=>[x];
const linear=(weights,values)=>total(weights.map((w,j)=>w*values[j]));
function projection(values,{matrix,bias=[]}){
  if(matrix.some(row=>row.length!==values.length))return;
  return matrix.map((row,i)=>linear(row,values)+(bias[i]??0));
}
// Never allow a positive balance at the end to repay an unavailable
// intermediate resource. Negative intermediate values are legal only
// when no such bound was specified.
function balance(initial,{changes,lower,upper}){
  let v=initial.slice();
  for(const delta of changes){
    if(delta.length!==v.length)return;
    v=v.map((x,i)=>x+delta[i]);
    if(v.some((x,i)=>x<(lower?.[i]??-Infinity)||x>(upper?.[i]??Infinity)))return [];
  }
  return v;
}
function visible(values,{layers}){
  let result=values.slice();
  for(const layer of layers){
    if(layer.length!==values.length)return;
    result=layer.map((x,j)=>x==null?result[j]:x);
  }
  return result;
}
function path(starts,{edges,targets}){
  const rev=new Map();
  for(const [u,v] of edges){
    if(!rev.has(v))rev.set(v,[]);
    rev.get(v).push(u);
  }
  const {costs}=backwardCosts(targets,node=>rev.get(node)??[]);
  return starts.map(v=>costs.get(v)??-1);
}
function reach(starts,{edges,blocked=[],excludeOrigin=false}){
  const seen=new Set(starts.filter(u=>!blocked.includes(u)));
  for(const u of seen)for(const [a,b] of edges)if(a===u&&!blocked.includes(b))seen.add(b);
  return set([...seen].filter(k=>!excludeOrigin||!starts.includes(k)));
}
function phase(values,{step,period,elapsed=1,bounce=false}){
  if([period,step].some(xs=>xs.length!==values.length)||period.some(t=>t<1))return;
  return values.map((v,i)=>{
    const r=period[i];
    if(r===1)return 0;
    const v1=modulo(v+elapsed*step[i],bounce?2*(r-1):r);
    return bounce?Math.min(v1,2*(r-1)-v1):v1;
  });
}
const permits=(state,{needs=[],forbid=[]})=>needs.every(k=>state.includes(k))&&!forbid.some(k=>state.includes(k));
const apply=(state,{remove=[],add=[]})=>set([...state.filter(v=>!remove.includes(v)),...add]);
function order(values,{events}){
  let state=set(values);
  for(const t of events){
    if(!permits(state,t)){
      if(t.required)return [];
      continue;
    }
    state=apply(state,t);
    if(t.stop)break;
  }
  return state;
}
function retention(values,{steps}){
  // A sustained condition and an accumulated event can share a producer.
  let prior=set(values);
  for(const {keep,acquire=[]} of steps){
    prior=set(prior.filter(x=>keep==null||keep.includes(x)).concat(acquire));
  }
  return prior;
}
function count(values,{classes}){
  return classes.map(group=>values.filter(x=>group.includes(x)).length);
}
function partition(values,{tuples}){
  // Canonical representatives by first occurrence. The order is useful
  // even if the names of the classes have changed.
  const names=new Map();
  if(values.some(x=>tuples[x]==null))return;
  return values.map(x=>intern(names,JSON.stringify(tuples[x])));
}
const intersection=(values,{sets})=>set(values.filter(x=>sets.every(row=>row.includes(x))));
const collection=(values,{sets})=>set(values.concat(sets.flat()));
const difference=(values,{remove,add})=>apply(values,{remove,add});
function product(choices,{constraints}){
  // Feasible interventions in all active domains. Enforce the
  // preconditions of shared choices *before* combining projections.
  return set(choices.filter(x=>constraints.every(group=>group.some(row=>row.includes(x)))));
}
function chain(values,{links}){
  let domain=set(values);
  for(const edges of links){
    domain=set(edges.flatMap(([a,b])=>domain.includes(a)?[b]:[]));
  }
  return domain;
}
// Simultaneous admission. One initially occupied destination can be
// released by a different participant. A failed release propagates
// backwards. A rotation of an occupied ring has no stationary sink.
export function occupy(before,{proposed,blocked=[],merge=false}){
  if(proposed.length!==before.length||!merge&&distinct(before).length!==before.length)return;
  const stops=new Set(blocked),after=proposed.map((p,i)=>stops.has(p)?before[i]:p);
  if(merge)return after;
  const occupants=new Map(before.map((p,i)=>[p,i]));
  const counts=new Map();
  for(const dest of after)counts.set(dest,(counts.get(dest)??0)+1);
  const waiting=indices(before.length).filter(i=>counts.get(after[i])>1||after[i]===before[i]);
  const stationary=new Set(waiting);
  const incoming=new Map();
  for(let i=0;i<after.length;i++)if(occupants.has(after[i])&&!stationary.has(i))
    incoming.set(occupants.get(after[i]),i);
  for(const i of waiting){
    after[i]=before[i];
    const sender=incoming.get(i);
    if(sender!=null&&!stationary.has(sender)){stationary.add(sender);waiting.push(sender)}
  }
  return after;
}
function shield(choices,{replies}){
  // A guaranteed continuation may differ by opponent response.
  return set(choices.filter(x=>replies[x]?.length&&replies[x].every(allowed=>allowed.length)));
}
function exchange(values,{swaps}){
  const next=values.slice();
  for(const [i,j] of swaps){
    if(next[i]==null||next[j]==null)return;
    [next[i],next[j]]=[next[j],next[i]];
  }
  return next;
}
function cover(demands,{prices}){
  if(demands.some(i=>!prices[i]))return;
  const cost=demands.map(i=>prices[i].map(v=>v==null?Infinity:v));
  const r=injections(cost);
  return one(r?.cost??-1);
}
function selection(active,{actions,exclusive=true,toggle=false}){
  const unique=set(active);
  if(exclusive&&unique.length>1)return;
  let state=unique;
  for(const x of actions){
    if(toggle&&state.includes(x))state=state.filter(t=>t!==x);
    else state=exclusive?[x]:set([...state,x]);
  }
  return state;
}
function update(values,{edits}){
  const state=values.slice();
  for(const {at,ifValue,put} of edits){
    if(at<0||at>=state.length||!Number.isInteger(at))return;
    if(ifValue==null||state[at]===ifValue)state[at]=put;
  }
  return state;
}
function closure(values,{rules}){
  // Monotone finite Horn closure. Retractions and negative guards need
  // an ordered interpreter with explicit steps.
  if(rules.some(r=>r.forbid?.length||r.remove?.length))return;
  let state=set(values),prior;
  do{
    prior=state;
    for(const rule of rules)if(permits(state,rule))state=apply(state,rule);
  }while(prior.length!==state.length);
  return state;
}
export const formulas=Object.freeze({projection,balance,visible,path,reach,phase,order,retention,count,partition,
  intersection,product,difference,chain,collection,occupancy:occupy,shield,exchange,cover,selection,update,closure});
export function derive(kind,values,parameters){
  if(!Object.hasOwn(formulas,kind))throw Error('Unavailable relation');
  if(!Array.isArray(values)||!values.every(Number.isSafeInteger)||!parameters)return;
  const result=formulas[kind](values,parameters);
  if(result?.every(Number.isSafeInteger))return result;
}
// Inverting means returning all compatible witnesses. Absence of a
// known witness does not license inventing a reversible command.
export function preimage(domain,result,forward){
  const known=[],unresolved=[];
  for(const trial of domain){
    const y=forward(trial);
    if(y==null)unresolved.push(trial);
    else if(sameEncoding(y,result))known.push(trial);
  }
  return {known,unresolved};
}
