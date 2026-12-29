// Transfer a relation between three public readings and a fourth one.
// A signature preserves equality, orientation and ratios of differences.
// No answer from a catalogue, frequency of authorship or game metadata.
// Quantities are commensurable only up to an increasing affine change
// of units. For symbols only equality and previous witnesses survive.
import {questions,variantsFor,observe} from './collection.mjs';
import {groupForecasts} from './recursion.mjs';

const encode=JSON.stringify;
const positions=[0,1,2,3];
const finite=v=>typeof v==='number'&&Number.isSafeInteger(v);
const other=(skip)=>positions.filter(i=>i!==skip);
const same=xs=>xs.every(v=>v===xs[0]);
const rank=xs=>{
  const seen=new Map();
  return xs.map(x=>{
    const key=encode(x);
    if(!seen.has(key))seen.set(key,seen.size);
    return seen.get(key);
  });
};
const distance=(x,y)=>{
  if(Array.isArray(x)&&Array.isArray(y)){
    let d=Math.abs(x.length-y.length);
    for(let i=0;i<Math.min(x.length,y.length);i++)d+=distance(x[i],y[i]);
    return d;
  }
  if(finite(x)&&finite(y))return Math.abs(x-y);
  return Number(encode(x)!==encode(y));
};
function margin({actual:x,expected:y,relation:r}){
  if(r==='∈')return Math.min(...y.map(t=>distance(x,t)));
  if(finite(x)&&finite(y))return x-y;
  return distance(x,y);
}
export function quantities(rows){
  const raw=rows.map(t=>t.actual),channels=[];
  const add=(field,series,nominal=false)=>{
    if(!same(series)&&series.every(finite))channels.push({field,series,nominal});
  };
  if(raw.every(finite))add('reading',raw);
  else if(raw.every(Array.isArray))add('extent',raw.map(t=>t.length));
  add('distance',rows.map(margin));
  // Categorical equality can transport an observed symbol, never invent
  // an unobserved one. Absence here is a laboratory outcome. Unread
  // data in the recipient are represented by a missing control.
  if(!raw.every(finite))add('equality',rank(raw),true);
  if(!channels.length&&rows.every(t=>t.relation==='∈'))
    add('allowance',rows.map(t=>t.expected.length));
  return channels;
}

function gcd(a,b){
  while(b)[a,b]=[b,a%b];
  return a;
}
function frame(values,skip,nominal){
  const seen=other(skip).map(i=>values[i]);
  if(!seen.every(finite)||same(seen))return;
  if(nominal)return {key:'e'+rank(seen).join(','),seen};
  const [origin,b,c]=seen;
  const step=gcd(Math.abs(b-origin),Math.abs(c-origin));
  return {key:'q'+[(b-origin)/step,(c-origin)/step].join(','),origin,step};
}
function coefficient(series,skip,f,nominal){
  const v=series[skip];
  if(nominal){
    const position=f.seen.indexOf(v);
    if(position<0)return;
    return {position};
  }
  const d=v-f.origin,unit=gcd(Math.abs(d),f.step);
  return {num:d/unit,den:f.step/unit};
}
function restore(f,k){
  if(k.position!=null)return f.seen[k.position];
  const p=k.num*f.step;
  if(!finite(p)||p%k.den!==0)return;
  return f.origin+p/k.den;
}
export function measurements(size=3,invoke=observe){
  const rows=[];
  for(const [j,axis] of questions.entries()){
    for(const index of variantsFor(axis).keys()){
      const id='Q'+String(j+1).padStart(2,'0')+'.'+String(index).padStart(3,'0');
      const cases=positions.map(i=>invoke(axis,index,i,{size}));
      rows.push({id,axis,index,size,channels:quantities(cases)});
    }
  }
  return rows;
}
export function indexExperiments(rows){
  const table=positions.map(()=>new Map());
  for(const {id,axis,index,size,channels} of rows)for(const {field,series,nominal} of channels){
    if(!Array.isArray(series)||series.length!==4||!series.every(finite))throw Error('Bad laboratory sample');
    for(const skip of positions){
      const f=frame(series,skip,nominal);
      if(!f)continue;
      const k=coefficient(series,skip,f,nominal);
      if(!k)continue;
      if(!table[skip].has(f.key))table[skip].set(f.key,new Map());
      // All identical predictions occupy one slot. Their provenance
      // stays available for inspection, but cannot multiply a vote.
      const bucket=table[skip].get(f.key),key=encode(k);
      if(!bucket.has(key))bucket.set(key,{k,sources:[]});
      bucket.get(key).sources.push({id,axis,index,size,field,series});
    }
  }
  return table;
}
const bySize=new Map();
export function library(size){
  if(!bySize.has(size))bySize.set(size,indexExperiments(measurements(size)));
  return bySize.get(size);
}
export function transfer(table,values,skip,{minimum=0,maximum=Infinity,nominal=true}={}){
  // Deliberately do not read values[skip]. A known fourth reading is
  // usable for a held-out check only after forecasts have been issued.
  if(!positions.includes(skip))throw Error('Invalid intervention');
  const answers=new Map();
  for(const symbolic of nominal?[false,true]:[false]){
    const f=frame(values,skip,symbolic);
    if(!f)continue;
    for(const {k,sources} of table[skip].get(f.key)?.values()??[]){
      const value=restore(f,k);
      if(!finite(value)||value<minimum||value>maximum)continue;
      if(!answers.has(value))answers.set(value,{value,groups:[]});
      answers.get(value).groups.push({key:f.key,k,sources});
    }
  }
  return [...answers.values()].sort((a,b)=>a.value-b.value);
}
export function certificate(answer){
  const first=answer.groups[0],source=first.sources[0];
  return {value:answer.value,units:first.key,coefficient:first.k,source:source.id,
    scale:source.size,field:source.field,readings:source.series,
    equivalentProjections:answer.groups.reduce((n,g)=>n+g.sources.length,0)};
}

// Two sources may have given precisely the same answer in one unit.
// Before carrying confidence across scales, ask for an extra contrast.
// This calls the same grouping operation exercised by Q14.065.
const alternate=new Map(),divisions=new WeakMap();
function nextScale(source){
  const {size,axis,index,id}=source,other=size===8?size-1:size+1;
  const key=id+'/'+other;
  if(!alternate.has(key))alternate.set(key,quantities(positions.map(i=>observe(axis,index,i,{size:other}))));
  const series=alternate.get(key).find(t=>t.field===source.field)?.series;
  if(!series)return ['unavailable',source.id];
  const base=series[0],steps=series.map(t=>t-base);
  const divisor=steps.reduce((g,x)=>gcd(g,Math.abs(x)),0);
  return [source.field==='equality'?'symbol':'quantity',...steps.map(x=>x/(divisor||1))];
}
export function alternativesAfterScaling(answer){
  let total=0;
  for(const g of answer.groups){
    if(!divisions.has(g.sources)){
      const forecasts=g.sources.map(t=>[g.k,nextScale(t)]);
      divisions.set(g.sources,groupForecasts(forecasts).length);
    }
    total+=divisions.get(g.sources);
  }
  return total;
}

// Duplicating a mechanism, or expressing its reading in several ways,
// cannot increase its question's mass. Equality of prior names alone
// cannot support the extrapolation of a new physical quantity.
const questionsOf=new WeakMap();
function opinions(answer){
  const axes=new Set();
  for(const {sources} of answer.groups){
    if(!questionsOf.has(sources))
      questionsOf.set(sources,new Set(sources.filter(t=>t.field!=='equality').map(t=>t.axis)));
    for(const axis of questionsOf.get(sources))axes.add(axis);
  }
  return axes;
}
export function elementary(values,skip){
  const [a,b,c]=[1,2,3].map(x=>values[skip^x]);
  const median=[a,b,c].sort((x,y)=>x-y)[1],additive=a+b-c;
  const repeated=a===b||a===c?a:b===c?b:undefined;
  return {median,additive,simple:repeated??additive};
}
export function rankMeasurements(answers,values,skip,{minimum=0,maximum=Infinity}={}){
  const {median,simple}=elementary(values,skip);
  const rows=answers.map(answer=>({value:answer.value,answer,axes:opinions(answer)}));
  const parts=new Map();
  for(const {axes} of rows)for(const q of axes)parts.set(q,1+(parts.get(q)??0));
  const valid=finite(simple)&&minimum<=simple&&simple<=maximum;
  if(valid&&!rows.some(t=>t.value===simple))rows.push({value:simple,axes:new Set()});
  const weight=Number(valid)+parts.size;
  const ranking=rows.map(({value,answer,axes})=>{
    let support=Number(valid&&value===simple);
    for(const q of axes)support+=1/parts.get(q);
    return {value,answer,prior:weight?support/weight:1/rows.length};
  });
  ranking.sort((a,b)=>b.prior-a.prior||Math.abs(a.value-simple)-Math.abs(b.value-simple)||
    Math.abs(a.value-median)-Math.abs(b.value-median)||a.value-b.value);
  return ranking;
}
