// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/conditioned.mjs';
import {detached} from './detached-model.mjs';

import {policies as scoped} from './scope-trials.mjs';
const set=access=>({...scoped.model,access:{...scoped.model.access,...access}});
const model=set({bypass:true,protect:true});
export const policies={
  model,without:scoped.model,protect:set({protect:true}),bypass:set({bypass:true}),
  single:scoped.single,base:scoped.base,
  simple:set({protect:true,bypass:true,group:false,scoped:false}),
  first:{...model,policy:'first'},direct:{...model,direct:true},
  permuted:{...model,repeat:true,invert:true,reverseSensors:true,reverseOptions:true}
};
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
