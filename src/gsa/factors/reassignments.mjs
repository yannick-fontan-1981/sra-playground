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
