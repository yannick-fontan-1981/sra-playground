// A read-only K instance in the passive native harness. H never receives a
// proposal or trace. Simultaneous observer and pilot costs are independent.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {observe} from './watch-intact.mjs';
import {digest} from './harness.mjs';
import {intact} from './intact-seals.mjs';
import {runAdmissions} from './open-batches.mjs';
import {detached} from './detached-model.mjs';
import {reportCost} from './reconstruct.mjs';

export const shadowPolicy={roles:{mode:'passive'}};
export function recorder(createCommon,settings=shadowPolicy){
  const start=performance.now();
  const actor=createCommon(settings),loadMs=performance.now()-start;
  const events=[],times=[];
  let evidence,duration;
  const invoke=(k,x)=>{
    const t=performance.now();
    try{return actor[k](x)}finally{duration[k]=performance.now()-t}
  };
  function bill(){
    const trace=actor.trace();
    const {spent,left,calls,branches,cuts}=reportCost(trace);
    Object.assign(evidence,{spent,left,branches,cuts,forms:calls.filter(t=>t.used).map(t=>t.term)});
    duration.phases=trace.usage;
    return trace;
  }
  const learner={
    consider(input){
      times.push(duration={consider:0,commit:0,receive:0});
      const proposed=invoke('consider',input);
      evidence={image:digest(input),remaining:input.remaining};
      events.push(evidence);
      const {proof:p}=bill();
      if(p.roles)assert(!p.roles.admitted.length);
      Object.assign(evidence,{seal:digest(p),proposal:proposed?.command??null,cause:p.lack??null,
        missing:p.missing,readings:p.inputs,recognition:p.roles,alternatives:p.eligible,
        needs:p.requests.map(t=>[t.rel,t.end]),projects:p.plans});
      // No public proposal, even in case of agreement.
    },
    commit(x){
      const receipt=invoke('commit',x);
      const {proof:p}=bill();assert.equal(digest(p),evidence.seal);
      Object.assign(evidence,{command:x.command,commit:digest(receipt),prior:!!receipt.prospect,
        agreement:receipt.aligned});
      return receipt;
    },
    receive(x){
      const outcome=invoke('receive',x);
      const {proof,applied}=bill();assert.equal(digest(proof),evidence.seal);
      assert.equal(digest(applied),evidence.commit);
      if(outcome.induction)assert(evidence.prior);
      Object.assign(evidence,{credit:outcome.credit,after:digest(outcome),learned:outcome.induction?.measured,
        measures:outcome.reads.map(r=>[r.relation,r.status])});
      return outcome;
    },
    boundary(c){
      if(c?.host){
        if(!evidence||evidence.command||evidence.host)events.push({host:c.host});
        else evidence.host=c.host;
      }
      actor.boundary(c);evidence=undefined;
    }
  };
  function report(){
    const facts=actor.retention();
    const data={history:digest(events),memory:digest(facts),peak:Math.max(0,...events.map(r=>r.branches??0)),
      entries:[facts.bearers.length,facts.receivers.length]};
    assert(data.peak<=32);
    return {data,events,times,loadMs};
  }
  return {learner,report};
}
export async function exercise(arm,code){
  assert.equal(arm,'watch');
  const {createCommon,receipt}=await detached('episode');
  const result=await observe(code,()=>recorder(createCommon));
  assert(Object.values(result.tests).every(Boolean),JSON.stringify(result.tests));
  assert.equal(result.counts.offered,0);
  return {...result,linkage:digest(receipt)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,['watch'],exercise,{intact,shadowPolicy,linkage:digest((await detached('episode')).receipt)});
