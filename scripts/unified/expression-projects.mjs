// Every arm starts at the ordinary first public observation, never
// a prefix selected by the examiner. Compare K with the same resources.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/expression-inquiry.mjs';
import {detached} from './detached-model.mjs';

import {policies as before} from './secondary-projects.mjs';
const use=(expression={},source=before.model)=>({...source,expression});
export const policies=Object.freeze({
  model:use(),prior:use({disabled:true}),watch:use({noRight:true}),
  existing:use({onlyUnexplained:true}),ungated:use({ungated:true}),whole:use({whole:true}),
  one:use({oneRule:true}),flat:use({flatEvidence:true}),geometry:use({commonContext:true}),
  nopaint:use({noPaint:true}),nocount:use({noCounting:true}),
  noangle:use({noAngular:true}),nopair:use({noPairs:true}),
  first:use({firstAvailable:true}),
  direct:use({},before.direct),permuted:use({},before.permuted)
});
export const names=Object.keys(policies);
export async function execute(arm,code){
  assert(Object.hasOwn(policies,arm));
  const {createCommon,receipt}=await detached('expression-inquiry');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('expression-inquiry')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,{arms:policies,linkage:digest(linkage)});
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}
