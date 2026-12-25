// Measure the effect of a more permissive reading on the same teachers.
// Separate the changed perception from fitting a new prior to its output.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {collect,converged,fit,report,verify} from './teach-reference.mjs';

const base=evidence+'U108-reference.json.gz';
const key=q=>[q.source,q.site,q.parts.slice().sort((a,b)=>a-b)].join('/');
function delta(a,b){
  const claim=(q,r)=>({c:q.c,first:q.first,all:r.length,closed:r.filter(t=>t.enclosed).length,
    toward:r.filter(converged).length,occupied:r.filter(t=>t.final===0).length,
    stable:r.filter(t=>t.kept).length,structured:r.filter(t=>t.structured).length});
  const added=[],lost=[];
  for(const {code:c}of mentors){
    assert.equal(a[c].hash,b[c].hash);
    for(const [i,x] of a[c].levels.entries()){
      const y=b[c].levels[i];
      assert.equal(x.first,y.first);assert.equal(x.last,y.last);
      const minus=(u,v)=>{
        const left=new Map();
        for(const row of v.claims)left.set(key(row),(left.get(key(row))??0)+1);
        return u.claims.filter(t=>{
          const k=key(t);
          if(!left.get(k))return true;
          left.set(k,left.get(k)-1);
          return false;
        });
      };
      const q={c,first:x.first};
      added.push(claim(q,minus(y,x)));
      lost.push(claim(q,minus(x,y)));
    }
  }
  const total=rows=>({levels:rows.filter(r=>r.all).length,
    games:[...new Set(rows.filter(r=>r.all).map(t=>t.c))],
    ...Object.fromEntries(['all','closed','toward','occupied','stable','structured'].map(k=>[k,sum(rows,r=>r[k])]))});
  return {added:total(added),lost:total(lost),rows:{added,lost}};
}

export function study(folder){
  const old=read(base);
  verify(old);
  const records=Object.fromEntries(mentors.map(m=>[m.code,collect(folder,m,{enclosures:true})]));
  const folds=fit(records);
  const comparison={source:digest(old),records,proof:digest(records),folds,
    fixed:report(records,old.folds),results:report(records,folds),change:delta(old.records,records)};
  return comparison;
}
export function confirm(comparison){
  const old=read(base);
  assert.equal(comparison.source,digest(old));
  verify(comparison);
  assert.deepEqual(comparison.fixed,report(comparison.records,old.folds));
  assert.deepEqual(comparison.change,delta(old.records,comparison.records));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,out]=process.argv.slice(2);
  const result=folder==='--verify'?read(out):study(folder);
  confirm(result);
  if(folder!=='--verify')save(out,result);
  for(const k of ['added','lost'])console.log(k,result.change[k]);
  for(const q of [read(base).results,result.fixed,result.results]){
    const x=q.groups.contrast;
    console.log(x.levels,x.n,x.uniform.top,x.prior.top,x.joint.top);
  }
}
