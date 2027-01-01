// Evaluate the two properties, their disjunction and the late control
// from whole observed runs. Equality of commands is not authorship.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {arms,settings} from './term-relay.mjs';
import {asset as prefix} from './term-verdict.mjs';
import {compareRelays} from './steering-verdict.mjs';
import {digest,read,save} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';

import {asset as previous} from './secondary-relay-verdict.mjs';

export const source='b58fe8855f430764abdf0fe0ef30930e803dd9bb';
export const asset='docs/unified/evidence/U815b-relay.json.gz';
export function factorial(arms){
  const {guarded:g,single:s,immediate:i,either:m,late:t}=arms;
  assert.equal(m.defer,s.defer&&i.defer);
  const effect=k=>m[k]-s[k]-i[k]+g[k];
  for(const other of [m,s,i,g]){
    const reference=other.defer?g:t;
    for(const key of ['fromK','fromH','gestures','won','delegated'])
      assert.equal(other[key],reference[key]);
  }
  return {credits:effect('won'),author:effect('fromK'),gestures:effect('gestures')};
}
export function results(batch){
  const report=compareRelays(batch,{source,settings,arms,prefix,previous,
    baseline:arm=>arm==='late'?'late':'single',finish(a){
      const {single:s,immediate:i,guarded:g}=a.arms;
      assert.equal(g.defer,a.assessment.contingent);
      assert.equal(s.defer,g.defer&&a.assessment.solo!==true);
      assert.equal(i.defer,g.defer&&!a.assessment.immediate);
      a.interaction=factorial(a.arms);
    }});
  for(const [code,row]of Object.entries(report.audit)){
    const found=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(t=>[t.arm,t.result]));
    for(const [arm,t]of Object.entries(row.arms)){
      const control=found[t.defer?'guarded':'late'],r=found[arm];
      assert.equal(r.hash,control.hash);
      assert.deepEqual(r.decisions,control.decisions);
    }
  }
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [key,{all:s}]of Object.entries(report.stats))
    console.log(key,s.full,s.won,s.modelCredits,s.rescueCredits,s.gestures,s.gains,s.losses,s.branches);
}