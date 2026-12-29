import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {evaluate,arms} from './effect-families.mjs';
import {sources} from './role-neighbors.mjs';
import {read,save} from './harness.mjs';

const test=(...names)=>[false,'value',2,names];
export const strategies={
  prior:arms.prior,
  active:arms.active,
  retain:test('child','base'),
  nearby:test('child','close','base'),
  transfer:test('child','direct','base'),
  all:test('child','direct','close','base'),
  prefer:test('close','child','base')
};
export function comparison(){
  const {cases,cohorts}=sources();
  const report=evaluate(cases,cohorts,strategies);
  const previous=read('docs/unified/evidence/U388f-effects.json');
  for(const k of ['prior','active'])assert.deepEqual(report.byArm[k],previous.byArm[k]);
  for(const row of report.rows)for(const [k,arm]of Object.entries(row.arms)){
    if(k!=='prior')assert.equal(arm.paid,row.arms.active.paid);
  }
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=comparison();
  save(process.argv[2],r);
  for(const [key,t]of Object.entries(r.byArm))console.log(key,t.right,t.wrong,t.undecided,t.balance);
}
