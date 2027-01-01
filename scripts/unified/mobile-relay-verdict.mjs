import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {arms,pairs,settings} from './mobile-relay.mjs';
import {evaluate} from './role-relay-verdict.mjs';
import {asset as previous} from './scope-relay-verdict.mjs';
import {asset as live} from './mobile-verdict.mjs';
import {read,save} from './harness.mjs';
import {divergence} from './reconstruction-verdict.mjs';

export const source='003c42cbaec42072a6d1ab55684a958d3edb4ca8';
export const asset='docs/unified/evidence/U761c-relay.json.gz';
export function results(batch){
  const report=evaluate(batch,{arms,pairs,source,live,settings});
  const base=read(previous).items;
  for(const [code,x]of Object.entries(report.audit)){
    const old=base.find(t=>t.arm==='model'&&t.origin.code===code).result;
    x.prior={};
    for(const arm of arms){
      const row=batch.items.find(t=>t.arm===arm&&t.origin.code===code).result;
      const diff=divergence(row,old);
      if(diff)x.prior[arm]={...diff,changeInModel:row.modelCredits-old.modelCredits,
        changeInHelp:row.delegatedCredits-old.delegatedCredits};
    }
  }
  return JSON.parse(JSON.stringify(report));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,{all:t}]of Object.entries(report.stats))console.log(arm,t.full,t.won,t.modelLevels,t.tailLevels,
    t.modelSteps,t.tailSteps,t.steps,t.lost,t.released,t.used,t.peakBranches);
}
