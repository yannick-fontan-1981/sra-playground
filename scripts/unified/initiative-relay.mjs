// A prospective authority decision. Keep K and the historical process
// separate. The examiner checks the whole prefix after replay.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {rescue} from './rescue.mjs';
import {snapshot} from './role-relay.mjs';
import {delegated} from './recall-rescue.mjs';
import {detached} from './detached-model.mjs';
import {policies as plan} from './service-order-projects.mjs';
import {asset as earlier} from './service-order-verdict.mjs';
import {conditions,allocate} from '../../src/gsa/knowledge/common/initiative.mjs';

export const arms=['joint','guarded','independent','immediate','late'];
export const settings={arms,prefix:'U795b',clock:'restart',policy:plan.model,
  pledge:'no-transfer',authority:'one-initial-assessment-then-latch-on-first-decline'};
let archive;
export async function execute(arm,code){
  assert(arms.includes(arm));
  return rescue(code,{
    acquire:snapshot,
    enter:project=>allocate(conditions(project),arm),
    module:async()=>{
      const {createCommon,receipt}=await detached('surface-inquiry');
      return {receipt,createCommon:()=>createCommon(plan.model)};
    },
    resume:(...args)=>delegated(...args,false),
    reference(key){
      // Only the post-replay examiner may see the original trajectory.
      archive??=read(earlier).items.filter(t=>t.arm==='model');
      const item=archive.find(t=>t.origin.code===key);
      assert.equal(item.seal,digest(item.result));
      return item.result;
    }
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings);
}
