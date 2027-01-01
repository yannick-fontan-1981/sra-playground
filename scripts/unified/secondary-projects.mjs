// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as before} from './activation-projects.mjs';
const use=(flags={},source=before.model)=>({...source,surface:{...source.surface,...flags}});
const indirect={indirect:true},all={...indirect,compound:true,remote:true};
const variant=flags=>use({...all,...flags});
export const policies=Object.freeze({
  model:variant({}),prior:before.model,indirect:use(indirect),
  compound:use({...indirect,compound:true}),remote:use({...indirect,remote:true}),
  record:variant({observeCompound:true}),
  nobinding:variant({noBinding:true}),
  nodiscovery:variant({noDiscovery:true}),
  nopreparation:variant({noPreparation:true}),
  withouttrain:variant({withoutTrain:true}),
  withoutswitch:variant({withoutSwitch:true}),
  withoutassembly:variant({withoutAssembly:true}),
  withoutcause:variant({withoutCause:true}),
  plaincause:variant({plainCause:true}),
  ignorebank:variant({ignoreBank:true}),
  ignorecolumn:variant({ignoreColumn:true}),
  ignorerun:variant({ignoreRun:true}),
  ignorereuse:variant({ignoreReuse:true}),
  broad:variant({uncut:true}),immediate:variant({preferSample:true,noDiscovery:true}),
  fallback:variant({afterOrdinary:true}),
  direct:use(all,before.direct),permuted:use(all,before.permuted)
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
