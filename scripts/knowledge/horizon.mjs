import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {compile,forms} from '../../src/gsa/knowledge/catalog.mjs';
import {samples,fixture,replay} from './replay.mjs';

export function examine(path){
  const cases=samples(path);
  const waiting=structuredClone(forms);
  waiting[1].guards.push('measured');
  const arms={indexed:{},direct:{local:true},wait:{catalog:compile(waiting)},forget:{memory:false}};
  const costs=[],observations=[];
  for(const sample of cases){
    const runs={};
    for(const [key,options] of Object.entries(arms)){
      const times=[];
      runs[key]=replay(sample,key,{horizonTwo:true,...options},times).rows;
      if(key==='indexed')costs.push(...times);
    }
    for(const [i,t] of runs.indexed.entries()){
      const previous=runs.indexed[i-1];
      for(const [k,q] of t.query.readings.entries()){
        const control=key=>runs[key][i].query.readings[k];
        assert.equal(q.reach,control('direct').reach);
        assert(t.query.cost.branches<=32);
        if(!q.reach||!q.samples)continue;
        assert.equal(q.reach,control('wait').reach);
        const without=control('forget').reach;
        const peer=!!previous&&!previous.activated&&q.samples===1&&
          previous.results.some(r=>r.values&&r.reading===q.reading);
        const pair=[q.reach,without];
        const comparable=!pair.includes('budget')&&!!without;
        observations.push({code:sample.audit.code,salt:sample.audit.salt,id:i,peer,
          with:q.reach,without,comparable,changed:comparable&&q.reach!==without,
          feasibility:comparable&&(q.reach==='refused')!==(without==='refused')});
      }
    }
  }
  costs.sort((a,b)=>a-b);
  const summary={history:observations.length,peer:observations.filter(x=>x.peer).length,
    unresolved:observations.filter(x=>!x.comparable).length,changed:observations.filter(x=>x.changed).length,
    feasibility:observations.filter(x=>x.feasibility).length,p95:costs[Math.ceil(.95*costs.length)-1]};
  return {summary,observations};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const path of [fixture,'retainedWait']){
    const {summary,observations}=examine(path);
    console.log(path,summary);
    console.table(observations.filter(x=>x.peer||x.feasibility));
  }
}
