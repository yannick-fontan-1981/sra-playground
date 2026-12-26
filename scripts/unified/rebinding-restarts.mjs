// A stronger offline reference for the reassignment trials. The random
// picker knows which controls remain. A fresh attempt costs a reset.
// A separate optimistic schedule knows the distribution of success at
// each depth for this instance, but still samples every click uniformly.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {budget,census,views} from './inventory-scenes.mjs';
import {designs,conditions} from './rebinding-scenes.mjs';
import {verify} from './rebinding-evaluation.mjs';

// A random prefix of length k first chooses a uniform subset of size k,
// then a uniform order of that subset. Preserve each command's assignment
// when restricting the scene. Census absorbs earlier wins.
export function prefix(t){
  const n=t.controls.length;
  assert(n>=1&&n<=8);
  const sums=Array(n+1).fill(0),counts=Array(n+1).fill(0);
  for(let mask=0;mask<1<<n;mask++){
    const keep=(_,i)=>mask&(1<<i);
    const controls=t.controls.filter(keep),assignment=t.assignment?.filter(keep);
    const {probability}=census({...t,controls,assignment},'cyclic');
    sums[controls.length]+=probability;
    counts[controls.length]++;
  }
  return sums.map((s,k)=>s/counts[k]);
}
export function restarts(cdf,left){
  assert(Number.isInteger(left)&&left>=0&&cdf.length>1&&cdf[0]===0);
  assert(cdf.every((p,i)=>p>=0&&p<=1&&(!i||cdf[i-1]<=p+1e-9)));
  const exhausted=[0],optimistic=[0];
  for(let b=1;b<=left;b++){
    const value=(k,series)=>cdf[k]+(1-cdf[k])*(series[b-k-1]??0);
    const n=Math.min(b,cdf.length-1);
    exhausted.push(value(n,exhausted));
    optimistic.push(Math.max(...Array.from({length:n},(_,i)=>value(i+1,optimistic))));
  }
  return {single:cdf[Math.min(left,cdf.length-1)],exhausted:exhausted[left],optimistic:optimistic[left]};
}
export function assess(data){
  verify(data);
  const rows=[];
  for(const {seed} of data.samples)for(const {condition,t,probability} of designs(seed)){
    const cdf=prefix(t);
    assert(Math.abs(cdf.at(-1)-probability)<1e-9);
    rows.push({seed,condition,cdf,...restarts(cdf,budget)});
  }
  const expected={};
  for(const key of conditions){
    const tests=rows.filter(r=>r.condition===key);
    const total=k=>tests.reduce((n,r)=>n+r[k],0)*views.length;
    expected[key]={trials:tests.length*views.length,single:total('single'),
      exhausted:total('exhausted'),optimistic:total('optimistic')};
    assert(Math.abs(expected[key].single-data.summary[key].uniform)<1e-8);
  }
  return {trial:digest(data),budget,expected,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,out]=process.argv.slice(2);
  const result=assess(read(input));
  if(out)save(out,result);
  console.log(result.expected);
}
