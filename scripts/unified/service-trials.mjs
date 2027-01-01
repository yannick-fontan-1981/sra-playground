// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/mobile.mjs';
import {detached} from './detached-model.mjs';

import {policies as prior} from './mobile-trials.mjs';
const set=(overrides={},extra={})=>({...prior.model,
  movement:{...prior.model.movement,track:true,inclusive:true,temporal:true,qualify:true,...overrides},...extra});
export const policies={
  model:set(),prior:prior.model,point:set({qualify:false,instant:true}),
  continuous:set({qualify:false}),resting:set({qualify:false,exposure:true}),
  personal:set({qualify:false,personal:true}),anonymous:set({qualify:false,personal:true,track:false}),
  without:set({},{withdraw:['reasoning.deduction.contrapose']}),
  direct:set({},{direct:true}),simple:set({},{policy:'first'}),
  permuted:set({},{repeat:true,invert:true,reverseSensors:true,reverseOptions:true})
};
export const names=Object.keys(policies);
export async function execute(arm,code){
  assert(Object.hasOwn(policies,arm));
  const {createCommon,receipt}=await detached('mobile');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('mobile')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,{arms:policies,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
