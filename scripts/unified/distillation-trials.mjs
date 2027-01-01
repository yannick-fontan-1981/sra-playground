// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/mobile.mjs';
import {detached} from './detached-model.mjs';

import {policies as prior} from './service-trials.mjs';
const set=(correspondence={},options={})=>({...prior.model,correspondence:{audit:true,...correspondence},...options});
const minus=(...without)=>set({},{without});
export const policies=Object.freeze({
  model:set(),original:prior.model,direct:set({},{direct:true}),
  permuted:set({},{repeat:true,invert:true,reverseSensors:true,reverseOptions:true}),
  first:set({},{policy:'first'}),unlinked:set({},{policy:'unlinked'}),
  information:set({},{policy:'information'}),
  arrival:minus('arrival'),trail:minus('persistent-mark'),release:minus('associated-release'),
  arrivalonly:minus('persistent-mark','associated-release'),
  binding:minus('repeat-visible-content'),completion:minus('all-places-occupied'),
  cue:set({},{policy:'uncued'}),pending:set({},{variation:{obligations:false}}),
  pattern:minus('agreement-after-contact'),
  reflection:set({noReflection:true}),translation:set({noTranslation:true}),
  composition:set({noComposition:true}),mask:set({noOcclusion:true}),
  rigid:set({noOcclusion:true,noComposition:true}),induction:set({},{withdraw:['reasoning.induction.mode']})
});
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
