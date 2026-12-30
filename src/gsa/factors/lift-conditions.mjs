// What must change to make two predictions diverge? A broken invariant
// is a hypothesis to investigate. It cannot authorize a missing witness
// or a physically unsupported intervention.
import {encoded} from './collections.mjs';

const measured=x=>typeof x==='boolean'||typeof x==='string'||Number.isFinite(x);
const contains=(row,k)=>Object.hasOwn(row,k)&&measured(row[k]);
export function invariants(past){
  if(!past.length)return [];
  const [first]=past;
  return Object.keys(first).sort().filter(k=>past.every(r=>contains(r,k)&&r[k]===first[k]))
    .map(k=>[k,first[k]]);
}
// Background properties with identical violation patterns are aliases
// only relative to the present catalogue. Keep their spellings together.
export function dimensions(past,possibilities){
  const held=invariants(past);
  const groups=new Map();
  for(const [key,value]of held){
    const mask=possibilities.map(t=>t.some(r=>!contains(r,key))?'?':t.some(r=>r[key]!==value)?'1':'0').join('');
    if(!mask.includes('1')&&!mask.includes('?'))continue;
    if(!groups.has(mask))groups.set(mask,{keys:[],mask});
    groups.get(mask).keys.push(key);
  }
  return [...groups.values()];
}
export function partition(answers){
  if(!Array.isArray(answers)||answers.length<2||answers.some(x=>!measured(x)))return;
  const ref=new Map();
  const codes=answers.map(x=>{
    if(!ref.has(x))ref.set(x,ref.size);
    return ref.get(x);
  });
  if(ref.size===1)return null;
  let pairs=codes.length*(codes.length-1)/2;
  const buckets=new Map();
  for(const k of codes){
    const n=buckets.get(k)??0;
    pairs-=n;buckets.set(k,n+1);
  }
  return {id:encoded(codes),pairs};
}
const subset=(a,b)=>a.every(t=>b.includes(t));

export function opening(past,offers,{limit=32768,complete=true}={}){
  if(!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid bound');
  const checked=offers.slice(0,limit);
  const cut=!complete||offers.length>limit;
  if(checked.some(v=>!Array.isArray(v.contexts)||!v.contexts.length||!Number.isFinite(v.price)||v.price<0))
    throw Error('An experiment needs contexts and a price');
  const axes=dimensions(past,checked.map(t=>t.contexts));
  const groups=new Map();
  let unknown=0,constant=0,missing=0,options=0;
  for(const [i,t]of checked.entries()){
    const p=partition(t.answers);
    if(p===undefined){unknown++;continue}
    if(p===null){constant++;continue}
    if(axes.some(t=>t.mask[i]==='?')){missing++;continue}
    const changes=axes.flatMap((axis,j)=>axis.mask[i]==='1'?[j]:[]);
    const g=groups.get(p.id)??{pairs:p.pairs,front:[]};
    options++;
    const match=g.front.find(t=>subset(t.changes,changes));
    if(match){
      if(match.changes.length===changes.length)match.members.push(i);
      continue;
    }
    g.front=g.front.filter(t=>!subset(changes,t.changes));
    g.front.push({changes,members:[i]});
    groups.set(p.id,g);
  }
  const results=[];
  for(const [split,g]of groups)for(const plan of g.front){
    const {changes,members}=plan;
    const cost=Math.min(...members.map(i=>checked[i].price));
    const best=members.filter(i=>checked[i].price===cost);
    results.push({split,pairs:g.pairs,changes,members,cost,best,
      release:changes.map(j=>axes[j].keys)});
  }
  results.sort((a,b)=>a.changes.length-b.changes.length||
    b.pairs*(1+a.cost)-a.pairs*(1+b.cost)||a.cost-b.cost||a.best[0]-b.best[0]);
  const status=cut?'incomplete':results.length?(results[0].changes.length?'widen':'ready'):
    unknown+missing?'unmeasured':'no distinction';
  return {status,axes,results,options,unknown,missing,constant,cut,visited:checked.length};
}
