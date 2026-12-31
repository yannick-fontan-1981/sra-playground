// F6. Fixed authority switch after a live abstention. Only a current
// unresolved role can enable a handover of evidence from this universe.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {detached} from './detached-model.mjs';
import {rescue} from './rescue.mjs';
import {delegated} from './recall-rescue.mjs';
import {policies} from './role-recall.mjs';
import {acceptToken} from '../../src/gsa/knowledge/common/role-token.mjs';

export const pairs=Object.freeze({
  cold:{actor:'withheld',allow:false},relay:{actor:'withheld',allow:true},
  pursue:{actor:'model',allow:false},combined:{actor:'model',allow:true}
});
export const settings={pairs,clock:'restart',authority:'latch-on-first-decline',
  pledge:'current-ambiguity-and-distinct-credits',prefix:'U749b'};
export const arms=Object.keys(pairs);

export function snapshot(){
  let held,claims;
  return {
    onDecline(k){
      assert.equal(held,undefined);
      held=k.recalled().map(acceptToken);
      const {proof}=k.trace();
      assert(proof.lack&&!proof.command);
      assert(held.length<=1);
      if(proof.recognition?.status==='present'){
        const r=proof.recognition;
        assert.deepEqual(held,[r[r.preserve]]);
        assert.equal(r.earlier.pattern,r.visible.pattern);
      }else if(held.length){
        assert(proof.roles?.offered.includes('receiver'));
        assert.equal(proof.roles.receiver,held[0].pattern);
        assert(proof.roles.question.missing.receiver&&proof.roles.question.support.receiver);
      }
      claims={prior:digest(k.retention()),asked:proof.roles?.question??null,offered:proof.roles?.offered??[],
        ...proof.recognition&&{recognition:proof.recognition}};
    },
    release:()=>held,claims:()=>claims
  };
}

let references;
function reference(code,arm){
  // Called only after the run and the second native playback.
  references??=read('docs/unified/evidence/U749b-native.json.gz').items;
  const item=references.find(t=>t.arm===arm&&t.origin.code===code);
  assert.equal(item.seal,digest(item.result));
  return item.result;
}

export async function testTransfer(code,{actor,allow},setup){
  const row=await rescue(code,{
    acquire:snapshot,
    module:async()=>{
      const {createCommon,receipt}=await detached(setup.module);
      return {receipt,createCommon:()=>createCommon(setup.policies[actor])};
    },
    reference:code=>setup.reference(code,actor),
    resume:(...args)=>delegated(...args,allow)
  });
  if(row.history&&row.modelSteps){
    const {held}=row.retention;
    assert.equal(row.history.input,digest(held));
    assert.equal(row.history.allow,allow);
    const first=row.history.notes[0];
    if(first)assert.deepEqual(first.spatial.landmarks,allow?held.map(t=>digest(t.pattern)):[]);
  }
  return row;
}
export async function execute(arm,code){
  assert(Object.hasOwn(pairs,arm));
  return testTransfer(code,pairs[arm],{module:'episode',policies,reference});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runAdmissions(import.meta.url,arms,execute,settings);
