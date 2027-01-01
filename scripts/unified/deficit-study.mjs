// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as before} from './term-study.mjs';
const use=(terms={},responseWindow='contrast',source=before.model)=>({...source,
  ...responseWindow&&{responseWindow},terms:{deficits:true,...terms}});
export const policies=Object.freeze({
  model:use(),prior:before.model,
  timing:{...before.model,responseWindow:'contrast'},imagined:use({},null),
  passive:use({observeDeficit:true}),simple:use({},'repeat'),
  first:use({firstDeficit:true}),pool:use({anySource:true}),
  rigid:use({rigid:true}),memory:use({forget:true}),
  direct:use({},'contrast',before.direct),permuted:use({},'contrast',before.permuted)
});
export const names=Object.keys(policies);
export async function execute(arm,code,set=policies){
  assert(Object.hasOwn(set,arm));
  const {createCommon,receipt}=await detached('term-inquiry');
  return executeCycle(code,set[arm],createCommon,createInquiry,digest(receipt));
}
export async function runStudy(url,set){
  const names=Object.keys(set);
  const linkage=(await detached('term-inquiry')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(url,names,(arm,code)=>execute(arm,code,set),{arms:set,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
