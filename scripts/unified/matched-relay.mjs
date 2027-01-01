// Observe only actions independently nominated by the prospective
// recipient. No archived move, future image, or name enters that process.
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {snapshot} from './role-relay.mjs';
import {delegated} from './recall-rescue.mjs';
import {isolate,publicBoard} from './handover-probe.mjs';
import {rescue,observationSeal} from './rescue.mjs';
import {detached} from './detached-model.mjs';
import {plan} from './motion-disclosures.mjs';
import {asset as earlier} from './motion-disclosures-verdict.mjs';
import {codes} from './motion-relay.mjs';

export const profiles={
  keep:{intervention:'retain'},
  erase:{intervention:'fresh'}
};
export const arms=Object.keys(profiles);
export const settings={arms,codes,prefix:'U786b',profiles,clock:'restart',policy:plan.model,
  pledge:'discard-on-any-disagreement',authority:'latch-on-first-decline'};

export async function match(agent,records){
  const observations=[];
  let enter=true;
  for(const t of records){
    if(enter){
      const board=publicBoard(t.before,0,true);
      assert((await agent.send({type:'enter',intervention:'retain',board})).entered);
    }
    // No requested input or target is sent with this query. Stop
    // before the return, even on the very first different pixel.
    const choice=await agent.send({type:'decision',left:t.left});
    if(choice.abstain||!isDeepStrictEqual(choice.request,t.request)){
      const stats=await agent.finish(!choice.abstain);
      return {observations,rejected:choice,stats};
    }
    const board=publicBoard(t.after,0,false);
    assert((await agent.send({type:'return',request:choice.request,board})).observed);
    enter=board.levelsCompleted>t.before.levelsCompleted;
    observations.push({left:t.left,choice,opening:observationSeal(t.before),
      received:observationSeal(board),credit:enter});
  }
  assert(enter&&observations.length,'a transferred project must start a new level');
  return {observations};
}

async function resume(data,options,examples,values,budgets,start,advance){
  const before=performance.now();
  const agent=await isolate(examples,{allow:false,values:[]});
  let record,tail;
  try{
    record=await match(agent,data);
    const setupMs=performance.now()-before;
    if(!record.rejected)assert.equal(record.observations.at(-1).received,observationSeal(start));
    // The examination host never uses a rejected proposal. Both arms
    // restart cold from the very same position on a disagreement.
    const use=record.rejected?undefined:{agent,...options};
    tail=await delegated(examples,values,budgets,start,advance,false,undefined,use);
    tail.preparation={...record,setupMs,intervention:record.rejected?'discard':options.intervention,
      full:!!use?.complete,captured:data.length};
  }finally{agent.close()}
  return tail;
}
let archive;
export async function transfer(code,options){
  const records=[];
  return rescue(code,{acquire:snapshot,
    capture:t=>records.push(t),
    module:async()=>{
      const {createCommon,receipt}=await detached('surface-inquiry');
      return {receipt,createCommon:()=>createCommon(plan.model)};
    },
    resume:(...args)=>resume(records,options,...args),
    reference(key){
      archive??=read(earlier);
      const item=archive.items.find(t=>t.origin.code===key&&t.arm==='model');
      assert.equal(item.seal,digest(item.result));
      return item.result;
    }
  });
}
export async function execute(arm,code){
  assert(arms.includes(arm));
  return transfer(code,profiles[arm]);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  assert.deepEqual(process.argv[3].split(','),arms);
  await runAdmissions(import.meta.url,arms,execute,settings,undefined,codes);
}