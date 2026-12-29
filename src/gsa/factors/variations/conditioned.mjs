// Compare what was available BEFORE a response with what happened AFTER.
// A candidate is a possible relation, not an identified physical mechanism.
import {systems,trial} from './compound.mjs';

const cells=[0,1,2,3];
const missing=x=>x==null||typeof x==='number'&&!Number.isSafeInteger(x)||
  Array.isArray(x)&&x.some(missing);
const numeric=x=>Number.isSafeInteger(x);
export function difference(a,b){
  if(numeric(a)&&numeric(b))return Math.abs(a-b);
  if(Array.isArray(a)&&Array.isArray(b)){
    let d=Math.abs(a.length-b.length);
    for(let i=0;i<Math.min(a.length,b.length);i++)d+=difference(a[i],b[i]);
    return d;
  }
  return Number(a!==b);
}
function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
const divisor=xs=>xs.reduce((d,x)=>gcd(d,Math.abs(x)),0);
export function geometry(signals){
  if(signals?.length!==4||signals.some(missing))return;
  const ds=cells.flatMap(i=>cells.slice(i+1).map(j=>difference(signals[i],signals[j])));
  const unit=divisor(ds);
  if(!unit||!numeric(unit))return;
  return {unit,key:ds.map(d=>d/unit).join(',')};
}
const scaled=(xs,omit)=>{
  const anchor=xs[omit^1];
  const d=[2,3].map(k=>xs[omit^k]-anchor),unit=divisor(d);
  return {base:anchor,unit,key:unit?d.map(x=>x/unit).join(','):'flat'};
};
export function casesAt(n=3){
  const cases=[];
  for(const [family,block]of Object.entries(systems))for(const [name,q]of Object.entries(block)){
    const world=cells.map(i=>trial(q,i,n));
    cases.push({family,name,n,signals:world.map(x=>x.message),answers:world.map(x=>x.actual)});
  }
  return cases;
}
const indexes=new Map();
export function prototypeIndex(cases){
  const dictionary=new Map();
  for(const {family,name,n,signals,answers} of cases){
    if(!Array.isArray(answers)||answers.length!==4||!answers.every(numeric))throw Error('Invalid examples');
    // The signal leads to the response. Flip either binary convention, keeping
    // the upstream intervention distinct from the receiving context.
    for(const flip of cells){
      const own=cells.map(i=>answers[i^flip]),m=geometry(cells.map(i=>signals[i^flip]));
      if(!m)continue;
      for(const skip of cells){
        const shape=scaled(own,skip);
        const key=[skip,m.key,shape.key].join('/');
        if(!dictionary.has(key))dictionary.set(key,new Map());
        const pool=dictionary.get(key);
        const scale=shape.unit||m.unit;
        const delta=own[skip]-shape.base;
        const factor=divisor([scale,delta]),p=delta/factor,q=scale/factor;
        const id=p+'/'+q;
        if(!pool.has(id))pool.set(id,{p,q,families:new Map()});
        const group=pool.get(id).families;
        if(!group.has(family))group.set(family,new Map());
        const sources=group.get(family);
        if(!sources.has(name))sources.set(name,{n,flip});
      }
    }
  }
  return dictionary;
}
export function prototypeLibrary(n){
  if(!indexes.has(n))indexes.set(n,prototypeIndex(casesAt(n)));
  return indexes.get(n);
}
export function conditioned(index,signals,values,skip,{minimum=0,maximum=Infinity,exclude}={}){
  // The hidden response is deliberately never read. The four incoming
  // signals are required, including that of the action under consideration.
  if(!cells.includes(skip)||!values||![1,2,3].every(k=>numeric(values[skip^k])))return;
  const input=geometry(signals);
  if(!input)return;
  const shape=scaled(values,skip);
  const id=[skip,input.key,shape.key].join('/');
  const group=index.get(id);
  if(!group)return;
  const candidates=[];
  const familyCounts=new Map();
  for(const {p,q,families}of group.values()){
    const scale=shape.unit||input.unit;
    const value=shape.base+scale*p/q;
    if(!numeric(value)||value<minimum||value>maximum)continue;
    const supporters=[];
    for(const [family,items] of families){
      if(exclude?.has(family))continue;
      familyCounts.set(family,(familyCounts.get(family)??0)+1);
      for(const [name,{n,flip}]of items)supporters.push({family,name,n,flip});
    }
    if(supporters.length)candidates.push({value,p,q,supporters});
  }
  if(!candidates.length)return;
  for(const t of candidates){
    const groups=new Set(t.supporters.map(s=>s.family));
    t.weight=0;
    for(const g of groups)t.weight+=1/familyCounts.get(g)/familyCounts.size;
  }
  candidates.sort((a,b)=>b.weight-a.weight||Math.abs(a.p/a.q)-Math.abs(b.p/b.q)||a.value-b.value);
  return {id,input,flat:!shape.unit,base:shape.base,unit:shape.unit||input.unit,
    families:familyCounts.size,candidates};
}

export function compareProspects(index,signals,values,skip,options={}){
  const {minimum=0,maximum=Infinity,exclude}=options;
  const supported=conditioned(index,signals,values,skip,{minimum,maximum,exclude});
  if(!supported)return;
  const [a,b,c]=[1,2,3].map(i=>values[skip^i]);
  const repeated=a===b||a===c?a:b===c?b:undefined;
  const elementary=repeated??a+b-c;
  const unchanged=difference(signals[skip],signals[skip^1])===0;
  // A known message preserved in the same receiving context is an
  // independent control. If outputs already contradict sufficiency on
  // the other side, no projection from this message is authorized.
  if(b!==c&&difference(signals[skip^2],signals[skip^3])===0)return;
  const primary=supported.candidates[0],sources=primary.supporters;
  // An inert link preserves the observation made in the same context,
  // even when both controls in the other context agree differently.
  const neutral=a;
  const legal=x=>numeric(x)&&x>=minimum&&x<=maximum;
  if(!legal(neutral))return;
  const rival=supported.candidates.find(t=>t.value!==neutral);
  return {hypothesis:primary.value,neutral,elementary,unchanged,rival:rival?.value,
    strength:primary.weight,group:supported.id,unit:supported.unit,
    sources:sources.map(t=>t.name),families:supported.families,
    flat:supported.flat,options:supported.candidates.map(t=>t.value),
    matched:sources[0],rivalWitness:rival?.supporters[0]};
}
