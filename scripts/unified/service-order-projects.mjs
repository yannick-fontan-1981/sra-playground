// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as before} from './joint-approach-projects.mjs';
const use=(source=before.model,flags={})=>({...source,surface:{...source.surface,learnOrder:true,...flags}});
const variant=flags=>use(before.model,flags);
export const policies=Object.freeze({
  model:use(),prior:before.model,observe:variant({observeOrder:true}),
  early:variant({priorEvidence:true}),fixed:variant({forcedOrder:true}),plain:variant({plainOrder:true}),
  cargo:variant({onlyCargo:true}),surface:variant({ignorePayment:true}),passage:variant({ignorePassage:true}),
  cache:variant({exactGeometry:true}),flat:variant({flatStudy:true}),forget:variant({forgetStudy:true}),
  direct:use(before.direct),permuted:use(before.permuted)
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
