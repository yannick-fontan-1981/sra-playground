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
import {policies as plan} from './activation-projects.mjs';
import {asset as earlier} from './activation-verdict.mjs';
import {steering,accept} from '../../src/gsa/knowledge/common/steering.mjs';

export const arms=['single','near','independent','joint','guarded','late'];
export const settings={arms,prefix:'U806b',clock:'restart',policy:plan.model,
  pledge:'no-transfer',authority:'one-initial-assessment-then-latch-on-first-decline'};
// The caller fixes the isolated version before any opening. The
// reference remains closed until the post-replay checks in rescue.
export function steeringTrial(menu,policy,archivePath,entry='surface-inquiry'){
  assert(['surface-inquiry','term-inquiry'].includes(entry));
  let archive;
  return async function execute(arm,code){
    assert(menu.includes(arm));
    return rescue(code,{
      acquire:snapshot,
      enter:project=>accept(steering(project),arm),
      module:async()=>{
        const {createCommon,receipt}=await detached(entry);
        return {receipt,createCommon:()=>createCommon(policy)};
      },
      resume:(...args)=>delegated(...args,false),
      reference(key){
        // Only the post-replay examiner may see the original trajectory.
        archive??=read(archivePath).items.filter(t=>t.arm==='model');
        const item=archive.find(t=>t.origin.code===key);
        assert.equal(item.seal,digest(item.result));
        return item.result;
      }
    });
  };
}
export const execute=steeringTrial(arms,plan.model,earlier);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings);
}
