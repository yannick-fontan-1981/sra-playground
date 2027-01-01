// F. A serial handover, never a vote. K cannot consult the historical
// process. By default K must decline. One optional experiment assesses
// initial responsibility before any action, preserving the actual offer.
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
import {check,digest,game,read,baseline,sum} from './harness.mjs';
import {playback} from './coexistence.mjs';
import {runAdmissions} from './open-batches.mjs';
import {intact} from './intact-seals.mjs';
import {detached} from './detached-model.mjs';

const visible=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
// A delegate's clock starts at one. Rebase only public counters when
// comparing the observation actually delivered to its process.
export function observationSeal(board,offset=0){
  assert(Number.isSafeInteger(offset)&&offset>=0);
  const view=visible(board);
  assert(view.level>=1&&view.levelsCompleted>=0);
  view.level+=offset;
  view.levelsCompleted+=offset;
  return digest(view);
}
const encode=x=>JSON.parse(JSON.stringify(x));
const ordinary=c=>({type:'action',actionId:c.d,...c.p&&{data:{x:c.p[0],y:c.p[1]}}});
const decode=q=>({d:q.actionId,...q.data&&{p:[q.data.x,q.data.y]}});
export const rescuePolicy='experimental-rescue-'+intact;
const params={authority:'latch-on-first-decline',intact};
let manifest;

function follower(factory,learner,enter){
  const k=factory(),events=[];
  let current,frame,wall=0,initiative=true,admission,admissionMs;
  function call(key,input){
    const start=performance.now(),value=k[key](input);
    wall+=performance.now()-start;
    return value;
  }
  function close(){
    if(!current)return;
    const t=k.trace(),c=t.review?.cost??t.proof.cost;
    assert(c.branches<=32);
    if(learner?.after&&initiative&&t.review?.credit){
      const stamp=performance.now();
      current.association=learner.after(frame,t);
      wall+=performance.now()-stamp;
    }
    frame=undefined;
    current.bill=c.spent;current.branches=c.branches;
    current.receipt=digest([t.applied,t.review]);
    current.changed=t.review?.reads?.some(r=>r.status==='contradicted')??false;
    events.push(current);current=undefined;
  }
  const watcher={
    consider(x){
      if(learner?.after)frame=x.frame;
      const r=call('consider',x),p=k.trace().proof;
      const opening=enter&&admission===undefined;
      if(opening){
        const start=performance.now();
        admission=enter(r?p.project:undefined);
        admissionMs=performance.now()-start;
        wall+=admissionMs;
        if(admission.defer){
          assert(r&&p.command&&initiative&&!events.length);
          initiative=false;
        }
      }
      if(!r&&initiative){
        // Record only what is available at the actual transfer, before
        // the first command of the next controller or any later frame.
        if(learner?.onDecline){
          const start=performance.now();
          learner.onDecline(k);
          wall+=performance.now()-start;
        }
        initiative=false;
      }
      current={before:digest(p),...r?{command:r.command}:{lack:p.lack},...opening&&{admission}};
      return r;
    },
    commit(x){return call('commit',x)},
    receive(x){const r=call('receive',x);close();return r},
    boundary(x){close();return k.boundary(x)}
  };
  return {watcher,admission:()=>admission,done(){close();return {wall,events,...enter&&{admissionMs}}}};
}

export function tailBudget(budgets,won,steps){
  const pending=budgets.slice(won);
  assert(pending.length&&steps>=0&&steps<pending[0]);
  pending[0]-=steps;
  return pending;
}
// The reference host starts its own counter at one. Translate only
// accounting fields. Never reconstruct a board, rewind or replay a prefix.
export function accountFrom(current,offset){
  assert(current.levelsCompleted>=offset);
  const x={...current,level:current.level-offset,levelsCompleted:current.levelsCompleted-offset,
    levelCount:current.levelCount-offset};
  assert(x.level>=1&&x.levelCount>=1);
  return x;
}

async function continueWithHistory(code,seed,budgets,at,advance){
  const {group,fold}=game.get(code),levels=budgets.length;
  environment();
  manifest??={...inputs(),policy:intact,view:'native'};
  const policy=studentPolicy(intact);
  process.env.GSA_COMPOSE='all';
  process.env.GSA_UNIFIED=policy;
  const {play}=await import('../hid/transfer-run.mjs');
  const examples=await trainingPacket(intact,code),priors=await forPilot(treatment(policy),code);
  const offset=at.levelsCompleted;
  let handed=false;
  const adapter={
    async send(q){
      if(!handed){
        assert.equal(q.type,'load');handed=true;
        const b=accountFrom(at,offset);
        if(offset)b.frames=[b.frame];
        return b;
      }
      assert.notEqual(q.type,'load');
      return accountFrom(await advance(q),offset);
    },
    close(){}
  };
  const result=await play({code,levels,group},fold,budgets,surface('native'),examples,priors,adapter,seed);
  if(priors)assert.equal(result.separation.digest,digest(priors));
  const packet=examples?{memoryDigest:digest(examples),donors:examples.length}:{};
  const receipt=encode({...manifest,...result,...packet});
  if(offset===0&&receipt.opening===baseline.find(t=>t.code===code).opening)
    inspect({receipt,sha256:digest(receipt)},manifest);
  const {decisions,decisionUs}=result.unified;
  assert.equal(decisions.length,result.steps.length);
  assert(!result.landingLoaded);
  return {authority:'historical',steps:result.steps,won:result.summary.levels,
    questions:digest(decisions.map(t=>t.modeling?.question)),decisions:digest(decisions),
    cpuMs:sum(decisionUs)/1000,modules:result.modules,
    manifest:{source:manifest.source,fingerprint:manifest.fingerprint,policy:intact},...packet};
}

export async function rescue(code,transfer){
  const {levels}=openCode(code),{budgets}=game.get(code);
  const {seed}=baseline.find(t=>t.code===code);
  const {createCommon,receipt}=await (transfer?.module??detached)();
  const knowledge=transfer?.acquire();
  const first=follower(createCommon,knowledge,transfer?.enter),stream=new PublicLearner(first.watcher),device=dispatcher(seed);
  const steps=[],cost=[0],decisions=[];
  let current,waiting=false,hand,history,opening,firstOffer,held;
  const eligible=()=>current.state==='NOT_FINISHED'&&!!current.availableActionIds.length&&
    cost.at(-1)<budgets[current.level-1];
  function examine(){
    assert(!waiting&&eligible());
    const p=stream.consider({frame:current.frame,menu:current.availableActionIds,
      remaining:budgets[current.level-1]-cost.at(-1)});
    waiting=true;
    return p;
  }
  async function advance(q){
    const before=current;
    const host=q.type==='undo'||q.type==='reset';
    if(!waiting&&eligible())examine();
    if(host){
      assert(hand,'host commands are exclusive to the historical tail');
      if(q.type==='undo')assert(before.canUndo);
      if(waiting)stream.restore(q.type);
      else stream.boundary({host:q.type});
    }else{
      assert(waiting&&q.type==='action');
      stream.commit(decode(q),{selected:!hand});
    }
    current=await device.send(q);
    const credit=current.levelsCompleted>before.levelsCompleted;
    if(!hand&&transfer?.capture){
      const snapshot=(x,film)=>({...visible(x),levelCount:x.levelCount,canUndo:!!x.canUndo,
        ...film&&x.frames?.length>1&&{frames:x.frames}});
      transfer.capture(structuredClone({before:snapshot(before,false),request:q,
        left:budgets[before.level-1]-cost.at(-1),after:snapshot(current,true)}));
    }
    if(host)assert(!credit);
    else stream.receive({credit,frame:current.frame,menu:current.availableActionIds});
    waiting=false;
    const action=host?q.type:q.actionId;
    steps.push({level:before.level,action,...q.data&&{point:q.data},
      ...!host&&current.frames?.length>1&&{film:digest(current.frames),images:current.frames.length},
      changed:digest(before.frame)!==digest(current.frame),after:digest(visible(current))});
    decisions.push(hand?'history':'model');
    cost[cost.length-1]++;
    assert(cost.at(-1)<=budgets[before.level-1]);
    if(credit&&current.levelsCompleted<levels)cost.push(0);
    return current;
  }
  const stamp=performance.now();
  try{
    current=await device.send({type:'load',code,level:1});
    opening=digest(visible(current));
    while(eligible()){
      const choice=examine();
      if(!steps.length)firstOffer=!!choice;
      if(choice&&!first.admission()?.defer){await advance(ordinary(choice.command));continue}
      hand={at:steps.length+1,won:current.levelsCompleted,used:cost.at(-1),
        received:digest(visible(current)),remaining:tailBudget(budgets,current.levelsCompleted,cost.at(-1))};
      held=knowledge?.release();
      history=transfer&&steps.length?
        await transfer.resume(await trainingPacket(intact,code),held,hand.remaining,current,advance):
        await continueWithHistory(code,seed,hand.remaining,current,advance);
      if(waiting){stream.stop();waiting=false}
      break;
    }
  }finally{device.close()}
  const elapsedMs=performance.now()-stamp;
  const row=check({code,levels,seed,view:'native',policy:rescuePolicy,
    opening,won:current.levelsCompleted,finished:current.state==='WIN',state:current.state,
    steps,cost,hash:digest(steps)});
  const second=transfer?.acquire();
  const seen=first.done(),other=follower(createCommon,second,transfer?.enter);
  const proof=await playback(row,other.watcher,'watch');
  const independent=other.done();
  assert.deepEqual(seen.events,independent.events);
  if(knowledge){
    assert.deepEqual(knowledge.claims(),second.claims());
    if(held)assert.deepEqual(held,second.release());
  }
  const n=hand?hand.at-1:steps.length;
  assert.equal(stream.counts.selected,n);
  assert.equal(history?.steps.length??0,steps.length-n);
  assert.equal(row.won,(hand?.won??row.won)+(history?.won??0));
  if(history){
    for(const [i,t]of history.steps.entries()){
      const u=steps[i+n];
      assert.equal(t.action,u.action);
      assert.deepEqual(t.point,u.point);
      assert.equal(t.level+hand.won,u.level);
      if(!hand.won||transfer&&n)assert.equal(t.after,u.after);
    }
    delete history.steps;
  }
  // No comparison data are read until the entire run has finished.
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  const original=h.run.records.find(t=>t.code===code),seal=h.seals.find(t=>t.code===code);
  if(history){
    assert.equal(history.memoryDigest,original.memoryDigest);
    if(n===0){
      assert.equal(row.hash,original.hash);
      assert.equal(history.questions,seal.questions);
      assert.equal(history.decisions,seal.decisions);
    }
  }
  const k=transfer?.reference?transfer.reference(code):read('docs/unified/evidence/U729b-reconstructed.json.gz').items
    .find(t=>t.arm==='model'&&t.origin.code===code).result;
  const yielded=first.admission()?.defer;
  if(yielded){
    assert(transfer?.enter&&firstOffer&&hand.at===1&&n===0&&k.steps.length>0);
    assert.equal(hand.won,0);assert.equal(hand.used,0);
    assert.equal(seen.events[0].before,digest(k.events[0].proof));
    assert.deepEqual(seen.events[0].command,k.events[0].proof.command);
  }else{
    assert.equal(k.steps.length,n);
    assert.equal(k.won,hand?.won??row.won);
  }
  if(transfer?.reference){
    assert.equal(digest(receipt),k.linkage);
    // This host also seals animations between the end-of-step images.
    if(!yielded)assert.deepEqual(row.steps.slice(0,n).map(({film,images,...step})=>step),k.steps);
  }
  if(!yielded)for(const [j,t]of k.events.entries())assert.equal(seen.events[j].before,digest(t.proof));
  return {...row,proof,elapsedMs,hand,history,firstOffer,decisions,linkage:digest(receipt),counts:stream.counts,
    ...knowledge&&{retention:{held,claims:knowledge.claims()}},
    modelSteps:n,delegated:steps.length-n,modelCredits:yielded?0:k.won,delegatedCredits:yielded?row.won:row.won-k.won,...seen};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,['rescue'],(_,code)=>rescue(code),params);
