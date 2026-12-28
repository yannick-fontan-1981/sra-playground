// Renaming the performers of a parallel action may preserve its immediate
// balance and change every later access. Compare a one-off substitution
// with a consistent renaming of the continuation. Never reuse a result
// obtained with ungrounded initial settings as an executable offer.
import {permutations} from './programs.mjs';
import {indices,sameEncoding} from './collections.mjs';

export function ordersOf(n,limit=720){
  if(!Number.isSafeInteger(n)||n<1||n>12||limit<1)return {orders:[],cut:true};
  const orders=[];
  for(const q of permutations(indices(n))){
    if(orders.length>=limit)return {orders,cut:true};
    orders.push(q);
  }
  return {orders,cut:false};
}
export function substitutes(schedule,{opening,cost,simulate,equivalent,complete,limit=720}){
  if(!schedule.length)return;
  const n=schedule[0].length;
  if(schedule.some(t=>t.length!==n))return;
  const original=simulate(opening,schedule);
  if(!original||original.length!==schedule.length||!complete(original.at(-1)))return;
  const {orders,cut}=ordersOf(n,limit);
  if(!orders.length)return;
  let path=schedule,price=cost(schedule[0]),choice=0;
  const trials=[];
  for(const [i,seq]of orders.entries()){
    const map=batch=>seq.map(j=>batch[j]);
    const batch=map(schedule[0]);
    const local=[batch,...schedule.slice(1)];
    const continued=[batch,...schedule.slice(1).map(map)];
    const value=cost(batch);
    const summary={seq,price:Number.isFinite(value)?value:null};
    trials.push(summary);
    if(!Number.isFinite(value))continue;
    const head=simulate(opening,[batch])?.[0];
    if(!head)continue;
    summary.equivalent=equivalent(head,original[0]);
    summary.changed=!sameEncoding(head,original[0]);
    if(!summary.equivalent)continue;
    const assess=p=>{
      const t=simulate(opening,p);
      if(!t||t.length!==original.length)return false;
      return complete(t.at(-1))&&t.every((s,i)=>equivalent(s,original[i]));
    };
    summary.once=assess(local);
    summary.renamed=sameEncoding(local,continued)?summary.once:assess(continued);
    if(value<price&&(summary.once||summary.renamed)){
      price=value;choice=i;path=summary.once?local:continued;
    }
  }
  return {path,proof:{steps:schedule.length,trials,cut,choice,price}};
}

// A single permutation for the whole script loses handovers between
// rounds. Minimize a declared price on sequentially feasible assignments.
// The equivalence is checked after every round, so a cheaper local edit
// cannot justify sacrificing the suffix. The original survives a cutoff.
export function priceHandovers(schedule,{opening,advance,equivalent,complete,cost,limit=2400}){
  if(!schedule?.length||!Number.isSafeInteger(limit)||limit<1)return;
  const n=schedule[0].length;
  if(!n||n>6||schedule.some(t=>t.length!==n))return;
  const {orders,cut}=ordersOf(n,limit);
  const reference=[];
  let prior=opening,before=null,price=0;
  for(const commands of schedule){
    const next=advance(prior,commands,reference.length);
    if(!next)return;
    const edit=cost(before,commands,reference.length);
    if(!Number.isFinite(edit)||edit<0)return;
    price+=edit;
    reference.push(next);prior=next;before=commands;
  }
  if(!complete(prior))return;
  const original={path:schedule,price,initial:cost(null,schedule[0],0),original:price,changed:false};
  let trials=0;
  let rows=[{state:opening,path:[],price:0}];
  for(const [i,batch]of schedule.entries()){
    const best=new Map(),batches=new Map();
    for(const order of orders){
      const commands=order.map(k=>batch[k]);
      batches.set(JSON.stringify(commands),commands);
    }
    for(const row of rows)for(const [key,commands]of batches){
      if(++trials>limit)return {...original,cut:true,trials:limit};
      const edit=cost(row.path.at(-1)??null,commands,i);
      if(!Number.isFinite(edit)||edit<0)continue;
      const total=row.price+edit;
      if(total>price)continue;
      const state=advance(row.state,commands,i);
      if(!state||!equivalent(state,reference[i]))continue;
      const identity=JSON.stringify([state,key]);
      if(best.has(identity)&&best.get(identity).price<=total)continue;
      best.set(identity,{state,path:row.path.concat([commands]),price:total});
    }
    rows=[...best.values()];
  }
  const winner=rows.filter(t=>complete(t.state)&&t.price<price)
    .sort((a,b)=>a.price-b.price)[0];
  if(!winner)return {...original,cut,trials};
  return {path:winner.path,price:winner.price,initial:cost(null,winner.path[0],0),
    original:price,changed:true,trials,cut};
}
