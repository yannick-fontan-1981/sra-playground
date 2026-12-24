// Extra controls are pure deletions and a polarity control on data that
// already passed the exclusion. They do not grant any additional donor.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { evidence, save, read, digest } from './harness.mjs';
import { slices } from './restrict.mjs';
import { packet } from './heritage.mjs';

const tree='gsa/relational-sources.json';
const compose=([p])=>p.split('/')[0]==='compose'&&p.split('/')[1]==='C28';
const entries=x=>x[tree].records;
export function subset(name,code){
  assert(slices.includes(name));
  const complete=packet('filtered',code),empty=packet('isolated',code);
  const only=name.endsWith('only')||name.startsWith('reverse');
  const all=entries(complete);
  const select={
    treeminus:()=>false,treeonly:()=>true,
    compositionminus:r=>!compose(r),compositiononly:compose,reversecomposition:compose,
  }[name];
  const records=all.filter(select).map(([p,g,yes,no,unknown])=>
    name==='reversecomposition'?[p,g,no,yes,unknown]:[p,g,yes,no,unknown]);
  return {...(only?empty:complete),[tree]:{records}};
}
export function withdrawals(){
  const {summaries}=read(evidence+'U56-separation.json');
  return summaries.map(({test})=>{
    const arms={},code=test[0];
    for(const name of slices){
      const data=subset(name,code);
      arms[name]={digest:digest(data),n:entries(data).length};
    }
    assert.equal(arms.treeonly.n,arms.compositiononly.n+arms.compositionminus.n);
    assert.equal(arms.treeminus.n,0);
    return {test,arms};
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const out=evidence+'U56-withdrawals.json',rows=withdrawals();
  if(process.argv.includes('--write'))save(out,rows);
  assert.deepEqual(read(out),rows);
  for(const r of rows)console.log(r.test.length,r.arms.treeonly.n,r.arms.compositiononly.n);
}
