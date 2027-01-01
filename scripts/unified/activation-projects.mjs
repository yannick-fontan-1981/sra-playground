// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as before} from './service-order-projects.mjs';
const use=(flags={},source=before.model)=>({...source,surface:{...source.surface,...flags}});
const contact={reconsider:true},cause={activateCuts:true,marginal:true};
const both={...contact,...cause};
const variant=flags=>use({...both,...flags});
export const policies=Object.freeze({
  model:variant({}),prior:before.model,contact:use(contact),activation:use(cause),
  watch:variant({observeMissing:true}),complete:variant({noMilestone:true}),
  early:variant({earlyMilestone:true}),transient:variant({transientHolders:true}),
  unsupported:use({...cause,checkMissing:true}),immediate:use({...cause,preferSample:true}),
  cut:variant({omitMarginal:true}),adjacent:variant({localGate:true}),all:variant({uncut:true}),
  distance:variant({omitOccupancy:true}),occupancy:variant({omitApproach:true}),
  breadth:variant({omitOccupancy:true,omitApproach:true}),
  direct:use(both,before.direct),permuted:use(both,before.permuted)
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
