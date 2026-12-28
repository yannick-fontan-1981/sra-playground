// A partial table is evidence about the observed tuples only. Test a
// family of rival cardinality laws on the same tuples. A threshold or a
// symmetric rule can guide an intervention before it earns confirmation.
import {total as sum} from './collections.mjs';
import {applies,quantifiers} from './cohorts.mjs';

const templates=new Map();
export function laws(k){
 if(!(k>=1&&k<=8&&Number.isInteger(k)))return [];
 if(templates.has(k))return templates.get(k);
 const pool=new Map();
 function add(name,fn){
   const base=Array.from({length:k+1},(_,i)=>Number(fn(i)));
   for(const flip of [0,1]){
     const row=base.map(v=>v^flip),key=row.join('');
     const names=pool.get(key)?.names??[];
     names.push((flip?'!':'')+name);
     pool.set(key,{row,names});
   }
 }
 for(const op of quantifiers)add(op,n=>applies(op,n,k));
 for(let j=1;j<k;j++){
   add('atLeast/'+j,n=>n>=j);
   add('exactly/'+j,n=>n===j);
 }
 const result=[...pool.values()];
 templates.set(k,result);
 return result;
}
export function relation(arity,samples){
 const direct=new Map();
 for(const {tuple,result}of samples){
   if(tuple.length!==arity||[...tuple,result].some(k=>k!==0&&k!==1))return;
   const key=tuple.join('');
   if(direct.has(key)&&direct.get(key)!==result)return;
   direct.set(key,result);
 }
 const survivors=laws(arity).filter(t=>samples.every(e=>t.row[sum(e.tuple)]===e.result));
 const forecast=tuple=>{
   const value=direct.get(tuple.join(''));
   if(value!=null)return {p:value,observed:true};
   const n=sum(tuple);
   const yes=survivors.reduce((v,t)=>v+t.row[n],0);
   // Keep a non-symmetric alternative for a missing row.
   const p=(yes+0.5)/(1+survivors.length);
   return {p,observed:false,votes:[yes,survivors.length-yes]};
 };
 return {direct,survivors,forecast};
}

// Repeated arguments are the same signal, not independent draws.
// For two distinct unresolved causes the mean is a ranking heuristic,
// never used as a proof of the conjunction.
export function propagate(rule,args,probs){
 const unresolved=[...new Set(args.filter(i=>probs[i]!==0&&probs[i]!==1))];
 if(unresolved.length>8)return {p:0.5,observed:false};
 let p=0,sampled=true;
 const local=probs.slice();
 for(let v=0;v<2**unresolved.length;v++){
   let weight=1;
   for(let [j,i]of unresolved.entries()){
     const bit=(v>>j)&1;
     local[i]=bit;
     weight*=bit?probs[i]:1-probs[i];
   }
   const prediction=rule.forecast(args.map(i=>local[i]));
   p+=prediction.p*weight;
   sampled&&=prediction.observed;
 }
 return {p:Math.max(0,Math.min(1,p)),observed:sampled&&!unresolved.length};
}
