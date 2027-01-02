// C. Learn what an outcome summary retains from the elementary
// operations behind it. Neither the summarizer nor a correct route is
// sent to this learner. Only the symbolic predicates can be retained.
import {induceClasses,classify} from './descriptive-classes.mjs';
import {generation} from './generation.mjs';

const bit=x=>x===0||x===1;
const fields=results=>({results});
const scalar=n=>Number.isSafeInteger(n)&&n>=0&&n<=12;
const only=(value,...keys)=>value&&Object.getPrototypeOf(value)===Object.prototype&&
  Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));
function term(t){
  return Array.isArray(t)&&t[0]==='results'&&(t.length===2&&
    ['start','end','runs','distinct','size'].includes(t[1])||
    t.length===3&&t[1]==='multiplicity'&&bit(t[2]));
}
const condition=t=>term(t?.left)&&(t.op==='same'?only(t,'left','op','right')&&term(t.right):
  only(t,'left','op','value')&&['above','equal'].includes(t.op)&&scalar(t.value));
function rule(t){
  if(!scalar(t?.price))return false;
  if(t.law==='partition')return only(t,'law','price','left','table')&&term(t.left)&&
    Array.isArray(t.table)&&t.table.length===2&&t.table.every(p=>
      Array.isArray(p)&&p.length===2&&scalar(p[0])&&bit(p[1]))&&
    t.table[0][0]!==t.table[1][0]&&t.table[0][1]!==t.table[1][1];
  return only(t,'law','price','labels','conditions')&&t.law==='predicate'&&
    Array.isArray(t.labels)&&t.labels.length===2&&t.labels.every(bit)&&t.labels[0]!==t.labels[1]&&
    Array.isArray(t.conditions)&&t.conditions.length>0&&t.conditions.length<=2&&t.conditions.every(condition);
}
export function receiptModel(value){
  if(value===null)return null;
  if(!only(value,'support')||!Array.isArray(value.support)||!value.support.length||
    value.support.length>32||!value.support.every(rule))throw Error('Invalid measurement rule');
  return structuredClone(value);
}
export function acquire(rows,cost,options={}){
  const g=generation(cost,'learn-observable-result');
  const finish=(state,rule=null,info={})=>({state,rule,work:g.stats,...info});
  if(!Array.isArray(rows)||rows.length>128||!rows.every(r=>only(r,'results','reported')&&
    Array.isArray(r.results)&&scalar(r.results.length)&&r.results.length>0&&
    r.results.every(bit)&&bit(r.reported)))return finish('malformed');
  const seen=new Map();
  for(const {results,reported}of rows){
    if(!g.spend('inspected',1+results.length))return finish('budget');
    const key=results.join('');
    if(seen.has(key)&&reported!==seen.get(key))return finish('contradiction');
    seen.set(key,reported);
  }
  const fit=induceClasses(rows.map(r=>({fields:fields(r.results),label:r.reported})),g,options);
  if(!fit)return finish(g.stats.cuts.length?'budget':'undistinguished');
  const rule=receiptModel({support:fit.support});
  for(const v of rows)if(classify(rule,fields(v.results),g)?.label!==v.reported)
    return finish('conflict');
  return finish('induced',rule,{columns:fit.columns,candidates:fit.total,tests:fit.tests});
}
export function predictReport(rule,values,g){
  if(!rule||!g.spend('comparisons',rule.support.length*values.length*4))return;
  return classify(rule,fields(values),g)?.label;
}
