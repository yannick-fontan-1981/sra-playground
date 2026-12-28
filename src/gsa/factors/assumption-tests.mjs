// Finite, bounded inquiry about an unachieved property. Questions are
// about the assumptions admitting a result, not the intervention used
// by a particular demonstrator. A missing branch stays unknown.
import {indices,distinct,sameEncoding as same} from './collections.mjs';
import {alternativesFor} from './requirements.mjs';

const known=x=>x===true||x===false;
const subset=(a,b)=>a.every(i=>b.includes(i));
function minima(xs){
  const sorted=xs.slice().sort((a,b)=>a.length-b.length);
  const out=[];
  for(const s of sorted)if(!out.some(t=>subset(t,s)))out.push(s);
  return out;
}
// Values refer to one and the same success criterion, starting state,
// intervention scope and horizon. Includes negative literals. A change
// can enable one route and disable another.
export function assumptions(rows,baseline){
  if(!baseline.every(known))throw Error('Need a specified reference');
  const positions=indices(baseline.length),observed=new Map();
  for(const r of rows){
    if(r.facts.length!==positions.length||!r.facts.every(known))throw Error('Inconsistent dimension');
    const key=r.facts.map(Number).join('');
    const last=observed.get(key);
    if(known(last?.accepted)&&known(r.accepted)&&last.accepted!==r.accepted)
      return {status:'contradiction',evidence:[last.ref,r.ref]};
    if(!last||known(r.accepted))observed.set(key,r);
  }
  const measured=[...observed.values()].filter(t=>known(t.accepted));
  const complete=measured.length===2**positions.length;
  const success=measured.filter(q=>q.accepted);
  const current=measured.find(q=>same(q.facts,baseline));
  const examples=minima(success.map(t=>positions.filter(i=>t.facts[i]!==baseline[i])));
  const factors=success.length?positions.filter(i=>success.every(t=>t.facts[i]!==baseline[i])):[];
  const informative=positions.map(i=>{
    const pairs=[];
    for(const r of measured){
      if(r.facts[i]!==baseline[i])continue;
      const next=r.facts.with(i,!baseline[i]);
      const other=observed.get(next.map(Number).join(''));
      if(known(other?.accepted)&&r.accepted!==other.accepted)
        pairs.push({before:r.ref,after:other.ref,enabled:other.accepted});
    }
    return pairs;
  });
  const decisive=informative.flatMap((q,i)=>q.length?[i]:[]);
  const reversal=decisive.filter(i=>distinct(informative[i].map(r=>r.enabled)).length>1);
  const proposal=alternativesFor(measured,{minSupport:1});
  return {status:complete?'complete':'open',current:current?.accepted??null,witnesses:success.length,
    cases:measured.length,examples,decisive,informative,reversal,
    required:complete&&success.length?factors:null,proposal};
}

export function vary(baseline,evaluate,{limit=1024}={}){
  const n=baseline.length;
  if(!Number.isSafeInteger(limit)||limit<1||n>=31||2**n>limit)return {status:'budget'};
  const rows=indices(2**n).map(ref=>{
    const facts=baseline.map((v,j)=>!!(ref&(1<<j))?!v:v);
    const accepted=evaluate(facts,ref);
    return {ref,facts,accepted:known(accepted)?accepted:null};
  });
  return {...assumptions(rows,baseline),rows};
}
