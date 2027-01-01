// F8. Eligibility frozen in a passive experiment. The flight of K
// is recomputed every time. No decisions are acquired from a replay.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {runAdmissions} from './open-batches.mjs';
import {rescue} from './rescue.mjs';
import {snapshot} from './role-relay.mjs';
import {isolate} from './handover-probe.mjs';
import {delegated} from './recall-rescue.mjs';
import {detached} from './detached-model.mjs';
import {asset as previous} from './access-disclosures-verdict.mjs';
import {plan} from './motion-disclosures.mjs';
import {annotate,strip} from './access-disclosures.mjs';
import {digest,read} from './harness.mjs';

export const codes=['SS02'];
export const arms=['joint','material','passage','marks','silent','direct'];
export const settings={arms,codes,source:'U790b',policy:plan.model,clock:'restart',authority:'latch-on-first-decline'};
function priorOnly(k,audit,direct){
  const observed=annotate(k,audit,direct);
  let active=true;
  return Object.freeze({...k,
    consider(x){
      if(!active)return k.consider(x);
      const result=observed.consider(x);
      if(!result)active=false;
      return result;
    },
    receive(x){return (active?observed:k).receive(x)},
    boundary(x){return (active?observed:k).boundary(x)}
  });
}
let archive;
export async function execute(arm,code){
  assert(arms.includes(arm)&&codes.includes(code));
  const observations=[];
  function acquire(){
    const prior=snapshot(),audit=[];
    observations.push(audit);
    return {...prior,claims(){
      const base=prior.claims(),v=audit.at(-1);
      return {...base,...v?.kind==='decline'&&{relation:v.relation}};
    }};
  }
  const row=await rescue(code,{acquire,
    module:async()=>{
      const {createCommon,receipt}=await detached('surface-inquiry');
      return {receipt,createCommon:()=>priorOnly(createCommon(plan.model),observations.at(-1),arm==='direct')};
    },
    async resume(examples,held,budgets,start,advance){
      assert.deepEqual(held,[]);
      const offer=observations[0].at(-1);
      assert.equal(offer.kind,'decline');
      if(!offer.relation)return delegated(examples,held,budgets,start,advance,false);
      const access={style:arm==='direct'?'joint':arm,message:offer.relation};
      const agent=await isolate(examples,{allow:false,values:[]},undefined,undefined,access);
      return delegated(examples,held,budgets,start,advance,false,undefined,{agent,intervention:'retain'});
    },
    reference(key){
      // Reference data follow the play, withdrawal and replay.
      archive??=read(previous);
      const item=archive.items.find(t=>t.origin.code===key);
      assert.equal(item.seal,digest(item.result));
      assert.equal(observations.length,2);
      for(const audit of observations)assert.deepEqual(strip(audit),strip(item.result.audit));
      return item.result;
    }
  });
  return {...row,acquisition:observations[0]};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings,undefined,codes);
}