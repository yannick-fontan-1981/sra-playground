// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/conditioned.mjs';
import {detached} from './detached-model.mjs';

const setting=(options={},other={})=>({variation:{obligations:true},roles:{mode:'both',preserve:'earlier'},
  access:{anticipate:true,regions:true,selective:true,feasible:true,
    distributed:true,bind:true,inverse:true,scoped:true,cover:true,...options},...other});
export const policies=Object.freeze({
  model:setting(),base:setting({scoped:false,cover:false}),local:setting({cover:false}),cover:setting({scoped:false}),
  simple:setting({group:false,scoped:false}),bare:setting({group:false,infer:false,scoped:false}),
  single:setting({inverse:false}),illustration:setting({parts:false}),late:setting({anticipate:false}),
  direct:setting({},{direct:true}),flat:setting({},{roles:{mode:'both',flat:true,preserve:'earlier'}}),
  permuted:setting({},{repeat:true,invert:true,reverseSensors:true,reverseOptions:true}),
  first:setting({},{policy:'first'}),nohistory:setting({},{roles:{mode:'forget'}})
});
export const names=Object.keys(policies);
export async function execute(arm,code){
  assert(Object.hasOwn(policies,arm));
  const {createCommon,receipt}=await detached('conditioned');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('conditioned')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,{arms:policies,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
