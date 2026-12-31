// Fixed development controls. Re-use the link receipt from the same
// sealed revision, even when this examiner runs on a later commit.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {report,reproduce} from './exposed-comparison.mjs';
import {paired} from './exposed-verdict.mjs';
import {placements} from './inquiry-study.mjs';
import {scores,archive} from './inquiry-verdict.mjs';
import {confirm,native} from './inquiry-native-verdict.mjs';
import {policies} from './open-preconditions.mjs';

export const path='docs/unified/evidence/U738b-obligations.json.gz';
const names=Object.keys(policies);
const source='07702761a4e1eb05781e28bba6789ff26c3e15d5';
const count=(ts,fn)=>ts.filter(fn).length;
const clean=t=>digest([t.history,t.reason,t.events.map(({elapsed,forms,used,proof,...s})=>s)]);
function contrast(j,x,y){
  const at=x.events.findIndex((e,i)=>e.input!==y.events[i]?.input||
    digest(e.command??null)!==digest(y.events[i].command??null));
  if(at<0){assert.equal(x.history,y.history);return}
  const [before,after]=[x.events[at],y.events[at]];
  assert.equal(before.input,after.input);
  return {j,base:x.base,truth:x.truth,was:x.credit,now:y.credit,at:at+1,
    before:before.command,after:after.command,trace:before.input};
}
export function validate({matrix,runs},full=true){
  const nativeResults=confirm(matrix,{source,names,arms:policies});
  const before=read(native);
  const changedNative=[];
  for(const t of matrix.items){
    const u=before.items.find(r=>r.origin.code===t.origin.code&&r.arm==='model').result;
    if(t.arm==='removed')assert.equal(u.hash,t.result.hash);
    if(t.arm==='model'&&u.hash!==t.result.hash)
      changedNative.push({code:u.code,change:t.result.won-u.won});
  }
  const worlds=Array.from(placements());
  const prev=read(archive).runs.model.rows;
  const t=runs.model.rows,z=runs.removed.rows;
  const deltas=[];
  const values={};
  for(const k of names){
    const a=runs[k];
    assert.equal(a.arm,k);assert.equal(a.source,source);
    assert.deepEqual(a.config,policies[k]);assert.deepEqual(a.receipt,matrix.linkage);
    assert.deepEqual(a.summary,report(a.rows));
    assert.equal(a.rows.length,worlds.length);
    const table=new Map();
    for(const [i,r]of a.rows.entries()){
      const {create,...meta}=worlds[i];
      for(const [name,v]of Object.entries(meta))assert.deepEqual(r[name],v);
      if(k==='removed')assert.equal(clean(r),clean(prev[i]));
      if(k==='direct')assert.equal(clean(r),clean(t[i]));
      if(k==='permuted')assert.equal(r.history,t[i].history);
      if(full)reproduce(create,r);
      for(const e of r.events){
        assert(e.branches<=32);
        const key=digest(e.command??null);
        if(table.has(e.input))assert.equal(table.get(e.input),key);
        else table.set(e.input,key);
      }
    }
    values[k]=scores(a.rows,z);
  }
  for(const [i,r]of t.entries()){
    const d=contrast(i,z[i],r);if(d)deltas.push(d);
  }
  const groups=Object.values(Object.groupBy(t,r=>r.base));
  const efficiency=groups.map(rs=>({id:rs[0].base,won:count(rs,t=>t.credit),bound:rs[0].bound.attainable}));
  for(const r of efficiency)assert(r.won<=r.bound);
  return {nativeResults,changedNative,values,deltas,efficiency,
    versusFirst:paired(prev,t),reached:count(efficiency,x=>x.won===x.bound)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [file=path,prefix,dir]=process.argv.slice(2);
  if(prefix)assert(!existsSync(file));
  const runs=prefix&&Object.fromEntries(names.map(k=>[k,read(prefix+'-'+k+'.json.gz')]));
  const data=prefix?{runs,matrix:{...frozenBatch(dir,names),linkage:runs.model.receipt}}:read(file);
  const verdict=validate(data);
  if(prefix)save(file,{...data,verdict});
  assert.deepEqual(read(file).verdict,JSON.parse(JSON.stringify(verdict)));
  const {nativeResults,changedNative,versusFirst,values,reached}=verdict;
  for(const [k,v]of Object.entries(values))console.log(k,v.won,v.commands,v.branches,v.cuts,
    nativeResults.data[k].all.won,nativeResults.data[k].all.steps);
  console.log('native',changedNative,'changes',versusFirst,'at bound',reached);
}
