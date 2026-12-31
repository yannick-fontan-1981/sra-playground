// Native K after passive verification. The experiment menu never
// receives a code or choice from a prior episode.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/episode.mjs';
import {detached} from './detached-model.mjs';

const branch=(mode,other={},extra={})=>({
  roles:{mode,...extra},variation:{obligations:true},...other
});
export const policies=Object.freeze({
  model:branch('both'),bearer:branch('bearer'),receiver:branch('receiver'),
  withheld:branch('withheld'),fresh:branch('forget'),one:branch('both',{},{minimum:1}),
  direct:branch('both',{direct:true}),flat:branch('both',{},{flat:true}),
  permuted:branch('both',{invert:true,repeat:true,reverseOptions:true,reverseSensors:true}),
  first:branch('both',{policy:'first'}),early:branch('both',{policy:'early'}),
  uncued:branch('both',{policy:'uncued'}),unlinked:branch('both',{policy:'unlinked'}),
  silent:branch('both',{variation:{question:false,obligations:true}})
});
export const names=Object.keys(policies);
export async function execute(arm,code){
  assert(Object.hasOwn(policies,arm));
  const {createCommon,receipt}=await detached('episode');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('episode')).receipt;
  const prior=read('docs/unified/evidence/U748b-passive.json.gz');
  assert.equal(prior.items.length,40);
  // Examiner verifies equivalence only. No trace is used by the policy.
  for(const t of prior.items){
    assert(Object.values(t.result.tests).every(Boolean));
    assert.equal(t.result.linkage,digest(linkage));
  }
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,{arms:policies,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
