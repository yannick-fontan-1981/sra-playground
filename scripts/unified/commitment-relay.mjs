// Do we forfeit information when we start a contingent task and let
// another agent discover its premises only after the first failure?
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {rescue} from './rescue.mjs';
import {snapshot} from './role-relay.mjs';
import {delegated} from './recall-rescue.mjs';
import {detached} from './detached-model.mjs';
import {plan} from './motion-disclosures.mjs';
import {asset as earlier} from './motion-disclosures-verdict.mjs';
import {openingWindow,responsibility} from '../../src/gsa/knowledge/common/commitment-window.mjs';

export const arms=['guarded','cautious','permissive'];
export const settings={arms,prefix:'U786b',clock:'restart',policy:plan.model,
  pledge:'no-transfer',authority:'one-initial-assessment-then-latch-on-first-decline'};
let archive;
export async function execute(arm,code){
  assert(arms.includes(arm));
  return rescue(code,{
    acquire:snapshot,
    enter:project=>responsibility(openingWindow(project),arm),
    module:async()=>{
      const {createCommon,receipt}=await detached('surface-inquiry');
      return {receipt,createCommon:()=>createCommon(plan.model)};
    },
    resume:(...args)=>delegated(...args,false),
    reference(key){
      // Only the post-replay examiner may see the original trajectory.
      archive??=read(earlier);
      const item=archive.items.find(t=>t.origin.code===key&&t.arm==='model');
      assert.equal(item.seal,digest(item.result));
      return item.result;
    }
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings);
}
