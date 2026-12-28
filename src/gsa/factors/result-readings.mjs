// Read the same result as a coarse abstraction and as an indexed
// relation. No change to either input, no guessing missing entries.
// Renaming partition labels cannot convey evidence.
import {encoded,distinct,sorted,intern} from './collections.mjs';

export function readings(type){
  const form=type.split('/').at(-1);
  const ports={
    set:['cardinality','membership'],tuple:['multiset','component'],
    partition:['block sizes','same block'],quantity:['ordering','value'],
    bag:['support','multiplicity']
  };
  if(!Object.hasOwn(ports,form))throw Error('Unknown representation');
  const [coarse,fine]=ports[form];
  return {form,coarse,fine};
}
function rank(values){
  const order=sorted(distinct(values));
  return values.map(x=>order.indexOf(x));
}
function partition(values){
  const map=new Map();
  return values.map(x=>intern(map,x));
}
function groups(values){
  const counts=new Map();
  for(const x of values)counts.set(x,(counts.get(x)??0)+1);
  return sorted([...counts.values()]);
}
export function answers(type,values){
  if(!Array.isArray(values)||!Array.from(values).every(Number.isSafeInteger))return;
  const {form}=readings(type);
  switch(form){
    case 'set':return {coarse:distinct(values).length,fine:sorted(distinct(values))};
    case 'bag':return {coarse:sorted(distinct(values)),fine:sorted(values)};
    case 'tuple':return {coarse:sorted(values),fine:values.slice()};
    case 'partition':return {coarse:groups(values),fine:partition(values)};
    case 'quantity':return {coarse:rank(values),fine:values.slice()};
  }
}
// The existence of a finer difference does not establish relevance.
// A future response or different evidence is still required.
export function contrastOf(type,x,y){
  const a=answers(type,x),b=answers(type,y);
  if(!a||!b)return {status:'unknown'};
  const fine=encoded(a.fine)===encoded(b.fine);
  const coarse=encoded(a.coarse)===encoded(b.coarse);
  if(fine)return {status:'equal'};
  return {status:coarse?'candidate':'visible'};
}
// Evaluate the original inquiry separately under both readings. Do not
// rewrite its stored measurements or compare incomparable outputs.
export function contrastInquiry(type,operation,rows){
  if(!rows.every(t=>answers(type,t)))return;
  const runs=['coarse','fine'].map(view=>operation(rows.map(t=>answers(type,t)[view])));
  if(runs.some(q=>q==null))return;
  return {coarse:runs[0],fine:runs[1],distinguished:encoded(runs[0])!==encoded(runs[1])};
}
