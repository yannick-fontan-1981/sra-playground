// Diagnostic worker. The host owns the prefix. Only the public view, the
// ordinary examples and the name of an intervention can enter this process.
// Never ingest a result for a different action.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {registerHooks} from 'node:module';
import {createHash} from 'node:crypto';
import {algebraSource,modelSource} from './algebra-source.mjs';

const policy=process.env.GSA_UNIFIED;
assert(/^factored[a-z]+$/.test(policy)&&process.env.GSA_FOLD==='0'&&process.send);
let receiveEvidence=false,receiveConditions=false;
const modules=new Set();
registerHooks({load(url,context,next){
  if(/v6-native-runtime|[sg][is][ca]-action-loop|\/scripts\/hid|\/games\/|oracle|\/runtime\/|\/replay|an228c-native/i.test(url))
    throw Error('Unexpected dependency '+url);
  if(url.includes('/src/')){
    const path=url.split('/src/').at(-1);
    // The experimental recipient can only add data validators, never
    // a proposal source or a search procedure, to this module graph.
    assert(algebraSource(path)||modelSource(path,policy)||path==='gsa/knowledge/common/role-token.mjs'||
      (receiveEvidence||receiveConditions)&&path==='gsa/knowledge/common/motion-message.mjs'||
      receiveConditions&&path==='gsa/knowledge/common/access-message.mjs',path);
    modules.add(path);
  }
  return next(url,context);
}});
const {ObservedInputDomain,publicFrameHash,measureNativeObservation}=
  await import('../../src/logos-engine/v6-native-observer.ts');
const {configuration,agent}=await import('../../src/gsa/factors/agent.mjs');
const digest=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
const message=async()=>(await once(process,'message'))[0];
process.send({ready:true});
const {examples,handoff,contrast,motion,access}=await message();
let globalCues;
const control=contrast&&(await import('./continuation-cuts.mjs')).controls(contrast,policy);
const fresh=()=>agent(configuration(policy),structuredClone(examples));
let a=fresh(),revision=0,reading,owed,board;
if(handoff){
  const {acceptToken}=await import('../../src/gsa/knowledge/common/role-token.mjs');
  assert.deepEqual(Object.keys(handoff).sort(),['allow','values']);
  assert.equal(typeof handoff.allow,'boolean');
  assert(Array.isArray(handoff.values)&&handoff.values.length<=32);
  const inherited=new Map();
  for(const t of handoff.values){
    const {pattern,base,inks}=acceptToken(t);
    assert(!inherited.has(pattern));
    inherited.set(pattern,{base,inks:[...inks]});
  }
  assert.equal(a.space.memory.landmarks.size,0);
  if(handoff.allow)a.space.memory.landmarks=inherited;
}
let received,recordUse,inspectEffect;
if(access){
  assert(!contrast&&!motion&&handoff&&!handoff.allow&&!handoff.values.length);
  receiveConditions=true;
  const {receiveAccess,observeUse}=await import('./access-receiver.mjs');
  received=receiveAccess(a,access,digest);
  recordUse=observeUse;
}
if(motion){
  assert(!contrast&&handoff&&!handoff.allow&&!handoff.values.length);
  receiveEvidence=true;
  const {receiveMotion}=await import('./motion-receiver.mjs');
  received=receiveMotion(a,motion);
}
function cut(which){
  if(receiveConditions)assert.equal(which,'retain');
  if(which?.mode==='state'){
    assert(!owed&&handoff&&!handoff.allow&&!handoff.values.length&&!motion&&!contrast);
    const {describeCarry,carry}=globalCues;
    const before=describeCarry(a,digest,which);
    a=carry(a,fresh,which);
    return {before,after:describeCarry(a,digest,which)};
  }
  assert(!owed);
  if(which==='retain')return;
  if(which==='dropFrame'){a.frame=undefined;return}
  if(which==='onlyFrame'){const b=fresh();b.frame=a.frame;a=b;return}
  if(which==='fresh'){a=fresh();return}
  if(typeof which==='object'&&['only','omit'].includes(which.mode)){
    const b=fresh(),only=which.mode==='only',target=only?b:a,source=only?a:b;
    for(const key of which.keys){
      if(['laws','landmarks','relays','limited','travel','shapes'].includes(key)){
        const from=source.space.memory,into=target.space.memory;
        if(key==='travel')target.space.memory=structuredClone(from);
        else if(key==='shapes'){
          into.laws=structuredClone(from.laws);
          for(const record of into.laws.values())record.cues.clear();
        }else into[key]=structuredClone(from[key]);
        continue;
      }
      assert(['courses','credits','inferences','evidence','predictor','transmitted',
        'alphabet','space','addresses','memory','prospects','mobility','signalLearning'].includes(key));
      target[key]=source[key];
    }
    a=target;return;
  }
  throw Error('unknown intervention');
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
  inspectEffect=recordUse?.(received,vote.modeling?.question);
  return {request,...control&&{inspection:control.afterChoice(a)},strategy:vote.strategy,question:digest([vote.modeling?.question]),
    compass:a.frame??null,credits:a.credits.size,revision,
    premises:Object.keys(vote.modeling?.question??{}),
    tags:Object.keys(a.pending?.plan??{}).filter(k=>a.pending.plan[k]!=null),
    spatial:{laws:[...a.space.memory.laws].map(([key,v])=>({id:digest(key),shape:v.shape,
        yes:v.yes,no:v.no,cues:v.cues.size})),landmarks:[...a.space.memory.landmarks.keys()].map(digest),
        limited:a.space.memory.limited.size,relays:a.space.memory.relays.size},
    counts:{evidence:a.evidence.size,experience:a.courses?.experience.size,prior:a.courses?.cases.size,
      carried:Object.keys(a.transmitted??{}),alphabet:a.alphabet?.operators.size}};
}
let time=0;
process.send({initialized:true,...handoff&&{received:a.space.memory.landmarks.size}});
for(;;){
  const m=await message(),start=performance.now();
  let reply;
  if(m.type==='finish'){
    // The examiner can destroy this entire state when the chosen
    // proposal does not match the prefix. No return is then consumed.
    assert(m.discard?!!owed:!owed);
    process.send({time,modules:[...modules].sort(),peakKiB:process.resourceUsage().maxRSS,
      cpu:process.cpuUsage(),...received&&{received},...m.discard&&{discarded:true}});
    break;
  }
  if(m.type==='enter'){
    if(m.intervention?.mode==='state')globalCues??=await import('./matched-state.mjs');
    const examined=cut(m.intervention);
    if(m.clock!==undefined){assert(Number.isSafeInteger(m.clock)&&m.clock>=0);revision=m.clock}
    const change=control?.enter(a,fresh);
    a.boundary();
    reading=await observe(m.board);
    reply={entered:true,...change&&{cut:change},...examined&&{examined}};
  }else if(m.type==='decision')reply=await decide(m.left);
  else{
    assert.equal(m.type,'return');assert(owed);
    assert.deepEqual(owed.request,m.request);
    if(inspectEffect){
      const observed=owed.request.type==='action'&&board.levelsCompleted===m.board.levelsCompleted;
      inspectEffect(board.frame,observed?m.board.frame:undefined);
      inspectEffect=undefined;
    }
    reading=await observe(m.board);
    await a.feedback({o:reading.o,rows:board.frame,inputs:[],left:owed.left-1,
      ...owed.request.type==='action'&&a.hostControls&&board.frames&&{film:board.frames}});
    owed=undefined;reply={observed:true};
  }
  time+=performance.now()-start;
  process.send(reply);
}
process.disconnect();
