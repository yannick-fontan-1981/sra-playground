// The observer lives in the parent, in front of the native channel. It
// sees a copy of the stable public input before that input goes to the
// pilot child. Its proposal is never appended to the child's messages.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {surface} from '../hid/public-variant.mjs';
import {dispatcher} from '../hid/native.mjs';
import {trainingPacket,inputs,environment,inspect} from './panel.mjs';
import {treatment} from './restrict.mjs';
import {forPilot} from './registry.mjs';
import {studentPolicy} from './teaching-removals.mjs';
import {openCode} from './discovery-roster.mjs';
import {digest,game,read,baseline} from './harness.mjs';
import {recorder,playback,adaptive} from './coexistence.mjs';
import {runAdmissions} from './open-batches.mjs';
import {intact} from './intact-seals.mjs';

export function tap(engine,budgets,learner){
  const stream=new PublicLearner(learner);
  let current,used=0,active=false;
  function consider(b){
    active=b.state==='NOT_FINISHED'&&b.availableActionIds.length>0&&used<budgets[b.level-1];
    if(active)stream.consider({frame:b.frame,menu:b.availableActionIds,remaining:budgets[b.level-1]-used});
    current=b;
  }
  return {
    async send(q){
      if(q.type==='load'){
        assert(!current);
        const opening=await engine.send(q);
        consider(opening);
        return opening;
      }
      assert(current);
      const host=q.type==='undo'||q.type==='reset';
      if(host){
        if(active)stream.restore(q.type);
        else stream.boundary({host:q.type});
      }else{
        assert(active&&q.type==='action');
        stream.commit({d:q.actionId,...q.data&&{p:[q.data.x,q.data.y]}});
      }
      const next=await engine.send(q);
      const credit=next.levelsCompleted>current.levelsCompleted;
      if(host)assert(!credit);
      else stream.receive({credit,frame:next.frame,menu:next.availableActionIds});
      used=credit?0:used+1;
      consider(next);
      return next;
    },
    close(){
      if(active)stream.stop();
      engine.close();
    },
    counts:stream.counts
  };
}

let manifest;
export async function observe(code,factory){
  openCode(code);
  environment();
  manifest??={...inputs(),policy:intact,view:'native'};
  const policy=studentPolicy(intact);
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=policy;
  const {play}=await import('../hid/transfer-run.mjs');
  const {levels,group,fold,budgets}=game.get(code);
  const {seed}=baseline.find(t=>t.code===code);
  const examples=await trainingPacket(intact,code),priors=await forPilot(treatment(policy),code);
  const first=factory(),device=tap(dispatcher(seed),budgets,first.learner);
  const live=await play({code,levels,group},fold,budgets,surface('native'),examples,priors,device,seed);
  if(priors)assert.equal(live.separation.digest,digest(priors));
  const packet=examples?{memoryDigest:digest(examples),donors:examples.length}:{};
  const receipt=JSON.parse(JSON.stringify({...manifest,...live,...packet}));
  const row=inspect({receipt,sha256:digest(receipt)},manifest);
  const result=first.report(),copy=factory();
  const proof=await playback(row,copy.learner,'watch');
  const same=digest(copy.report().data)===digest(result.data);
  // Compare only AFTER the complete native trajectory and the second
  // independent reconstruction. Neither input packet contains H's trace.
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  const seal=h.seals.find(t=>t.code===code),prior=h.run.records.find(t=>t.code===code);
  const questions=digest(live.unified.decisions.map(d=>d.modeling?.question));
  const tests={rebuild:same,physical:proof.physical===prior.physical,
    commands:row.hash===prior.hash&&row.opening===prior.opening,
    memory:packet.memoryDigest===prior.memoryDigest,
    decisions:row.audit===seal.decisions,questions:questions===seal.questions};
  return {manifest,tests,counts:device.counts,proof,questions,...row,...result};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,['watch'],(_,code)=>observe(code,()=>recorder('pool')),{intact,adaptive});
