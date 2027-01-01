// The historical pilot still acts alone. Store the forecast made at
// commit before recording any part of the following public observation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {observe} from './watch-intact.mjs';
import {digest} from './harness.mjs';
import {intact} from './intact-seals.mjs';
import {runAdmissions} from './open-batches.mjs';
import {detached} from './detached-model.mjs';
import {recorder} from './role-shadow.mjs';
import {policies} from './mobile-trials.mjs';

export const settings={...policies.model,roles:{mode:'passive'}};
export function watch(create){
  const tape=[];
  const make=options=>{
    const actor=create(options);
    let entry;
    return {...actor,consider(x){
      const choice=actor.consider(x);
      const {proof:p}=actor.trace();
      tape.push(entry={image:digest(x),offers:p.plans,
        align:p.requests.filter(t=>t.rel==='mobility').map(t=>t.missing.length)});
      return choice;
    },commit(x){
      const receipt=actor.commit(x);
      const forecast=receipt.forecasts.find(t=>t.change==='pooled-contact');
      if(forecast)Object.assign(entry,{forecast,command:x.command,prior:digest([entry.image,x.command,forecast])});
      return receipt;
    },receive(x){
      const result=actor.receive(x);
      if(entry.forecast){
        assert.equal(entry.prior,digest([entry.image,entry.command,entry.forecast]));
        entry.after=result.reads.find(t=>t.relation==='mobility');
      }
      return result;
    }};
  };
  const {learner,report}=recorder(make,settings);
  return {learner,report(){
    const result=report();
    assert.deepEqual(result.events.flatMap(t=>t.image?[t.image]:[]),tape.map(t=>t.image));
    result.data.receipts=digest(tape);
    return {...result,tape};
  }};
}
export async function exercise(arm,code){
  assert.equal(arm,'watch');
  const {createCommon,receipt}=await detached('reachable');
  const result=await observe(code,()=>watch(createCommon));
  assert(Object.values(result.tests).every(Boolean),JSON.stringify(result.tests));
  assert.equal(result.counts.offered,0);
  return {...result,linkage:digest(receipt)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,['watch'],exercise,{intact,settings,linkage:digest((await detached('reachable')).receipt)});
