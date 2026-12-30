import {predicates} from './contribution-table.mjs';
const prefix=(key,items)=>items.map(k=>key+'/'+k);
const facts=predicates.filter(k=>/^(role|delta|relation)\//.test(k));
const relations=facts.filter(k=>k.startsWith('relation/'));
const outcomes=['translation','analogy'];
const change=[...prefix('enable',facts),...prefix('lose',facts)];
const signals=[
  ...prefix('history',['point','move','press','repeat','recent','return','aligned','straight','reverse','turn','channel']),
  ...prefix('now',facts.concat(prefix('pair',relations))),
  ...prefix('possible',outcomes),...prefix('effect',change),
  ...outcomes.flatMap(k=>prefix('effect/'+k,['some',...change]))
];
const channels=['move','point','press'];
export const orderVocabulary=Object.freeze([...new Set([
  ...signals,...channels.flatMap((k,i)=>channels.slice(i).flatMap(t=>prefix(k+'.'+t,signals)))
])].sort());
export function packOrder(table){
  const positions=new Map(orderVocabulary.map((k,i)=>[k,i]));
  const out=[];
  for(const [k,v]of table){
    if(!positions.has(k))throw Error('Unknown comparison property '+k);
    if(Math.abs(v)>1||!Number.isFinite(v))throw Error('Invalid contribution');
    if(v!==0)out.push([positions.get(k),v]);
  }
  return out.sort((a,b)=>a[0]-b[0]);
}
export function unpackOrder(rows){
  if(!Array.isArray(rows)||rows.length>orderVocabulary.length)throw Error('Unspecified comparison table');
  const out=new Map();
  let last=-1;
  for(const t of rows){
    if(!Array.isArray(t)||t.length!==2)throw Error('Invalid comparison');
    const [i,x]=t;
    if(!Number.isSafeInteger(i)||i<=last||i>=orderVocabulary.length||
      !Number.isFinite(x)||Math.abs(x)>1)throw Error('Comparison outside the interface');
    out.set(orderVocabulary[i],x);last=i;
  }
  return out;
}
