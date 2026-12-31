// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/conditioned.mjs';
import {detached} from './detached-model.mjs';

const setting=(options={},extra={})=>({variation:{obligations:true},roles:{mode:'both'},
  access:{anticipate:true,regions:true,selective:true,feasible:true,...options},...extra});
export const policies=Object.freeze({
  model:setting(),late:setting({regions:false,anticipate:false}),guard:setting({anticipate:false}),
  early:setting({regions:false}),reactive:setting({reopen:false}),screen:setting({feasible:false}),
  cold:setting({anticipate:false,feasible:false,selective:false}),full:setting({selective:false}),
  noparts:setting({parts:false}),monitor:setting({monitor:true}),
  direct:setting({},{direct:true}),flat:setting({},{roles:{mode:'both',flat:true}}),
  permuted:setting({},{repeat:true,invert:true,reverseSensors:true,reverseOptions:true}),
  first:setting({},{policy:'first'})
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
