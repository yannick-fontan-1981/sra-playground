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
const set=(reference={},extra={})=>({...prior.model,reference:{contrast:true,...reference},...extra});
const first={policy:'first'};
export const policies=Object.freeze({
  model:set(),prior:set({contrast:false}),direct:set({},{direct:true}),
  permuted:set({},{invert:true,repeat:true,reverseSensors:true,reverseOptions:true}),
  first:set({},first),early:set({contrast:false},first),
  drop:set({discard:true},first),ranked:set({discard:true}),
  unlinked:set({},{policy:'unlinked'}),neutral:set({discard:true},{policy:'unlinked'}),
  silent:set({silent:true}),silentfirst:set({silent:true},first),
  silentdrop:set({silent:true,discard:true},first),
  relative:set({relative:true},first)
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
