// Paired audit of a completed synthetic freeze. Structure is the unit
// of analysis. Decisions from the same base are never independent draws.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,lanes} from './indicator-transfer.mjs';
import {families,drawPopulation} from './indicator-population.mjs';
import {fingerprint} from './indicator-study.mjs';

const sum=(a,f=x=>x)=>a.reduce((s,t)=>s+Number(f(t)),0);
const mean=(a,f)=>sum(a,f)/a.length;
const count=(a,f)=>a.filter(f).length;
const wins=(a,arm)=>count(a,t=>t.arms[arm].credit);
const group=(a,f)=>[...Map.groupBy(a,f).values()];
const unique=a=>[...new Set(a)];
const quantile=(sorted,p)=>sorted[Math.max(0,Math.ceil(sorted.length*p)-1)];
const pp=x=>Math.round(10000*x)/100;
const quantiles=a=>{
  const sorted=a.toSorted((x,y)=>x-y);
  return sorted.length?[.5,.95,1].map(p=>quantile(sorted,p)):[];
};

export function members(data,lane){
  return data.population.flatMap((w,i)=>{
    const {id,family,signature,collision,limit}=w,setting=lanes(w).find(t=>t.name===lane);
    const group=data.results[i].filter(t=>t.lane===lane);
    assert.equal(group.length,4);
    return group.map(t=>({...t,id,family,signature,collision,limit,...setting,
      exclusive:w.m.exclusive,solo:limit.solo[t.cause]}));
  });
}

function difference(a,b){
  const n=Math.min(a.length,b.length);
  for(let j=0;j<n;j++)if(JSON.stringify(a[j])!==JSON.stringify(b[j]))return j+1;
  return a.length===b.length?0:n+1;
}

export function paired(rows,other,arm='use'){
  const out={wins:wins(rows,arm),base:wins(rows,other),gain:0,loss:0,changes:0,
    earlier:0,after:0,shared:0,deltaOnShared:0,commands:0,baseCommands:0};
  for(const {arms}of rows){
    const a=arms[arm],b=arms[other],at=difference(a.commands,b.commands);
    out.commands+=a.commands.length;
    out.baseCommands+=b.commands.length;
    if(at){
      out.changes++;
      if(a.observation&&at===a.observation.step+1)out.after++;
      if(a.observation&&at<=a.observation.step)out.earlier++;
    }
    if(a.credit&&b.credit){
      out.shared++;
      out.deltaOnShared+=a.commands.length-b.commands.length;
    }
    if(a.credit!==b.credit){assert(at);out[a.credit?'gain':'loss']++}
  }
  return out;
}

function interval(rows,other){
  const strata=group(rows.filter(t=>!t.collision),t=>t.family)
    .map(t=>group(t,v=>v.signature).map(cluster=>mean(cluster,x=>
      Number(x.arms.use.credit)-Number(x.arms[other].credit)))).filter(t=>t.length);
  if(!strata.length)return null;
  const score=mean(strata,t=>mean(t));
  let state=0x4ae1df;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/2**32);
  const samples=Array.from({length:2000},()=>mean(strata,t=>mean(t,()=>t[Math.floor(random()*t.length)])));
  samples.sort((x,y)=>x-y);
  return [pp(score),pp(quantile(samples,.025)),pp(quantile(samples,.975))];
}
export function cost(rows,arm){
  const cases=rows.map(t=>t.arms[arm]);
  const commands=cases.flatMap(t=>t.commands);
  const stats=cases.flatMap(t=>t.stamps);
  return {commands:commands.length,undo:count(commands,t=>t.host==='undo'),
    reset:count(commands,t=>t.host==='reset'),
    verified:sum(cases,t=>t.exact),revisions:sum(cases,t=>t.retracted),
    offers:count(cases,t=>t.law),traces:stats.length,
    budget:Object.fromEntries(Object.keys(cases[0].spent).map(k=>[k,{
      total:sum(cases,t=>t.spent[k]),peak:Math.max(...cases.map(t=>t.spent[k]))}])),
    cuts:sum(cases,t=>t.cuts),branches:Math.max(...cases.map(t=>t.peak)),
    forms:unique(cases.flatMap(t=>t.calls)),
    timing:[0,1,2].map(j=>quantiles(stats.map(t=>t[j]))),
    totalUs:sum(stats,t=>t[0])};
}

function one(rows){
  const pairs=group(rows,t=>t.id+'/'+t.p);
  const failed=rows.filter(t=>!t.arms.use.credit);
  const gap=sum(pairs,t=>t[0].ceiling-wins(t,'use'));
  const mixed=rows.map(t=>t.arms.use);
  return {n:rows.length,ceiling:sum(pairs,t=>t[0].ceiling),
    achievable:count(rows,t=>t.solo<=t.budget),gap,
    pulse:count(mixed,t=>t.observation?.sign),repaired:count(mixed,t=>t.changed),
    readings:count(mixed,t=>t.law),
    blocked:Object.fromEntries([...Map.groupBy(failed,t=>t.arms.use.lack)]
      .map(([k,v])=>[k,v.length])),
    all:Object.fromEntries(Object.keys(rows[0].arms).sort().map(k=>[k,paired(rows,k)])),
    estimate:interval(rows,'cold'),protection:interval(rows,'fastest')};
}

export function audit(data){
  assert.equal(fingerprint(data.population),fingerprint(drawPopulation(data.seed)));
  const ids=data.population.map(t=>t.signature);
  const collisions=data.population.filter(t=>t.collision).map(t=>t.id);
  const result={sha:data.sha,seed:data.seed,structures:ids.length,distinct:unique(ids).length,
    uniqueByFamily:Object.fromEntries(families.map(f=>[f,unique(
      data.population.filter(t=>t.family===f).map(t=>t.signature)).length])),collisions};
  for(const lane of lanes(data.population[0])){
    const rows=members(data,lane.name);
    const byFamily=Object.fromEntries(families.map(f=>[f,one(rows.filter(t=>t.family===f))]));
    const byScope=[true,false].map(s=>one(rows.filter(t=>t.exclusive===s)));
    const bySign=[1,-1].map(p=>one(rows.filter(t=>t.p===p)));
    const costs=Object.fromEntries(['cold','direct','use','reverse','fastest','passive'].map(a=>[a,cost(rows,a)]));
    result[lane.name]={...one(rows),byFamily,byScope,bySign,costs};
  }
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(JSON.stringify(audit(read(process.argv[2])),null,2));
}
