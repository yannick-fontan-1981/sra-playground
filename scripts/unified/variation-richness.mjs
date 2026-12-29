import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {questions} from '../../src/gsa/factors/variations/collection.mjs';
import {measurements,indexExperiments,transfer} from '../../src/gsa/factors/variations/analogy.mjs';
import {widths,repeats,curveCounts,anticipateCurve,gradeCurve,measures} from '../../src/gsa/factors/exposure-curve.mjs';

// The key is exactly the observable information retained by the index,
// not a test of semantic equivalence of two programmes.
export function effective(items){
  const signatures=new Map(items.map(r=>[r.id,[]])),table=indexExperiments(items);
  let projections=0,alone=0,max=0,tuples=0;
  for(const [cell,bucket]of table.entries())for(const [key,groups]of bucket){
    tuples++;
    for(const [coefficient,{sources}]of groups){
      const ids=new Set(sources.map(t=>t.id)),id=[cell,key,coefficient].join('/');
      for(const v of ids)signatures.get(v).push(id);
      projections++;alone+=Number(ids.size===1);
      max=Math.max(max,ids.size);
    }
  }
  const supports=new Map();
  for(const [k,list]of signatures){
    if(!list.length)continue;
    const shape=list.sort().join('|');
    if(!supports.has(shape))supports.set(shape,[]);
    supports.get(shape).push(k);
  }
  const sizes=[...supports.values()].map(t=>t.length);
  return {tuples,projections,alone,max,distinct:supports.size,single:sizes.filter(n=>n===1).length,
    largest:Math.max(0,...sizes),applicable:sizes.reduce((a,b)=>a+b,0),
    rows:[...signatures].map(([id,list])=>[id,list.length?digest(list):null])};
}
export function decode(t){
  return widths.map(w=>({width:w,...Object.fromEntries(measures.map(k=>[k,t[k+w]/repeats]))}));
}
export function richness(sizes=[2,3,4,5,6,7,8]){
  const t=curveCounts(),diversity=[];
  const views=new Map();let queries=0,uniform=0;
  for(const size of sizes){
    const all=measurements(size),eff=effective(all);
    const {rows,...e}=eff;
    diversity.push({size,...e});
    for(const [id,shape]of rows){
      if(!views.has(id))views.set(id,[]);
      views.get(id).push(shape);
    }
    for(const axis of questions){
      const table=indexExperiments(all.filter(r=>r.axis!==axis)),cases=new Map();
      for(const row of all)if(row.axis===axis)for(const {nominal,series}of row.channels){
        if(nominal)continue;
        const shifted=series.map(v=>1000000+3*v);
        for(let cell=0;cell<4;cell++){
          const values=shifted.map((v,k)=>k===cell?null:v),key=[cell,...values].join(':');
          if(new Set(values.filter(x=>x!=null)).size<=1){uniform++;continue}
          if(!cases.has(key))cases.set(key,{cell,values,targets:new Map()});
          const {targets}=cases.get(key);
          targets.set(shifted[cell],1+(targets.get(shifted[cell])??0));
        }
      }
      for(const {values,cell,targets}of cases.values()){
        const answers=transfer(table,values,cell);
        const frozen=anticipateCurve(answers,values,cell);
        queries++;
        for(const [actual,n]of targets)gradeCurve(t,frozen,actual,n);
      }
    }
  }
  const sets=Map.groupBy([...views].filter(([,v])=>v.some(Boolean)),([,v])=>digest(v));
  const ordered=[...sets.values()].map(g=>g.map(([k])=>k)).sort((a,b)=>b.length-a.length);
  const curve=decode(t);
  assert(curve.every(r=>r.pairs===curve[0].pairs&&
    Math.abs(r.gained-r.lost-r.first+r.simple)<1e-7));
  return {scope:'Combinations of public contrasts across scales. No game or programme identity used in the predictions.',
    sizes,queries,uniform,diversity,curve,classes:ordered,raw:t};
}
if(import.meta.main){
  const [op,tag]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-richness.json.gz',report=richness();
  if(op==='--save')save(path,report);
  else {assert.equal(op,'--check');assert.equal(digest(read(path)),digest(report))}
  console.log(report.classes.length,report.classes[0].length,report.queries,report.uniform);
  console.table(report.curve.map(({width,pairs,supported,covered,first,simple,newCovered,newFirst})=>
    ({width,pairs,supported,covered,first,simple,newCovered,newFirst})));
}
