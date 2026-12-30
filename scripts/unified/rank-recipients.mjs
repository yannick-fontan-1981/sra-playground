// Contrast one demonstrated recipient with a uniform draw from its own
// public menu. The complement contains unknowns, not labelled failures.
import {properties} from './recipient-options.mjs';
import {fitOrders} from '../../src/gsa/factors/order-contrast.mjs';
const groups=['initial','present','observed','changes'];
const add=(m,k,v)=>m.set(k,(m.get(k)??0)+v);
export function trainReceiver(items){
  const trained=new Map();
  const valid=items.filter(t=>t.label>=0&&t.options.length>1);
  for(const {label,options}of valid){
    for(const [i,o]of options.entries()){
      const {kind,inputs}=properties(o.record);
      const scale=((i===label?1:0)-1/options.length)/valid.length;
      for(const g of groups)for(const k of inputs[g]){
        const id=g+'/'+k;
        add(trained,id,scale);add(trained,kind+'/'+id,scale);
      }
    }
  }
  return trained;
}
export const learnReceiver=(tables,p)=>fitOrders(tables,p.stabilizer);
export function receiverScores(table,record,flat=false){
  const {kind,inputs,neutral}=properties(record),features=flat?neutral:inputs;
  const answer={uniform:0,amount:features.changes.length};
  for(const g of groups){
    let value=0;
    for(const k of features[g]){
      const id=g+'/'+k;
      value+=(table.get(id)??0)+(table.get(kind+'/'+id)??0);
    }
    answer[g]=value/2;
  }
  answer.static=answer.initial+answer.present;
  answer.full=answer.initial+answer.observed+answer.changes;
  return answer;
}
export function standing(scores,target,tolerance=1e-9){
  if(target<0)return null;
  if(target>=scores.length||!scores.every(Number.isFinite))throw Error('Invalid standing');
  const value=scores[target];
  let ahead=0,tied=0;
  for(const k of scores){
    if(k>value+tolerance)ahead++;
    else if(Math.abs(k-value)<=tolerance)tied++;
  }
  return {ahead,tied};
}
export function hit(rank,limit){
  if(!rank)return 0;
  return Math.max(0,Math.min(limit-rank.ahead,rank.tied))/rank.tied;
}
