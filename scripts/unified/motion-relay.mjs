// F6 diagnostic. Eligibility comes only from a preceding passive
// availability study. No outcome is used for selection. A fresh K
// controller is responsible for the entire autonomous prefix.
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
import {acceptMotion} from '../../src/gsa/knowledge/common/motion-message.mjs';

export const arms=['retained','vetoed','simple','direct'];
export const codes=['SS02','SS04','SS05','SS09'];
export const settings={arms,codes,prefix:'U786b',clock:'restart',policy:plan.model,
  pledge:'only-previously-separated-correspondences',authority:'latch-on-first-decline'};
let archive;
export async function execute(arm,code){
  assert(arms.includes(arm));
  let offered;
  function acquire(){
    const prior=snapshot();
    let value;
    return {
      onDecline(k){
        prior.onDecline(k);
        value=acceptMotion(k.transferable());
        offered=value;
      },
      release:prior.release,
      claims:()=>value?{...prior.claims(),motion:value}:prior.claims()
    };
  }
  const row=await rescue(code,{acquire,
    module:async()=>{
      const {createCommon,receipt}=await detached('surface-inquiry');
      return {receipt,createCommon:()=>createCommon(plan.model)};
    },
    resume:(...args)=>delegated(...args,false,offered?.effects.length?
      {message:offered,style:arm}:undefined),
    reference(key){
      // Only after the live game, shadow observations and native replay.
      archive??=read(earlier);
      const item=archive.items.find(t=>t.origin.code===key);
      assert.equal(item.seal,digest(item.result));
      assert.deepEqual(offered,item.result.announcement?.message);
      return item.result;
    }
  });
  return row;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings,undefined,codes);
}