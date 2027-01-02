// Examiner of a counterfactual withdrawal within the same agent only.
import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence} from './admissions.mjs';
import {withdrawal,read,replay,evaluate} from './family-results.mjs';
import * as rescue from './family-rescue.mjs';
export const config={...rescue,source:'6bc83674b44465d0499c8a5cd75a01ea9f17c65a',
  file:evidence+'U941b-rescue.json.gz'};

export function check(data,prior){
  const earlier=evaluate(prior);
  assert.deepEqual(JSON.parse(JSON.stringify(earlier)),prior.report);
  const lookup=(b,code,key)=>b.items[b.manifest.plan.findIndex(t=>t.code===code&&t.arm===key)].result;
  const checks=[];
  for(const code of rescue.cohort){
    for(const arm of ['keep','joint']){
      const a=lookup(prior,code,arm),b=lookup(data,code,arm);
      for(const k of ['opening','proof','cost','hash','steps','won','receipts'])assert.deepEqual(a[k],b[k]);
    }
    const previous=earlier.reports[code].byArm;
    const original=lookup(prior,code,'keep');
    for(const arm of ['spatial','courses','carry']){
      const r=lookup(data,code,arm);
      const lost=previous[arm].delta;
      const names=r.H.withdrawal.altered;
      assert.equal(names.length,7);assert(!names.includes(arm));
      const restored=r.won-original.won;
      const same=original.hash===r.hash;
      if(same)assert.deepEqual(original.steps,r.steps);
      const sameReceipts=data.report.reports[code].byArm[arm].sameReceipts;
      checks.push({code,arm,lost,restored,same,sameReceipts});
    }
  }
  return checks;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  replay(config,process.argv[2]==='--write');
  const list=check(read(config.file),read(withdrawal.file));
  for(const row of list)console.log(row.code,row.arm,row.lost,row.restored,row.same,row.sameReceipts);
}
