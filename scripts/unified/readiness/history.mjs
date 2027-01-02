// H in a separate process. No roster, title, episode, prefix, K answer,
// trace or experiment tag. Only approved priors and a residual account.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {registerHooks} from 'node:module';
import {algebraSource,modelSource} from '../algebra-source.mjs';

import {moduleBytes} from './pinned.mjs';
const measured=process.env.GSA_ACCOUNT==='residual';
delete process.env.GSA_ACCOUNT;
const policy=process.env.GSA_UNIFIED;
assert(/^factored[a-z]+$/.test(policy)&&process.env.GSA_FOLD==='0'&&process.send);
assert.equal(policy,'factoredmodelprovisionrecorded');
const modules=new Set();
registerHooks({load(url,context,next){
  if(/v6-native-runtime|[sg][is][ca]-action-loop|\/scripts\/hid|\/games\/|oracle|\/runtime\/|\/replay|an228c-native/i.test(url))
    throw Error('Unexpected dependency '+url);
  if(url.includes('/src/')){
    const path=url.split('/src/').at(-1);
    assert(algebraSource(path)||modelSource(path,policy),path);
    modules.add(path);
    const source=moduleBytes(path,url,measured);
    if(path.endsWith('.mjs'))return {format:'module',source,shortCircuit:true};
    const linked=next(url,context);
    assert.equal(Buffer.from(linked.source).toString().replaceAll('\r\n','\n'),source.toString());
    return linked;
  }
  return next(url,context);
}});
const {ObservedInputDomain,publicFrameHash,measureNativeObservation}=
  await import('../../../src/logos-engine/v6-native-observer.ts');
const {configuration,agent}=await import('../../../src/gsa/factors/agent.mjs');
const message=async()=>(await once(process,'message'))[0];

const {ModelAdvisor}=await import('../../../src/gsa/factors/model-advisor.mjs');
const {createPooledLearner,createLearner}=await import('../../../src/gsa/knowledge/atlas/learner.mjs');
const {initialEffort}=await import('../../../src/gsa/knowledge/atlas/projects.mjs');
process.send({ready:true});
const start=await message();
assert.deepEqual(Object.keys(start).sort(),['balance','branches','clock','examples']);
const {balance,branches,examples}=start,max=initialEffort();
assert(Number.isInteger(branches)&&branches>=0&&branches<32);
assert.deepEqual(Object.keys(balance),Object.keys(max));
for(const k of Object.keys(max))assert(Number.isInteger(balance[k])&&balance[k]>=0&&balance[k]<=max[k]);
const a=agent(configuration(policy),examples);
assert(a.options.readModel&&!a.modelAdvisor);
let pooled,tillCredit,considered,board,reading,owed;
let revision=start.clock,prior=branches,time=0;
assert(Number.isSafeInteger(revision)&&revision>=0);
// The control loads the historical reader verbatim. The alternate
// factory exposes that reader's account for a single initial debit.
a.modelAdvisor=new ModelAdvisor(a.options,options=>{
  if(measured){
    pooled=createPooledLearner({...options,limit:32-branches});
    assert.deepEqual(pooled.balance,max);
    Object.assign(pooled.balance,balance);
  }else{
    assert.deepEqual(balance,max);assert.equal(branches,0);
    const reader=createLearner(options);
    pooled={reader,get balance(){return reader.effort().effort}};
  }
  const r=pooled.reader;
  return Object.freeze({...r,
    consider(x){fresh=false;considered=true;return r.consider(x)},
    boundary(change){
      if(!(change?.host||change?.forget))tillCredit={...pooled.balance};
      return r.boundary(change);
    }
  });
});
a.stats.modelAdvice=a.modelAdvisor.stats;
a.modelAdvisor.last={...balance};
let fresh=!measured;
const account=()=>fresh?initialEffort():{...pooled.balance};
let before;
function bill(){
  const left=tillCredit??account();
  const work=considered?a.modelAdvisor.channel.reader.effort().branches:0;
  const comparison=considered?a.modelAdvisor.review?.cost?.branches??0:0;
  assert(Number.isSafeInteger(work+comparison)&&work>=0&&comparison>=0&&work+comparison+prior<=32);
  for(const key of Object.keys(before))
    assert(Number.isSafeInteger(left[key])&&left[key]>=0&&left[key]<=before[key]);
  return {before,left,branches:work+comparison,prior};
}
async function observe(input){
  assert(Object.keys(input).every(k=>['frame','level','levelsCompleted','state','availableActionIds',
    'canUndo','canReset','frames'].includes(k)));
  board=input;
  const packet={frame_rows:board.frame,frame_hash:await publicFrameHash(board.frame),
    level:board.level,levels_completed:board.levelsCompleted,state:board.state,
    available_action_refs:board.availableActionIds.map(i=>'ACTION'+i)};
  return {packet,o:await measureNativeObservation(packet,++revision,'isolated')};
}
async function decide(left){
  assert(!owed&&reading&&left>0);
  const {o,packet}=reading,domain=new ObservedInputDomain(250),inputs=domain.candidates(o);
  const vote=await a.decide({o,rows:board.frame,inputs,left,
    ...a.hostControls&&{canUndo:!!board.canUndo,canReset:!!board.canReset}});
  if(!vote)return {abstain:true};
  assert.equal(vote.source,o.observation_ref);
  let request;
  if(vote.host){
    assert(a.hostControls&&(vote.host==='undo'?board.canUndo:vote.host==='reset'&&board.canReset));
    request={type:vote.host};
  }else{
    const c=vote.action,step={expected_before:o};
    assert(o.available_action_refs.includes(c.action_ref));
    if(c.action_ref==='ACTION6')step.point_binding=await ObservedInputDomain.makeLocusWitness(
      o,board.frame,[c.data.x,c.data.y],{reason:vote.strategy,evidence:[vote.source]});
    else domain.bindProposal({actions:[c],steps:[step]});
    assert(await ObservedInputDomain.pointGuard(packet,c,step));
    const actionId=Number(c.action_ref.slice(6));
    request={type:'action',actionId,...actionId===6&&{data:c.data}};
  }
  owed={left,request};
  return {request};
}
process.send({initialized:true});
for(;;){
  const m=await message(),t=performance.now();
  let reply;
  if(m.type==='finish'){
    assert(!owed);
    process.send({time,modules:[...modules].sort(),peakKiB:process.resourceUsage().maxRSS,
      cpu:process.cpuUsage(),stats:a.modelAdvisor.stats});
    break;
  }
  if(m.type==='enter'){
    assert(!owed);a.boundary();reading=await observe(m.board);reply={entered:true,available:account()};
  }else if(m.type==='decision'){
    considered=false;tillCredit=undefined;before=account();
    const choice=await decide(m.left);
    reply={...choice,charge:bill(),revision};
  }else{
    assert.equal(m.type,'return');assert(owed);
    assert.deepEqual(owed.request,m.request);
    const credit=board.levelsCompleted<m.board.levelsCompleted;
    reading=await observe(m.board);
    await a.feedback({o:reading.o,rows:board.frame,inputs:[],left:owed.left-1,
      ...owed.request.type==='action'&&a.hostControls&&board.frames&&{film:board.frames}});
    assert.equal(!!tillCredit,credit);
    if(credit)fresh=!measured;
    reply={observed:true,charge:bill(),available:account()};
    prior=0;owed=undefined;
  }
  time+=performance.now()-t;
  process.send(reply);
}
process.disconnect();
