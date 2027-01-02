// Development-only comparison. No arbitrary scenario, offset, seed,
// training path or action can be supplied. Workers never share memory.
import './closed.mjs';
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {game,check,digest,registry,openCode,save} from './admissions.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {dispatcher} from '../../hid/native.mjs';
import {screen,retain,willing} from './opening-duty.mjs';
const {isolate,start}=await import('../transmission/room.mjs');
const {paired}=await import('../transmission/discretion.mjs');
const {reportCost}=await import('../reconstruct.mjs');
const {trainingPacket}=await import('../panel.mjs');
const {replay}=await import('../replay.mjs');
const {runAdmissions}=await import('../open-batches.mjs');
export const intact='counted-factoredmodelprovisionrecorded';
export const seal='ee873e2611b2abed14a82ca444829e9c454059986d7c42d25e1f41145cc68253';
assert.equal(digest(paired.active),'ed11d6096194cfc13771b22b508b6afc51f7456251e635890601653194e6f547');
assert.deepEqual(paired.empty,{controls:{},lessons:[]});
export const arms=Object.freeze(['history','meter','empty','active','decline','credit','reserve','restart']);
export const parameters={version:1,intact,room:seal,arms,
  instructed:digest(paired.active),none:digest(paired.empty),population:digest(registry)};
export async function student(){
  const room=await isolate(true);
  assert.equal(room.manifest.seal,seal);
  return room;
}
const visible=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const board=(b,first)=>({...visible(b),canUndo:!!b.canUndo,canReset:true,
  ...!first&&b.frames?.length>1&&{frames:b.frames}});
export function spent(before,left){
  const max=initialEffort();
  assert.deepEqual(Object.keys(before),Object.keys(max));
  assert.deepEqual(Object.keys(left),Object.keys(max));
  return Object.fromEntries(Object.keys(max).map(k=>{
    assert(Number.isSafeInteger(before[k])&&Number.isSafeInteger(left[k]));
    assert(left[k]>=0&&left[k]<=before[k]&&before[k]<=max[k]);
    return [k,before[k]-left[k]];
  }));
}
// Time of cession is a function of prior public feedback, abstention
// and remaining allowances. No question to H while K still acts.
export function cede(arm,{credit,abstain,failed,left}){
  assert(arms.includes(arm));
  if(arm==='history'||arm==='meter')return 'initial';
  if(['active','empty','restart'].includes(arm))return;
  if(abstain)return 'abstain';
  if(failed)return 'interrupted';
  if(arm==='credit'&&credit)return 'boundary';
  if(arm==='reserve'&&!credit){
    const max=initialEffort();
    spent(max,left);
    if(Object.keys(max).some(k=>2*left[k]<=max[k]))return 'half';
  }
}
async function history(code,clock,balance,branches,measured){
  openCode(code);spent(initialEffort(),balance);
  const began=performance.now();
  const examples=await trainingPacket(intact,code);
  assert.equal(digest(examples),game.get(code).memoryDigest);
  const prepared=performance.now();
  const child=fork(new URL('./history.mjs',import.meta.url),[],{
    windowsHide:true,execArgv:[],serialization:'advanced',env:{SystemRoot:process.env.SystemRoot,
      GSA_ACCOUNT:measured?'residual':'strict',GSA_COMPOSE:'all',GSA_FOLD:'0',GSA_UNIFIED:intact.slice(8),I1_ARM:'active',
      GSA_A11:'1',GSA_A12:'1',GSA_AN:'1',GSA_NIGHT:'228c',GSA_I16:'1',
      GSA_I11:'1',GSA_GOAL:'1',GSA_ADMISSION:'1',GSA_ROUTING:'1',GSA_I3:'1'}});
  const done=once(child,'exit');
  let pending;
  child.on('exit',()=>pending?.reject(Error('H stopped')));
  child.on('message',x=>{assert(pending);const p=pending;pending=undefined;p.resolve(x)});
  const send=m=>new Promise((resolve,reject)=>{
    assert(!pending);pending={resolve,reject};if(m)child.send(m);
  });
  const close=()=>{if(child.exitCode===null&&child.signalCode===null)child.kill()};
  try{
    assert((await send()).ready);
    assert((await send({examples,clock,balance,branches})).initialized);
    const bootMs=performance.now()-prepared;
    return {send,close,async finish(){
      const {modules,...x}=await send({type:'finish'});
      assert.equal((await done)[0],0);
      return {...x,imports:digest(modules),bootMs,prepareMs:prepared-began,elapsedMs:performance.now()-began};
    }};
  }catch(e){close();throw e}
}
const cmd=({d,p})=>({type:'action',actionId:d,...p&&{data:{x:p[0],y:p[1]}}});
function step(before,request,after){
  const action=request.type==='action';
  return {level:before.level,action:action?request.actionId:request.type,
    ...request.data&&{point:request.data},
    ...action&&after.frames?.length>1&&{film:digest(after.frames),images:after.frames.length},
    changed:digest(before.frame)!==digest(after.frame),after:digest(visible(after))};
}
export const screenedSeals=Object.freeze({
  proof:'58ee732968324bd9bba9520844d876782b00d051c83a5163ee6fddff6131ec1d',
  paid:'e4e957bf0894b54a6b492f88899e63d67613af9232dd993d894f4218775549f4'
});
export async function exercise(arm,code,room,interrupt=false,allocation){
  assert(interrupt===false||interrupt===true&&arm==='history');
  let interruption,initiative;
  if(allocation)assert(arm==='decline'&&!interrupt);
  assert(arms.includes(arm));openCode(code);
  assert.equal(room.manifest.seal,seal);
  const {levels,budgets,seed,opening}=game.get(code);
  let k,h,K,H,cause,hand,stop='end',entered=false,balance=initialEffort(),debt=0;
  const cost=[0],steps=[],receipts=[],engine=dispatcher(seed);
  let x;
  async function stopK(){if(k){K=await k.finish();k=undefined}}
  async function take(reason){
    assert(!h&&!hand&&!H);
    await stopK();
    hand={reason,at:steps.length+1,received:digest(visible(x)),won:x.levelsCompleted,
      used:cost.at(-1),remaining:budgets[x.level-1]-cost.at(-1),balance,branches:debt};
    if(debt===32){stop='branch-limit';return}
    h=await history(code,steps.length+x.levelsCompleted,balance,debt,arm!=='history');
  }
  function book(who,prior,charge,extra){
    assert.deepEqual(charge.before,balance);
    spent(balance,charge.left);
    assert(Number.isInteger(charge.branches)&&charge.branches>=0&&charge.branches+debt<=32);
    if(who==='H')assert.equal(charge.prior,debt);
    const row={who,at:steps.length+1,remaining:budgets[x.level-1]-cost.at(-1),fingerprint:prior,
      ...charge,...extra};
    receipts.push(row);
    balance=charge.left;
    return row;
  }
  try{
    x=await engine.send({type:'load',code,level:1});
    assert.equal(digest(visible(x)),opening);
    let chosenRoom=room;
    if(allocation){
      const {rule,variants}=allocation;
      const menu=[...x.availableActionIds],facts=screen(rule,menu);
      initiative={rule,menu,facts};
      if(facts.skip)arm='meter';
      else if(['proof','prudent','paid'].includes(rule)){
        const key=rule==='paid'?'paid':'proof';
        chosenRoom=variants[key];
        assert.equal(chosenRoom.manifest.seal,screenedSeals[key]);
        initiative.entry=chosenRoom.manifest.seal;
      }
    }
    if(arm==='history'||arm==='meter')await take('initial');
    else k=await start(chosenRoom,paired[arm==='empty'?'empty':'active']);
    while(x.state!=='WIN'){
      const remaining=budgets[x.level-1]-cost.at(-1);
      if(remaining<1){stop='budget';break}
      if(cause){await take(cause);cause=undefined}
      if(stop==='branch-limit')break;
      const before=x;
      let request,issued,charge;
      if(k){
        assert.equal(x.state,'NOT_FINISHED');
        const {result:q}=await k.send({input:{frame:x.frame,menu:x.availableActionIds,remaining}});
        if(q.admissionProof){
          assert(initiative?.entry&&!initiative.admission&&!steps.length);
          const a=initiative.admission=q.admissionProof;
          assert.equal(a.reason,retain(initiative.rule==='paid'?'paid':'proof',a.evidence,a.branches));
          assert.equal(!!q.command,willing(a.reason));
          if(!q.command){
            assert(!q.commitment&&!q.event&&q.cost.branches===a.branches);
            const {left,branches}=reportCost({before:q.before,proof:{cost:q.cost}});
            book('K',a.preview,{before:q.before,left,branches},{lack:'policy-refusal'});
            debt=branches;
            cause=cede(arm,{abstain:true});
            continue;
          }
        }else if(initiative?.entry&&!steps.length)assert(!q.command);
        if(!q.command){
          assert(!q.event.applied&&!q.event.review&&q.event.proof.lack);
          const {branches,left}=reportCost(q.event);
          book('K',digest(q.event),{before:q.event.before,left,branches},{lack:q.event.proof.lack});
          debt=branches;
          cause=cede(arm,{abstain:true});
          if(!cause){stop='abstention';break}
          continue;
        }
        request=cmd(q.command);issued=q;
      }else{
        if(!entered){
          const response=await h.send({type:'enter',board:board(x,true)});
          assert(response.entered);assert.deepEqual(response.available,balance);
          entered=true;
        }
        const offer=await h.send({type:'decision',left:remaining});
        assert.deepEqual(offer.charge.before,balance);
        assert.equal(offer.revision,steps.length+x.levelsCompleted+1);
        if(hand.at===steps.length+1)hand.clock=offer.revision;
        if(offer.abstain){
          book('H',digest(offer),offer.charge,{lack:'abstention'});
          stop='historical-abstention';break;
        }
        request=offer.request;charge=offer.charge;
      }
      assert(request.type==='action'?x.state==='NOT_FINISHED'&&x.availableActionIds.includes(request.actionId):
        h&&(request.type==='undo'?x.canUndo:request.type==='reset'));
      const committed=digest([request,remaining,digest(visible(before))]);
      const after=await engine.send(request);
      const credit=after.levelsCompleted>before.levelsCompleted;
      if(k){
        const feedback=credit?{credit}:{credit,frame:after.frame,menu:after.availableActionIds};
        const {result:r}=await k.send({feedback});
        const e=r.event;
        assert.equal(issued.commitment,r.commitment);
        assert.equal(digest([e.before,e.proof,e.applied]),issued.prior);
        assert.deepEqual(e.proof.command,e.applied.actual);
        assert.deepEqual(e.applied.actual,e.review.actual);
        assert.deepEqual(cmd(e.review.actual),request);
        assert.equal(!!e.review.credit,credit);
        const {branches,left}=reportCost(e);
        book('K',digest(e),{before:e.before,left,branches},{committed,credit,priorProof:issued.prior});
      }else{
        const answer=await h.send({type:'return',request,board:board(after,false)});
        assert(answer.observed);spent(charge.left,answer.charge.left);
        assert.deepEqual(answer.available,credit?initialEffort():answer.charge.left);
        book('H',digest(charge),answer.charge,{committed,credit,quoted:charge.left});
      }
      if(hand?.at===steps.length+1)hand.first={request,committed,after:digest(visible(after)),credit};
      steps.push(step(before,request,after));
      x=after;cost[cost.length-1]++;debt=0;
      if(credit){
        entered=false;balance=initialEffort();
        if(x.levelsCompleted<levels){
          cost.push(0);
          if(interrupt&&!interruption){
            // Diagnostic only. Same environment, same actual position
            // and observation clock. The first H is completely gone.
            const first=await h.finish();
            const clock=steps.length+x.levelsCompleted;
            interruption={at:steps.length+1,clock,received:digest(visible(x)),first};
            h=await history(code,clock,balance,0,false);
          }
        }
      }
      if(k&&x.state!=='WIN'){
        cause=cede(arm,{credit,failed:x.state!=='NOT_FINISHED',left:balance});
        if(!cause&&x.state!=='NOT_FINISHED'){stop='interrupted';break}
      }
    }
    await stopK();
    if(h)H=await h.finish();
  }finally{k?.abort();h?.close();engine.close()}
  const row=check({code,levels,view:'native',policy:arm==='history'?intact:'factoredcontinuous',
    seed,opening,state:x.state,finished:x.state==='WIN',won:x.levelsCompleted,steps,cost,hash:digest(steps),
    stop,receipts,hand,K,H,...interruption&&{interruption},...initiative&&{initiative}});
  row.proof=await replay(row);
  return audit(arm,row);
}
// Recalculate from the beginning, including a declined offer followed
// by a historical choice at the same command position.
export function audit(arm,row){
  assert(arms.includes(arm));openCode(row.code);
  const {steps,proof,hand,receipts,H,K}=check(row);
  const {budgets}=game.get(row.code);
  assert.equal(proof.hash,row.hash);
  assert.equal(proof.count,steps.length);
  assert.equal(proof.reached.length,row.won);
  let at=0,won=0,used=0,left=initialEffort(),prior=0,seen=false,end=false;
  let next=cede(arm,{left});
  let count=0,offers=0,credits=0;
  for(const rec of receipts){
    assert(!end);
    const previous=steps[at-1]?.after??row.opening,step=steps[at];
    const remaining=budgets[won]-used;
    assert(remaining>0&&rec.remaining===remaining&&rec.at===at+1);
    assert.deepEqual(rec.before,left);
    spent(left,rec.left);
    assert(Number.isSafeInteger(rec.branches)&&rec.branches>=0&&rec.branches+prior<=32);
    if(rec.who==='H'){
      if(!seen){
        assert(next&&next===hand.reason);
        assert.equal(hand.received,previous);
        assert.deepEqual(hand.balance,left);
        assert.deepEqual([hand.at,hand.won,hand.used,hand.remaining,hand.branches,hand.clock],
          [at+1,won,used,remaining,prior,at+won+1]);
        seen=true;
      }
      assert.equal(rec.prior,prior);
      if(rec.quoted){spent(left,rec.quoted);spent(rec.quoted,rec.left)}
    }else{
      assert(!seen&&!next&&rec.who==='K');count++;
    }
    left=rec.left;
    if(rec.lack){
      assert(!rec.committed&&!rec.credit);
      next=rec.who==='K'&&cede(arm,{abstain:true});
      prior=rec.branches;
      end=!next;
      continue;
    }
    assert(step&&step.level===won+1);
    const request=typeof step.action==='string'?{type:step.action}:
      {type:'action',actionId:step.action,...step.point&&{data:step.point}};
    const commitment=digest([request,remaining,previous]);
    assert.equal(rec.committed,commitment);
    if(rec.who==='H'&&hand.at===at+1)
      assert.deepEqual(hand.first,{request,committed:commitment,after:step.after,credit:rec.credit});
    if(rec.who==='K'){offers++;credits+=+rec.credit;assert.match(rec.priorProof,/^[a-f0-9]{64}$/)}
    at++;used++;prior=0;
    assert.equal(rec.credit,proof.reached[won]===at);
    if(rec.credit){won++;used=0;left=initialEffort()}
    next=rec.who==='K'&&cede(arm,{credit:rec.credit,left});
  }
  if(K){
    const t=K.state.counts;
    assert.deepEqual([t.opportunities,t.selected,t.committed,t.observed,t.outsider,t.credits],
      [count,offers,offers,offers,0,credits]);
  }else assert.equal(count,0);
  assert.equal(!!H,seen);
  assert.equal(!!hand,seen||row.stop==='branch-limit');
  assert.equal(at,steps.length);assert.equal(won,row.won);
  return row;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv[3],arms.join(','));
  assert.equal(process.argv[2],'../u-lab/U926-relay');
  const room=await student();
  await runAdmissions(import.meta.url,arms,(arm,code)=>exercise(arm,code,room),parameters);
  if(process.argv.length===5)save(process.argv[2]+'/room.json.gz',{manifest:room.manifest,parameters,ms:room.ms});
}
