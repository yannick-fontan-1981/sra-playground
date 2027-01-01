import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './projection-verdict.mjs';
import {assess} from './projection-measure.mjs';
import {names,policies} from './attainable-trials.mjs';

export const source='85661ac4eafb942d3d87607d4b1ba651e01f7bff';
export const asset='docs/unified/evidence/U774d-native.json.gz';
export function results(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'prior',factors:['explicit','lazy']});
  const controls={prior:'model',explicit:'silent'};
  const archived=read(previous);
  const reads={};
  for(const {arm,result:r}of batch.items){
    if(controls[arm]){
      const x=archived.items.find(t=>t.arm===controls[arm]&&t.origin.code===r.code);
      assert.equal(digest(x.result.events),digest(r.events));
    }
    const groups=[];
    const verdicts={};
    for(const [i,e]of r.events.entries()){
      const test=assess(e);
      if(test)verdicts[test.verdict]=(verdicts[test.verdict]??0)+1;
      const v=e.reference?.log?.activation;
      if(!v)continue;
      assert(policies[arm].reference.deferred);
      assert(v.opened<=v.submitted&&v.complete<=v.opened&&v.examined<=v.classes);
      if(e.reference.reason!=='hypothesis-limit')assert.equal(v.opened+v.skipped,v.submitted);
      if(policies[arm].reference.allGrades)assert.equal(v.skipped,0);
      groups.push({at:i+1,branches:e.proof.cost.branches,reason:e.reference.reason,...v});
    }
    if(groups.length||Object.keys(verdicts).length)(reads[arm]??={})[r.code]={groups,verdicts};
  }
  return JSON.parse(JSON.stringify({...report,reads}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
