// Finite stocks have three different constraints: local capacity,
// an operation's remaining uses and the global expense. A saturation
// can destroy information, so opposite operations need not commute.
import {encoded,indices,modulo} from './collections.mjs';
import {costGoal,alternatives} from './search.mjs';
import {partitionBy} from './opportunity.mjs';

const integer=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
export function changeAmount(value,delta,capacity,law){
  const x=value+delta;
  if(law==='cycle')return modulo(x,capacity+1);
  if(law==='clip')return Math.min(capacity,Math.max(0,x));
  if(law==='strict')return x<0||x>capacity?undefined:x;
  throw Error('Unknown successor');
}

// Each view declares the correspondence between its cells and the
// variables of the common world. Multiple inclusive or exclusive
// constraints on the same cell have to hold at once.
export function sharedDomains(universes,views){
  const allowed=universes.map(()=>null);
  for(const {locate,conditions} of views){
    for(const {site,accept,except=[]} of conditions){
      const i=locate(site);
      if(!integer(i,allowed.length-1))return;
      const prior=allowed[i]??universes[i];
      if(!Array.isArray(prior))return;
      const next=prior.filter(value=>(accept==null||accept.includes(value))&&!except.includes(value));
      if(!next.length)return;
      allowed[i]=[...new Set(next)];
    }
  }
  return allowed;
}

const price=op=>op.price??1;
const rule=(op,i)=>Array.isArray(op.law)?op.law[i]:op.law??'clip';
function transition(op,i,v,cap){
  return changeAmount(v,op.amount[i],cap,rule(op,i));
}
const valid=(op,caps)=>op.amount?.length===caps.length&&
  op.amount.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<Number.MAX_SAFE_INTEGER-256)&&
  (op.uses==null||op.uses===Infinity||integer(op.uses))&&integer(price(op))&&price(op)>0&&
  caps.every((_,i)=>['clip','cycle','strict'].includes(rule(op,i)));

// A reverse distance in one dimension relaxes the other dimensions
// and the number of available uses. Taking the maximum is admissible,
// whereas summing these bounds would double-charge common effects.
export function accessPrices(capacity,allowed,operations){
  const columns=[];
  for(const [i,cap]of capacity.entries()){
    if(!integer(cap,256))return;
    const costs=indices(cap+1).map(k=>allowed[i]==null||allowed[i].includes(k)?0:Infinity);
    const incoming=costs.map(()=>[]);
    for(const op of operations){
      if(op.uses===0||!op.amount[i])continue;
      for(let source=0;source<=cap;source++){
        const next=transition(op,i,source,cap);
        if(next!=null&&source!==next)incoming[next].push([source,price(op)]);
      }
    }
    const queue=indices(cap+1).filter(x=>costs[x]===0),queued=new Set(queue);
    for(const x of queue){
      queued.delete(x);
      for(const [y,step] of incoming[x]){
        const value=step+costs[x];
        if(value>=costs[y])continue;
        costs[y]=value;
        if(!queued.has(y)){queue.push(y);queued.add(y)}
      }
    }
    columns.push(costs);
  }
  return columns;
}

function stepOf(state,capacity,op,index,permitQuiet=false){
  if(!(state.uses[index]>0))return;
  const values=state.values.map((v,i)=>transition(op,i,v,capacity[i]));
  if(values.some(x=>x==null)||!permitQuiet&&values.every((v,i)=>v===state.values[i]))return;
  const uses=state.uses.slice();
  uses[index]--;
  return {values,uses};
}
export function capacityPlan(before,capacity,operations,{allowed=capacity.map(k=>[k]),
  remaining=Infinity,limit=4096,avoid}={}){
  if(!before.length||before.length!==capacity.length||allowed.length!==capacity.length||
     !integer(limit)||!(remaining===Infinity||integer(remaining))||
     capacity.some((x,i)=>!integer(x,256)||!integer(before[i],x))||
     allowed.some((a,i)=>a!=null&&(!Array.isArray(a)||a.some(x=>!integer(x,capacity[i]))))||
     operations.some(op=>!valid(op,capacity)))return;
  const initial={values:before,uses:operations.map(op=>op.uses??1)};
  const costs=accessPrices(capacity,allowed,operations);
  const lower=state=>Math.max(...state.values.map((v,i)=>costs[i][v]));
  const bound=lower(initial);
  if(bound>remaining||!Number.isFinite(bound))return;
  if(!bound)return {path:[],cost:0,states:1,bound,exhaustive:true};
  const operators=operations.map((op,index)=>({
    command:index,project(state){
      const next=stepOf(state,capacity,op,index);
      if(next&&Number.isFinite(lower(next)))return {state:next,cost:price(op)};
    }
  }));
  const done=state=>lower(state)===0;
  const result=alternatives(initial,operators,[costGoal(done)],{
    identify:q=>encoded([q.values,q.uses]),remaining,limit,avoid,estimate:lower,complete:done
  });
  const path=result.paths[0]?.path;
  if(!path)return;
  return {path:path.map(t=>t.command),cost:path.reduce((s,t)=>s+t.edge.cost,0),
    states:result.expanded,bound,exhaustive:!result.cut};
}

// Choose a complete ordered route, not a bag of high-frequency commands.
// Two sign readings with the same operations count as a single world.
export function compareRoutes(before,capacity,models,budget={}){
  const candidates=new Map(),worlds=new Map();
  const reached=state=>budget.allowed?budget.allowed.every((a,i)=>a==null||a.includes(state.values[i])):
    state.values.every((v,i)=>v===capacity[i]);
  for(const h of models){
    if(h.operations.some(op=>!valid(op,capacity)))return;
    const key=encoded(h.operations.map(op=>[op.amount,op.law??'clip',op.uses??1,price(op)]));
    if(worlds.has(key))continue;
    worlds.set(key,h);
    const result=capacityPlan(before,capacity,h.operations,budget);
    if(result?.path.length)candidates.set(encoded(result.path),{result,h});
  }
  let best;
  for(const item of candidates.values()){
    const {path}=item.result;
    let supported=0,worst=0;
    const readings=[];
    for(const h of worlds.values()){
      let state={values:before,uses:h.operations.map(op=>op.uses??1)},cost=0;
      for(const [j,i]of path.entries()){
        const op=h.operations[i];
        state=op&&stepOf(state,capacity,op,i,true);
        if(!j)readings.push(encoded(state?.values??null));
        if(!state)break;
        cost+=price(op);
        if(reached(state))break;
      }
      if(!state||cost>(budget.remaining??Infinity))continue;
      if(reached(state)){supported++;worst=Math.max(worst,cost)}
    }
    const separation=partitionBy(readings).separation;
    if(!supported)continue;
    if(!best||supported>best.supported||supported===best.supported&&
       (worst<best.worst||worst===best.worst&&separation>best.separation))
      best={...item,supported,worst,separation,worlds:worlds.size};
  }
  return best;
}

// Consider opposite contributions only after a measured decrease.
// A hypothetical debit cannot be inferred from the drawing alone.
export function signedChannels(hypotheses,samples,capacity){
  if(!samples.some(s=>s.b.some((x,i)=>x<s.a[i])))return [];
  const result=new Map();
  for(const h of hypotheses)for(const g of hypotheses){
    if(h.channel===g.channel||h.law!==g.law||!!h.single!==!!g.single)continue;
    const amounts=h.amounts.map((row,j)=>row.map((x,i)=>x-g.amounts[j][i]));
    if(!amounts.some(row=>row.some(t=>t<0))||!amounts.some(row=>row.some(t=>t>0)))continue;
    if(!samples.every(({i,a,b})=>b.every((x,j)=>changeAmount(a[j],amounts[i][j],capacity[j],h.law)===x)))continue;
    const key=encoded([h.law,amounts]);
    if(!result.has(key))result.set(key,{...h,amounts,debit:g.channel});
  }
  return [...result.values()];
}
