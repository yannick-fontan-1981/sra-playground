// O only. Opaque historical producers run BEFORE arbitration. They never
// supply a score, an authority, or the identity of the selected convention.
// This entire module and its private legacy choices are absent from K.
import {choose} from '../atlas/address-intent.mjs';
import {project} from '../atlas/complementary-roles.mjs';
import {reconcile,sharedChoice} from '../atlas/reading-order.mjs';
import {canonical} from './knowledge.mjs';

const touch=p=>({d:6,p:p.slice()});
const lex=(a,b)=>a<b?-1:a>b?1:0;

// Ask separately for a continuation protecting the joint demand and for
// the simpler reach-only plan. Neither can dictate which one is taken.
function routes(x,s,{remaining,memo,cost},single){
  const memory=memo.paths??=[];
  const candidates=[];
  for(let i=0;i<(single?1:2);i++){
    const held=memory[i];
    const tail=held?.route[0]===x.where&&held.arrival===x.links?
      {...held,route:held.route.slice(1)}:undefined;
    memory[i]=undefined;
    // The last walk is reserved for re-establishing the joint demand
    // if a retained tour is invalidated. A second search is optional.
    if(i&&cost.budget.walks<=1&&!tail)continue;
    const v={...x,tail,...i&&{dependency:undefined}};
    const value=choose(v,s,remaining,cost,i?{visitOnly:true}:{});
    const legs=value.plan;
    if(!legs?.length)continue;
    const steps=legs.map(j=>touch(x.field.points[j].p));
    candidates.push(steps);
    memory[i]={route:legs,arrival:x.links+1,cover:!!value.cover,binding:value.binding,goal:x.field.goals[0]};
  }
  return candidates;
}

// The legacy placement solution binds all objects but emits only one
// move. Make its complete programme explicit in the supplier. "first"
// unrolls the historical first binding order. A second schedule implements
// the old distance tie-break at one fixed assignment. Both are O, never K.
function permutations(x,s,{menu,cost,memo},single,paired){
  const end=menu.filter(d=>d!==6&&d!==7);
  const control=end.length===1?[{d:end[0]}]:[];
  const {e,axis}=x;
  if(x.bindings.length===e.members.length)return control.length?[control]:[];
  if(!memo.bindings)return [];
  if(!memo.model){
    const {lists:[a,b],backward}=memo.bindings;
    memo.model=reconcile(s,e,axis,a,b,backward,cost);
  }
  if(!memo.model)return [];
  const placed=new Map(x.bindings);
  const solutions=memo.model.solutions.filter(t=>x.bindings.every(([i,j])=>t.bindings[i]===j));
  const make=t=>t.bindings.map((j,i)=>[i,j]);
  const valid=t=>project(t.sign===-1?memo.model.backward:e.problem,t,cost);
  let plans;
  if(paired&&memo.model.reading.status==='pending'){
    // Preserve the historical nomination *inside* O. Erase its support
    // count and priority. Both complete assignments must be provided.
    const hold=x.held&&{side:x.held[0]?'target':'source',i:x.held[1],j:x.held[1]};
    const {goal}=sharedChoice({e,solutions,placed},hold,cost);
    if(goal&&valid(goal.t)&&valid(goal.other)){
      const first=[goal.i,goal.j];
      plans=[goal.t,goal.other].map(t=>[first,...make(t).filter(([i])=>i!==goal.i)]);
    }
  }
  if(!plans&&!memo.programs){
    const members=e.members.map(t=>t.p),holes=e.holes.map(t=>t.p);
    const multiple=cost.available>=3*solutions.length+4;
    const list=[];
    for(const t of single?solutions.slice(0,1):solutions){
      if(cost.available<list.length+6)break;
      if(!valid(t))continue;
      const order=make(t);
      if(!cost.assess(0,order.length**2))break;
      const distance=([i,j])=>Math.abs(members[i][0]-holes[j][0])+Math.abs(members[i][1]-holes[j][1]);
      list.push(order);
      if(!single&&multiple)list.push(order.toSorted((a,b)=>distance(a)-distance(b)||a[0]-b[0]));
    }
    memo.programs=list;
  }
  plans??=memo.programs;
  const schedules=[];
  for(const plan of plans){
    if(!cost.assess(0,plan.length))break;
    if(!x.bindings.every(([i,j])=>plan.some(([k,l])=>k===i&&l===j)))continue;
    const issued=new Set(x.bindings.map(([i])=>i));
    const t=plan.filter(([i])=>!issued.has(i)),[a]=t[0];
    if(x.held&&(x.held[0]||x.held[1]!==a))continue;
    const p=t.flatMap(([i,j])=>[touch(x.e.members[i].p),touch(x.e.holes[j].p)]);
    schedules.push((x.held?p.slice(1):p).concat(control));
  }
  return schedules;
}

// Unroll one full residual per supplied field correction. Each plan
// assumes local effects. The comparator still tests predictions publicly.
export function captureOutputs(memo,key,alternatives){
  if(key==='bindings'){memo.bindings=alternatives;return}
  memo.edits=alternatives.map(t=>({
    target:t.target.slice(),order:t.discrepancies.toSorted((a,b)=>t.strength[b]-t.strength[a])
  }));
}
function repairs(x,s,{cost,memo},single){
  if(!memo.edits)return [];
  const plans=[];
  for(const t of single?memo.edits.slice(0,1):memo.edits){
    if(!cost.assess(0,t.order.length))break;
    const p=t.order.filter(i=>x.field.values[i]!==t.target[i]).map(i=>touch(x.field.sites[i]));
    if(p.length)plans.push(p);
  }
  return plans;
}
const sources={contact:routes,exchange:permutations,match:repairs};
export function supply(state,context,single,paired){
  const issued=[];
  for(const [key,value]of state.available){
    const provider=sources[key];
    if(provider)issued.push(...provider(value,state.scene,context,single,paired));
  }
  const packets=new Map(issued.map(steps=>[canonical(steps),steps]));
  return [...packets].sort(([a],[b])=>lex(a,b)).map(t=>t[1]);
}