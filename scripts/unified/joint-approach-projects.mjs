// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as before} from './prerequisite-projects.mjs';
const use=(source=before.model,flags={})=>({...source,surface:{...source.surface,jointSupply:true,...flags}});
export const policies=Object.freeze({
  model:use(),prior:before.model,pass:use(before.model,{sharedMarks:true}),
  free:use(before.model,{omitEntry:true}),both:use(before.model,{sharedMarks:true,omitEntry:true}),
  borrow:use(before.model,{lendHolders:true}),initial:use(before.model,{firstMatch:true}),
  dry:use(before.model,{noDryAssignment:true}),straight:use(before.model,{omitTurns:true}),
  direct:use(before.direct),first:use(before.first),permuted:use(before.permuted)
});
export const names=Object.keys(policies);
export async function execute(arm,code){
  assert(Object.hasOwn(policies,arm));
  const {createCommon,receipt}=await detached('surface-inquiry');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('surface-inquiry')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,{arms:policies,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
