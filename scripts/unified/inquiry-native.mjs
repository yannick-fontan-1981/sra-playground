// Native counterpart. All 40 admissions and the public interface only.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {arms} from './inquiry-study.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/inquiry.mjs';
import {detached} from './detached-model.mjs';
import {digest} from './harness.mjs';

export async function execute(arm,code){
  assert(Object.hasOwn(arms,arm));
  const {createCommon,receipt}=await detached('inquiry');
  return executeCycle(code,arms[arm],createCommon,createInquiry,digest(receipt));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,Object.keys(arms),execute,
    {arms,linkage:digest((await detached('inquiry')).receipt)});
