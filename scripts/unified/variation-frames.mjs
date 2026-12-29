import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {questions} from '../../src/gsa/factors/variations/collection.mjs';
import {measurements,indexExperiments} from '../../src/gsa/factors/variations/analogy.mjs';
import {expandFrames,gradeFrames,describeFrames,frameCounts} from '../../src/gsa/factors/contrast-frames.mjs';

// Use exactly the U305a cases. All scale variants of the target question
// are absent, including when we query a table at another scale.
export function verify(rows){
  const [base]=rows;
  for(const r of rows){
    assert.equal(r.first-base.first,r.gain-r.loss);
    assert.equal(r.covered-base.covered,r.added);
    assert.equal(r.available-base.available,r.newAdded);
    assert.equal(r.novel,base.novel);
    assert.equal(r.pairs,base.pairs);
    assert(r.covered<=r.pairs&&r.available<=r.novel);
  }
}
export function replayFrames(sizes=[2,3,4,5,6,7,8]){
  const sets=new Map(sizes.map(n=>[n,measurements(n)]));
  const stats=frameCounts();
  let queries=0;
  for(const axis of questions){
    const tables=new Map(sizes.map(n=>[n,indexExperiments(sets.get(n).filter(r=>r.axis!==axis))]));
    for(const size of sizes){
      const cases=new Map();
      for(const row of sets.get(size))if(row.axis===axis)for(const {nominal,series}of row.channels){
        if(nominal)continue;
        const shifted=series.map(v=>1000000+3*v);
        for(let cell=0;cell<4;cell++){
          const values=shifted.map((v,k)=>k===cell?null:v),key=[cell,...values].join(':');
          if(new Set(values.filter(x=>x!=null)).size<=1)continue;
          if(!cases.has(key))cases.set(key,{cell,values,targets:new Map()});
          const {targets}=cases.get(key);
          targets.set(shifted[cell],1+(targets.get(shifted[cell])??0));
        }
      }
      for(const {values,cell,targets}of cases.values()){
        const prepared=expandFrames(n=>tables.get(n),size,values,cell,Infinity,sizes);
        queries++;
        for(const [actual,count]of targets)gradeFrames(stats,prepared,actual,count);
      }
    }
  }
  const results=describeFrames(stats);
  verify(results);
  return {queries,sizes,results};
}
if(import.meta.main){
  const [op,tag]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-frames.json.gz',r=replayFrames();
  const {curve,queries}=read(evidence+'U305a-richness.json.gz');
  const old=curve.at(-1),a=r.results[0];
  assert.equal(queries,r.queries);
  assert.deepEqual([a.pairs,a.novel,a.covered,a.first,a.available,a.newFirst],
    [old.pairs,old.newCases,old.covered,old.first,old.newCovered,old.newFirst]);
  if(op==='--save')save(path,r);
  else {assert.equal(op,'--check');assert.equal(digest(r),digest(read(path)))}
  console.table(r.results);
}
