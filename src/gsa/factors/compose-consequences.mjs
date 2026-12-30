// Learn a finite distribution of alternatives for each part of an effect.
// Do not enumerate the Cartesian product. Shared gates prevent mixing a
// credit or a terminal image with changes from the preceding situation.
import {kindOfChange} from './consequence-size.mjs';

const active='visible change';
export const regular=x=>x.includes(active)&&!x.some(k=>k==='credit'||k==='terminal'||k==='new dimensions');
const ordered=a=>[...new Set(a)].sort();
const code=items=>JSON.stringify(ordered(items));
const byWeight=(a,b)=>a[0]===b[0]?0:a[0]>b[0]?-1:1;
function count(map,k,n=1n){map.set(k,(map.get(k)??0n)+n)}
function weights(rows){
  const m=new Map();
  for(const x of rows)count(m,code(x));
  return m;
}
// Same distribution of block sizes, with a fixed exchange of features.
function scrambled(keys){
  const order=keys.map(kindOfChange);
  let seed=6173;
  for(let i=order.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  return new Map(keys.map((k,i)=>[k,order[i]]));
}
export function blocks(keys,mode){
  if(mode==='whole')return [keys];
  if(mode==='single')return keys.map(k=>[k]);
  if(mode==='family')return [...Map.groupBy(keys,kindOfChange).values()];
  if(mode!=='permuted')throw Error('Unknown grouping');
  const mapping=scrambled(keys);
  return [...Map.groupBy(keys,k=>mapping.get(k)).values()];
}
// A discarded prefix already has at least "limit" STRICTLY better
// prefixes, each of which admits the very same suffix. Keep ties intact.
function top(table,limit){
  let n=0n;
  const result=[];
  for(const row of [...table].sort(byWeight)){
    if(n>=limit)break;
    result.push(row);n+=row[1];
  }
  return result;
}
function histogram(gates,parts,visible,unit,limit){
  let h=visible?[[visible,1n]]:[];
  for(const {counts}of parts){
    const freq=new Map(),next=new Map();
    for(const n of counts.values())count(freq,n);
    for(const [score,ways]of h)for(const [n,f]of freq)count(next,score*n,ways*f);
    h=top(next,limit);
  }
  const all=new Map(h);
  for(const n of gates.values())count(all,n*unit);
  return top(all,limit);
}
const project=(keys,set)=>code(keys.filter(k=>set.has(k)));
export function compileEffects(rows,mode='family',limit=720){
  if(!rows.length||!Number.isSafeInteger(limit)||limit<1)throw Error('Missing examples or budget');
  const regularRows=rows.filter(regular),visible=BigInt(regularRows.length);
  const gates=weights(rows.filter(r=>!regular(r)));
  const keys=ordered(regularRows.flat()).filter(k=>k!==active);
  const atoms=new Set(keys);
  const cuts=blocks(keys,mode);
  const parts=cuts.map(group=>{
    const counts=new Map();
    for(const row of regularRows)count(counts,project(group,new Set(row)));
    return {keys:group,counts};
  });
  const unit=(visible||1n)**BigInt(parts.length);
  const denominator=unit*BigInt(rows.length);
  const bins=histogram(gates,parts,visible,unit,BigInt(limit));
  const bound=BigInt(gates.size)+(visible?parts.reduce((s,t)=>s*BigInt(t.counts.size),1n):0n);
  function evaluate(facts){
    let value;
    if(!regular(facts)){
      const n=gates.get(code(facts));
      if(!n)return {miss:'gate'};
      value=n*unit;
    }else{
      if(!visible)return {miss:'gate'};
      const selected=new Set(facts);
      for(const k of selected)if(k!==active&&!atoms.has(k))return {miss:'unknown'};
      value=visible;
      for(const part of parts){
        const n=part.counts.get(project(part.keys,selected));
        if(!n)return {miss:'combination'};
        value*=n;
      }
    }
    let better=0n;
    for(const [w,n]of bins){
      if(w===value)return {probability:Number(value)/Number(denominator),better:Number(better),equal:Number(n)};
      if(w<value)throw Error('Inconsistent prediction');
      better+=n;
    }
    if(better<BigInt(limit))throw Error('Missing weight');
    return {probability:Number(value)/Number(denominator),below:limit};
  }
  return {evaluate,parts,gates,bound,denominator,unit,visible,limit,bins};
}
export function hits(rank,budget){
  if(!Number.isSafeInteger(budget)||budget<1||rank.below&&budget>rank.below)throw Error('Invalid rank query');
  if(rank.miss||rank.below)return 0;
  return Math.min(1,Math.max(0,(budget-rank.better)/rank.equal));
}
// Generate the best distinct signatures for inspection or a downstream
// consumer. The ranks in the evaluator split all boundary ties uniformly.
export function materialize(compiled,budget=compiled.limit){
  const {parts,gates,visible,unit,limit}=compiled;
  if(!Number.isSafeInteger(budget)||budget<1||budget>limit)throw Error('Invalid generation budget');
  let current=visible?[[visible,[active]]]:[];
  for(const t of parts){
    const alternatives=[...t.counts].map(([k,n])=>[n,JSON.parse(k)]);
    const next=[];
    for(const [score,facts]of current)for(const [n,row]of alternatives)next.push([n*score,facts.concat(row)]);
    current=next.sort(byWeight).slice(0,budget);
  }
  for(const [k,n]of gates)current.push([n*unit,JSON.parse(k)]);
  return current.sort(byWeight).slice(0,budget).map(([score,items])=>({
    probability:Number(score)/Number(compiled.denominator),facts:ordered(items)}));
}
