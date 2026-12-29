// A retrospective upper bound for each fixed set of observable readings.
// No answer from this audit is fed into the pilot or a development policy.
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {observe,questions} from '../../src/gsa/factors/variations/collection.mjs';
import {measurements,quantities,indexExperiments,transfer,rankMeasurements,elementary} from '../../src/gsa/factors/variations/analogy.mjs';

const encode=JSON.stringify;
const cells=[0,1,2,3];
export function witness(axis,index,size,cell,invoke=observe){
  const watch=cells.filter(k=>k!==cell).map(k=>invoke(axis,index,k,{size}));
  // Keep only the differences between the *visible* readings.
  return quantities(watch).filter(c=>!c.nominal).map(({field,series})=>[field,series.map(x=>x-series[0])]);
}

// A group contains rows indistinguishable to the ranking under study.
// The upper bound is deliberately optimistic even for a single observation.
export function estimate(rows,distinguish){
  const groups=Map.groupBy(rows,t=>encode([t.mask,...distinguish(t)]));
  let repeated=0,incompatible=0,collisions=0,ceiling=0,reachable=0,first=0;
  for(const group of groups.values()){
    const [p]=group;
    const counts=new Map();
    if(group.length>1)repeated+=group.length;
    for(const t of group){
      if(t.forecast!==p.forecast)throw Error('The key omits information available to the original predictor');
      counts.set(t.target,1+(counts.get(t.target)??0));
    }
    if(counts.size>1){incompatible++;collisions+=group.length}
    ceiling+=Math.max(...counts.values());
    const {options,top}=p.forecast;
    reachable+=Math.max(0,...options.map(v=>counts.get(v)??0));
    first+=counts.get(top)??0;
  }
  const n=rows.length;
  assert(first<=reachable&&reachable<=ceiling&&ceiling<=n);
  return {readings:n,groups:groups.size,repeated,incompatible,collisions,ceiling,reachable,first,
    indistinguishable:n-ceiling,missing:ceiling-reachable,ranking:reachable-first};
}

export function prepareSamples(sizes=[2,3,4,5,6,7,8]){
  if(sizes.length<2||new Set(sizes).size!==sizes.length)throw Error('At least two distinct scales are required');
  const readings=[];
  for(const [at,size]of sizes.entries()){
    const all=measurements(size),other=sizes[at===sizes.length-1?at-1:at+1];
    for(const axis of questions){
      const index=indexExperiments(all.filter(t=>t.axis!==axis));
      const known=new Map(),second=new Map();
      for(const row of all)if(row.axis===axis)for(const {field,series,nominal}of row.channels){
        if(nominal)continue;
        const shifted=series.map(v=>1000000+3*v);
        for(const cell of cells){
          const values=shifted.map((v,k)=>cell===k?null:v),seen=values.filter(v=>v!=null);
          if(new Set(seen).size<=1)continue;
          // The published U309a case key includes the omitted source family,
          // which fixes the index available at test time, and exact readings.
          const mask=encode([size,axis,cell,...seen]);
          if(!known.has(mask)){
            const answers=transfer(index,values,cell);
            const options=rankMeasurements(answers,values,cell).map(t=>t.value);
            if(!options.length)options.push(elementary(values,cell).simple);
            known.set(mask,{options,top:options[0]});
          }
          const k=row.index*4+cell;
          if(!second.has(k))second.set(k,[witness(axis,row.index,size,cell),witness(axis,row.index,other,cell)]);
          const [companions,contrast]=second.get(k);
          const target=shifted[cell];
          readings.push({mask,forecast:known.get(mask),field,companions,contrast,target,novel:!seen.includes(target)});
        }
      }
    }
  }
  return readings;
}

export function audit(rows){
  const splits={numeric:()=>[],channel:r=>[r.field],related:r=>[r.field,r.companions],
    scale:r=>[r.field,r.companions,r.contrast]};
  const describe=pool=>Object.fromEntries(Object.entries(splits).map(([k,f])=>[k,estimate(pool,f)]));
  const all=describe(rows),novel=describe(rows.filter(t=>t.novel));
  for(const series of [all,novel]){
    let prior;
    for(const t of Object.values(series)){
      if(prior)assert(t.ceiling>=prior.ceiling&&t.reachable>=prior.reachable&&t.first===prior.first);
      assert.equal(t.readings-t.first,t.indistinguishable+t.missing+t.ranking);
      prior=t;
    }
  }
  return {all,novel};
}
if(import.meta.main){
  const [op,tag]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-ambiguity.json.gz',report=audit(prepareSamples());
  const frozen=read(evidence+'U309a-frames.json.gz'),control=frozen.results[0];
  const main=report.all.numeric,fresh=report.novel.numeric;
  assert.deepEqual([main.readings,main.groups,main.first,fresh.readings,fresh.first],
    [control.pairs,frozen.queries,control.first,control.novel,control.newFirst]);
  if(op==='--save')save(path,report);
  else {assert.equal(op,'--check');assert.equal(digest(read(path)),digest(report))}
  for(const r of [report.all,report.novel])
    for(const [k,t]of Object.entries(r))console.log(k,t.readings,t.groups,t.incompatible,t.ceiling,t.first,t.indistinguishable,t.missing,t.ranking);
}
