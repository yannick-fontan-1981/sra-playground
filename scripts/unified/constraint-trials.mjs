// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/constraint-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as prior} from './service-trials.mjs';
const set=(reference={},extra={})=>({...prior.model,reference,...extra});
export const policies=Object.freeze({
  model:set(),prior:set({disabled:true}),
  permuted:set({},{repeat:true,invert:true,reverseSensors:true,reverseOptions:true}),
  direct:set({},{direct:true}),first:set({},{policy:'first'}),unlinked:set({},{policy:'unlinked'}),
  cold:set({cold:true}),read:set({unlinked:true}),choice:set({noRight:true}),
  absolute:set({absolute:true}),relative:set({relative:true}),reverse:set({reverseMeaning:true}),
  local:set({local:true}),scale:set({noScale:true}),symbol:set({noToken:true}),pooled:set({pooled:true}),
  descent:set({descent:true}),rebuild:set({rebuild:true}),unreserved:set({unreserved:true}),
  together:set({unreserved:true,rebuild:true})
});
export const names=Object.keys(policies);
export async function execute(arm,code){
  assert(Object.hasOwn(policies,arm));
  const {createCommon,receipt}=await detached('constraint-inquiry');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('constraint-inquiry')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,{arms:policies,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
