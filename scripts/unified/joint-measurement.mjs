// A measurement can require several public fields to separate one pair of roles.
// The controls share the same observations, admissible commands and logical limits.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save} from './harness.mjs';
import {summarize} from './project-comparison.mjs';

const comparisons=['T4','joint','directJoint'];
const withdrawals=['noProvision','noOperation'];
export const groups={
  native:[...comparisons,...withdrawals],
  views:[...comparisons,'alone','noPosition','noTrace',...withdrawals],
  extended:comparisons
};

export function joinMeasurements(set,root){
  const definitions=Object.fromEntries(groups[set].map(k=>[k,{root}]));
  const record=summarize('joint-measurement',set,definitions,['T4','joint']);
  const suffix={native:'b',views:'c',extended:'d'}[set];
  const {arms:{T4}}=read('docs/unified/evidence/U650'+suffix+'-projects.json.gz');
  for(const [i,t] of record.arms.T4.records.entries()){
    const r=T4.records[i];
    assert.deepEqual([t.code,t.view,t.opening,t.hash],[r.code,r.view,r.opening,r.hash]);
  }
  assert.equal(new Set(Object.values(record.sources)).size,1);
  return record;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,set,output]=process.argv.slice(2);
  assert(Object.hasOwn(groups,set)&&output&&!existsSync(output));
  const record=joinMeasurements(set,root);
  for(const {a,b,lost,gained,differences}of record.pairs){
    const actual=differences.filter(x=>!x.equal);
    console.log(a,b,lost,gained,actual.length,actual.reduce((s,x)=>s+x.steps,0));
  }
  save(output,record);
}
