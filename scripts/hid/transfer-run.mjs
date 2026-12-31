// HID-07. Only the parent process knows the identity of the native environment.
// One fresh autonomous process per game. No action trace enters the pilot.
import assert from 'node:assert/strict';
import {algebraSource,modelSource} from '../unified/algebra-source.mjs';
import {surface} from './public-variant.mjs';
import { createHash } from 'node:crypto';
import { fork, execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { once } from 'node:events';
import { registerHooks } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const lab='docs/diagnostics/gsr-algebra/cooperation/integration/';
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const file=fileURLToPath(import.meta.url);
const batches=24;

// Optional, isolated ablation on a single revision. No identifiers or scores
// enter the observer. Inspect rejected frames only after play has stopped.
async function impactProbe(mode) {
  assert(['off','fresh','full','motionOnly','noMotion','noPair','noEffects'].includes(mode));
  assert(!process.env.HID_SHADOW);
  const {LandingPolicy,readLandingWorld}=await import('../../src/gsa/landing-policy.mjs');
  const {landingReader}=await import('../../src/gsa/landing-reader.mjs');
  const {geometry,projection}=landingReader();
  const {propose,boundary}=LandingPolicy.prototype;
  const levels=[];
  let level;
  globalThis.i1Level=number=>{
    level={number,calls:0,clickable:0,offers:0,frames:[]};
    levels.push(level);
  };
  if(!['off','full'].includes(mode)) LandingPolicy.prototype.boundary=function(){
    boundary.call(this);
    if(mode==='fresh') this.transfer=undefined;
    if(this.transfer){
      if(mode==='noMotion') this.transfer.offset=undefined;
      if(mode==='noPair'||mode==='motionOnly') this.transfer.pair=undefined;
    }
    if(['fresh','motionOnly','noEffects'].includes(mode)) this.effects.clear();
  };
  LandingPolicy.prototype.propose=function(board){
    level.calls++;
    const eligible=board.o.available_action_refs.includes('ACTION6') && board.left>0;
    if (eligible) level.clickable++;
    if(mode==='off') return;
    const start=eligible && !this.started;
    const vote=propose.call(this,board);
    if(start){
      level.prior=!!this.transfer;
      level.world=!!this.world;
      level.motifs=this.effects.size;
    }
    if(vote) level.offers++;
    if(eligible && !level.world) level.frames.push(board.rows);
    return vote;
  };
  return ()=>({mode,levels:levels.map(({frames,...l})=>{
    if(!frames.length) return l;
    // A later opportunity is a counterfactual cold read, not a decision.
    const unique=new Map(frames.map((rows,i)=>[hash(rows),rows]));
    const first=frames[0];
    const hypotheses=geometry(first,1);
    l.rejectedAt=!hypotheses.length?'displacement':!projection(first,1)?'projection':'world';
    unique.delete(hash(first));
    l.laterDistinct=unique.size;
    l.laterGeometry=0;
    l.laterWorld=0;
    for(const rows of unique.values()){
      if(!geometry(rows,1).length) continue;
      l.laterGeometry++;
      if(readLandingWorld(rows)) l.laterWorld++;
    }
    return l;
  })});
}

async function decide() {
  const receive=async()=>(await once(process,'message'))[0];
  const {board,budgets,examples,priors,samples}=await receive();
  const auditTables=priors&&(await import('../unified/restrict.mjs')).restrict(priors);
  const modules=new Set();
  const profiling=process.env.GSA_UNIFIED?.startsWith('counted-');
  const operations=profiling && (await import('../unified/operations.mjs')).measureOperations();
  if (profiling) process.env.GSA_UNIFIED=process.env.GSA_UNIFIED.slice('counted-'.length);
  const factored=/^factored[a-z]*$/.test(process.env.GSA_UNIFIED??'');
  if(factored)assert(!priors&&!samples&&process.env.GSA_FOLD==='0');
  const telemetry=process.env.GSA_UNIFIED && (await import('../unified/meter.mjs')).meter();
  const counter=profiling&&factored&&process.env.SRA_FAMILY_METER==='1'?
    (await import('../unified/family-meter.mjs')).familyMeter():undefined;
  registerHooks({load(url,context,next) {
    if (/v6-native-runtime|[sg][is][ca]-action-loop|\/scripts\/hid|\/games\/|oracle|\/runtime\/|\/replay|an228c-native/i.test(url))
      throw Error('Unexpected dependency '+url);
    if (url.includes('/src/')) {
      const path=url.split('/src/').at(-1);
      if(factored&&!algebraSource(path)&&!modelSource(path,process.env.GSA_UNIFIED))
        throw Error('Outside the common algebra: '+path);
      modules.add(path);
    }
    return next(url,context);
  }});
  // The ablation conveys only a mechanism switch, never a game identity.
  if(process.env.REVISION_CONTROL){
    const {ContactLab}=await import('../../src/gsa/contact-lab.mjs');
    const {ResourceLab}=await import('../../src/gsa/resource-lab.mjs');
    const {ScheduleLab}=await import('../../src/gsa/schedule-lab.mjs');
    const {AssignmentLab}=await import('../../src/gsa/assignment-lab.mjs');
    const {GraspLab}=await import('../../src/gsa/grasp-lab.mjs');
    const {PassageLab}=await import('../../src/gsa/passage-lab.mjs');
    const {JointLab}=await import('../../src/gsa/joint-lab.mjs');
    const {SplitLab}=await import('../../src/gsa/split-lab.mjs');
    const {DisplacementLab}=await import('../../src/gsa/displacement-lab.mjs');
    const {VisualAxes}=await import('../../src/gsa/visual-axes.mjs');
    const mode=process.env.REVISION_CONTROL;
    if(mode==='off')VisualAxes.prototype.disabled=true;
    if(mode==='fresh')VisualAxes.prototype.fresh=true;
    for(const Model of [ContactLab,DisplacementLab,SplitLab,JointLab,PassageLab,GraspLab,AssignmentLab,ScheduleLab,ResourceLab]){
      if(mode==='off')Model.prototype.propose=()=>undefined;
      else if(mode==='fresh')Model.prototype.fresh=true;
      else {assert.equal(mode,'fixed');Model.prototype.fixed=true}
    }
  }
  if(process.env.COMPETITION_CONTROL){
    const {Competition}=await import('../../src/gsa/role-competition.mjs');
    const mode=process.env.COMPETITION_CONTROL;
    if(mode==='off')Competition.prototype.propose=()=>undefined;
    else if(mode==='fresh')Competition.prototype.fresh=true;
    else {assert.equal(mode,'fixed');Competition.prototype.fixed=true}
  }
  if(process.env.STRATEGY_CONTROL){
    const {Strategy}=await import('../../src/gsa/strategy.mjs');
    const setting=process.env.STRATEGY_CONTROL;
    if(setting==='off'||setting==='direct')Strategy.prototype.detours=undefined;
    if(setting==='off')Strategy.prototype.propose=()=>undefined;
    else if(setting==='direct')Strategy.prototype.directOnly=true;
    else{
      assert.equal(setting,'fresh');
      const reset=Strategy.prototype.boundary;
      Strategy.prototype.boundary=function(){reset.call(this);this.lastItem=undefined};
    }
  }
  if(process.env.CAUSAL_CONTROL){
    const {RelationSearch}=await import('../../src/gsa/causal-relations.mjs');
    const {Inquiry}=await import('../../src/gsa/causal-inquiry.mjs');
    if(process.env.CAUSAL_CONTROL==='off'){
      RelationSearch.prototype.propose=()=>undefined;
      Inquiry.prototype.choose=(_b,p)=>p;
    }else{
      assert.equal(process.env.CAUSAL_CONTROL,'fresh');
      const rb=RelationSearch.prototype.boundary,ib=Inquiry.prototype.boundary;
      RelationSearch.prototype.boundary=function(){rb.call(this);this.history.clear();this.identity=undefined};
      Inquiry.prototype.boundary=function(){ib.call(this);this.evidence.clear();this.scores.clear()};
    }
  }
  const {solo}=await import('../../docs/diagnostics/gsr-algebra/cooperation/integration/i16-solo.mjs');
  const methods={},feedback={},events=[],principles=[],controls=[],intents=[],lessons=[],semantics=[],experiments=[],explanations=[],strategies=[],competitions=[],revisions=[];
  const inc=(map,k)=>map[k]=(map[k]??0)+1;
  globalThis.i1Level=()=>{};
  const audit=process.env.HID_IMPACT && await impactProbe(process.env.HID_IMPACT);
  const simulations=[];
  const shadows=[];
  let watch;
  // In shadow mode ask the exact same policy, but withhold its vote from
  // Autonomous. Only a matching intervention can test its prediction.
  if (process.env.HID_SHADOW==='1') {
    const {LandingPolicy}=await import('../../src/gsa/landing-policy.mjs');
    const propose=LandingPolicy.prototype.propose;
    LandingPolicy.prototype.propose=function(board){
      const offer=propose.call(this,board);
      watch=offer?{policy:this,offer}:undefined;
    };
  }
  globalThis.i1Effect=(action,ticket,before,after)=>{
    if (!watch) return;
    const {policy,offer}=watch;
    const [x,y]=offer.click;
    const match=action.id===6 && action.data.x===x && action.data.y===y;
    const outcome=match?policy.feedback(after.frame,after.levelsCompleted>before.levelsCompleted):null;
    if (!match) {policy.pending=undefined;policy.candidates=[]}
    shadows.push({ticket:ticket.id,x,y,match,outcome,credit:offer.trace.credit});
    watch=undefined;
  };
  globalThis.i2Record=(kind,v)=>{
    counter?.event(kind);
    telemetry?.event(kind,v);
    if (kind==='pilot') {
      if(v.simulation) simulations.push({ticket:v.ticket,rule:v.strategy,...v.simulation});
      inc(methods,v.strategy);
      if(v.induction?.revision)revisions.push({ticket:v.ticket,rule:v.strategy,...v.induction.revision});
      if(v.induction?.competition)competitions.push({ticket:v.ticket,...v.induction.competition});
      if(v.induction?.strategy)strategies.push({ticket:v.ticket,...v.induction.strategy});
      if(v.explanation)explanations.push(v.explanation);
      if(v.induction?.experiment)experiments.push({ticket:v.ticket,...v.induction.experiment});
      if(v.induction?.semantic)semantics.push({ticket:v.ticket,...v.induction.semantic});
      if(v.induction?.taught)lessons.push({ticket:v.ticket,...v.induction.taught});
      if(v.induction?.intent) intents.push({ticket:v.ticket,...v.induction.intent});
      if(v.control || v.strategy.startsWith('control-'))
        controls.push({ticket:v.ticket,rule:v.strategy,forecast:v.control});
      if (/^(subgoal-|probe-(focus|motion)$)/.test(v.strategy)) {
        principles.push({ticket:v.ticket,rule:v.strategy,cost:v.cost,
          origins:v.induction?.origins,sites:v.induction?.sites,alternatives:v.induction?.predictions});
      }
      if (v.landing) events.push({ticket:v.ticket,cost:v.cost,models:v.landing.models,
        revisions:v.landing.revisions,credit:v.landing.credit,expected:v.landing.expected});
    }
    if (kind==='result') {
      if(simulations.at(-1)?.ticket===v.ticket)simulations.at(-1).outcome=v.outcome;
      inc(feedback,v.outcome);
      if(revisions.at(-1)?.ticket===v.ticket)revisions.at(-1).outcome=v.outcome;
      if(competitions.at(-1)?.ticket===v.ticket)competitions.at(-1).outcome=v.outcome;
      if(strategies.at(-1)?.ticket===v.ticket)strategies.at(-1).outcome=v.outcome;
      if(experiments.at(-1)?.ticket===v.ticket)experiments.at(-1).outcome=v.outcome;
      if(semantics.at(-1)?.ticket===v.ticket)semantics.at(-1).outcome=v.outcome;
      if(lessons.at(-1)?.ticket===v.ticket)lessons.at(-1).outcome=v.outcome;
      if(intents.at(-1)?.ticket===v.ticket) intents.at(-1).outcome=v.outcome;
      if(controls.at(-1)?.ticket===v.ticket) controls.at(-1).outcome=v.outcome;
      if (principles.at(-1)?.ticket===v.ticket) principles.at(-1).outcome=v.outcome;
    }
  };
  // A sampling prior contains only extents observed in other families.
  // Geometry and the point inverse are computed in this isolated pilot.
  const observations=[];
  const sensor=samples&&(await import('../../src/gsa/sampling.mjs')).receptor(samples,(extent,visible,rows)=>{
    observations.push({...extent,visible:hash(visible),decoded:hash(rows)});
  });
  const perceive=b=>sensor?sensor.read(b):b;
  // From public input to command, including feedback for the preceding
  // action. Exclude environment and IPC waits. Never feed time to the pilot.
  const decisionUs=[];
  let received=performance.now();
  counter?.start();
  const summary=await solo('anonymous',perceive(board),async request=>{
    if(profiling)decisionUs.push(Math.round((performance.now()-received)*1000));
    process.send({kind:'act',request:sensor?sensor.send(request):request});
    const after=await receive();
    received=performance.now();
    return perceive(after);
  },budgets.length,budgets.map(actions=>({actions})),250,examples);
  assert.equal(summary.mode,'gsa-only');
  assert.equal(summary.authority,0);
  assert.equal(summary.actions,Object.values(methods).reduce((x,y)=>x+y,0));
  process.send({kind:'result',summary,methods,feedback,events,shadows,principles,controls,intents,lessons,semantics,experiments,explanations,strategies,competitions,revisions,impact:audit?.(),...(simulations.length?{simulations}:{}),
    ...(telemetry?{unified:{...telemetry.close(),...counter&&{familyMeter:counter.close()},...(profiling?{decisionUs}:{}),...(operations?operations():{})}}:{}),
    ...(auditTables?{separation:auditTables()}:{}),...(sensor?{observations}:{}),
    ...(factored?{factorModules:[...modules].sort()}:{}),
    modules:hash([...modules].sort()),landingLoaded:modules.has('gsa/landing-policy.mjs')});
  // A long level may exceed the IPC socket buffer. Wait until the parent
  // has received the whole record before closing the channel.
  assert.equal((await receive()).kind,'received');
  process.disconnect();
}

function schedule() {
  const historical=JSON.parse(gunzipSync(readFileSync(lab+'I1-native.json.gz'))).games;
  const games=read(lab+'catalog.json').map(({code,levels,group})=>({
    code,levels,group,weight:5000+historical.find(g=>g.code===code).meter.ms
  }));
  assert.equal(new Set(games.map(g=>g.code)).size,137);
  assert.equal(games.reduce((s,g)=>s+g.levels,0),923);
  const bins=Array.from({length:batches},()=>({weight:0,games:[]}));
  for (const g of games.sort((a,b)=>b.weight-a.weight)){
    assert(Number.isFinite(g.weight));
    const bin=bins.reduce((a,b)=>a.weight<=b.weight?a:b);
    bin.games.push(g);
    bin.weight+=g.weight;
  }
  return bins;
}

const view=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});

export async function run(game,fold,budgets,presentation='native',examples,priors) {
  const lens=surface(presentation);
  const {dispatcher}=await import('./native.mjs');
  const seed=parseInt(hash(lens.seedDomain+'/'+game.code).slice(0,8),16);
  const engine=dispatcher(seed);
  return play(game,fold,budgets,lens,examples,priors,engine,seed);
}

// A separate benchmark may provide a parent-side device. The child sees
// exactly the existing public packet and has no handle on that device.
export async function play(game,fold,budgets,lens,examples,priors,engine,seed,samples){
  const started=Date.now();
  let current=await engine.send({type:'load',code:game.code,level:1});
  assert.equal(current.level,1);
  assert.equal(current.levelsCompleted,0);
  assert.equal(current.levelCount,game.levels);
  const opening=hash(view(current)),steps=[];
  const mode=priors?(await import('../unified/restrict.mjs')).preset(process.env.GSA_UNIFIED):process.env.GSA_UNIFIED;
  const child=fork(file,[],{env:{...process.env.SRA_FAMILY_METER==='1'&&{SRA_FAMILY_METER:'1'},SystemRoot:process.env.SystemRoot,GSA_COMPOSE:process.env.GSA_COMPOSE,GSA_UNIFIED:mode,REVISION_CONTROL:process.env.REVISION_CONTROL,COMPETITION_CONTROL:process.env.COMPETITION_CONTROL,STRATEGY_CONTROL:process.env.STRATEGY_CONTROL,CAUSAL_CONTROL:process.env.CAUSAL_CONTROL,HID_IMPACT:process.env.HID_IMPACT,HID_SHADOW:process.env.HID_SHADOW,I1_ARM:'active',GSA_FOLD:priors||/^(?:counted-)?factored/.test(mode??'')?'0':String(fold),
    GSA_A11:'1',GSA_A12:'1',GSA_AN:'1',GSA_NIGHT:'228c',GSA_I16:'1',GSA_I11:'1',GSA_GOAL:'1',
    GSA_ADMISSION:'1',GSA_ROUTING:'1',GSA_I3:'1'}});
  try {
    const exit=once(child,'exit');
    const inbox=[];
    let notify;
    child.on('message',msg=>{
      if (msg.kind==='command-applied') {assert.equal(msg.sicAuthorized,false);return}
      if (msg.kind==='level-started'||msg.kind==='level-finished') return;
      inbox.push(msg);
      notify?.();
    });
    const recovery=/^(?:counted-)?(?:modeling|remedial|factored[a-z]*)$/.test(mode??'');
    const publicView=()=>{
      const visible=view(current);
      const snapshot=lens.observe({...visible,...(recovery?{canUndo:!!current.canUndo,canReset:true}:{})});
      if(recovery&&current.frames?.length>1)
        snapshot.frames=current.frames.map(frame=>lens.observe({...visible,frame}).frame);
      return snapshot;
    };
    child.send({board:publicView(),budgets,examples,priors,samples});
    for (;;) {
      if (!inbox.length) await Promise.race([new Promise(ok=>{notify=ok}),exit]);
      assert(inbox.length,'Pilot exited without a receipt');
      const msg=inbox.shift();
      if (msg.kind==='result'){
        child.send({kind:'received'});
        assert.equal((await exit)[0],0);
        assert.equal(msg.summary.actions,steps.length);
        assert.equal(msg.summary.levels,current.levelsCompleted);
        assert.equal(current.state==='WIN',current.levelsCompleted===game.levels);
        return {...game,seed,fold,budgets,opening,started,ended:Date.now(),state:current.state,
          steps,...msg};
      }
      assert.equal(msg.kind,'act');
      if(recovery&&['undo','reset'].includes(msg.request.type)){
        const action=msg.request.type;
        assert.deepEqual(msg.request,{type:action});
        if(action==='undo')assert(current.canUndo);
        const before=current;
        current=await engine.send({type:action});
        assert.equal(current.level,before.level);
        assert.equal(current.levelsCompleted,before.levelsCompleted);
        steps.push({level:before.level,action,changed:hash(before.frame)!==hash(current.frame),after:hash(view(current))});
        child.send(publicView());
        continue;
      }
      const req=lens.physical(msg.request,current.frame[0].length);
      assert.equal(req.type,'action');
      assert.equal(current.state,'NOT_FINISHED');
      assert(current.availableActionIds.includes(req.actionId));
      const before=current;
      current=await engine.send(req);
      steps.push({level:before.level,action:req.actionId,point:req.data,
        ...(recovery&&current.frames?.length>1?{film:hash(current.frames),images:current.frames.length}:{}),
        changed:hash(before.frame)!==hash(current.frame),after:hash(view(current))});
      child.send(publicView());
    }
  } finally {
    if (child.connected) child.kill();
    engine.close();
  }
}

async function batch(key,out) {
  const {PLAYGROUND_GAMES}=await import('../../src/games/playground-catalog.ts');
  const {deliveryBudgets}=await import('../sic-active-receipts.mjs');
  const bins=schedule();
  const games=bins.flatMap(b=>b.games);
  const selected=/^ss-[0-9]$/.test(key)
    ? games.filter(g=>/^SS\d\d$/.test(g.code)).filter((_,i)=>i%10===Number(key.slice(3)))
    : bins[Number(key)]?.games??games.filter(g=>g.code===key);
  assert(selected.length);
  const shape=({code,levels,group})=>[code,levels,group];
  // Freeze the historical panel while the live catalogue accepts new games.
  const cohort=new Set(games.map(g=>g.code));
  assert.deepEqual(games.map(shape).sort(),PLAYGROUND_GAMES.filter(g=>cohort.has(g.code)).map(shape).sort());
  const folds=read(lab+'I9-training.json').index;
  const source=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  if(process.env.PILOT_SHA) assert.equal(source,process.env.PILOT_SHA);
  mkdirSync(out,{recursive:true});
  const semantic=process.env.HID_SEMANTIC;
  const causal=process.env.HID_CAUSAL;
  const strategy=process.env.HID_STRATEGY;
  const competition=process.env.HID_COMPETITION;
  const revision=process.env.HID_REVISION;
  const arm=revision??competition??strategy??causal??semantic??process.env.HID_MODEL;
  if(revision){
    assert(!process.env.GSA_COMPOSE&&!process.env.HID_SHADOW&&!process.env.HID_IMPACT&&!process.env.HID_VIEW);
    assert.equal(process.env.GITHUB_ACTIONS,'true');
    assert(!competition&&!strategy&&!causal&&!semantic&&!process.env.HID_MODEL);
    assert(['base','first','blocked','full','fresh','fixed','outside','reference'].includes(arm));
    for(const k of ['CAUSAL','STRATEGY','COMPETITION','REVISION']) delete process.env[k+'_CONTROL'];
    if(['base','reference'].includes(arm))process.env.REVISION_CONTROL='off';
    if(['fresh','fixed'].includes(arm))process.env.REVISION_CONTROL=arm;
  }else if(arm)process.env.REVISION_CONTROL='off';
  if(competition){
    assert.equal(process.env.GITHUB_ACTIONS,'true');
    assert(!strategy&&!causal&&!semantic&&!process.env.HID_MODEL);
    assert(['base','focus','full','fresh','fixed','outside','reference'].includes(arm));
    delete process.env.CAUSAL_CONTROL;
    delete process.env.STRATEGY_CONTROL;
    delete process.env.COMPETITION_CONTROL;
    if(['base','reference'].includes(arm))process.env.COMPETITION_CONTROL='off';
    if(['fresh','fixed'].includes(arm))process.env.COMPETITION_CONTROL=arm;
  }else if(arm&&!revision)process.env.COMPETITION_CONTROL='off';
  if(strategy){
    assert.equal(process.env.GITHUB_ACTIONS,'true');
    assert(!causal&&!semantic&&!process.env.HID_MODEL);
    assert(['focus','base','full','fresh','outside','reference','direct'].includes(arm));
    delete process.env.CAUSAL_CONTROL;
    delete process.env.STRATEGY_CONTROL;
    if(['base','reference'].includes(arm))process.env.STRATEGY_CONTROL='off';
    if(['direct','fresh'].includes(arm))process.env.STRATEGY_CONTROL=arm;
  }else if(arm&&!competition&&!revision)process.env.STRATEGY_CONTROL='off';
  if(causal){
    assert.equal(process.env.GITHUB_ACTIONS,'true');
    assert(['focus','base','full','fresh','outside','reference'].includes(arm));
    if(['base','reference'].includes(arm))process.env.CAUSAL_CONTROL='off';
    else if(arm==='fresh')process.env.CAUSAL_CONTROL='fresh';
    else delete process.env.CAUSAL_CONTROL;
  }
  if(arm&&!causal&&!strategy&&!competition&&!revision)assert(/^(base|[ABCDE]|cross)$/.test(arm));
  for(const g of selected){
    // Only in the disposable experiment checkout, before the anonymous
    // child exists. No folder of alternatives or group key enters its input.
    let modelDigest;
    if(causal||strategy||competition||revision){
      if(revision&&['first','blocked'].includes(arm)&&!read('docs/hid/HID-13/focus.json')[arm].includes(g.code))continue;
      if(arm==='focus'&&!read('docs/hid/'+(competition?'HID-12':strategy?'HID-11':'HID-10')+'/focus.json').includes(g.code))continue;
      const exclude=['outside','reference'].includes(arm);
      const parts=[];
      for(const [stage,file] of [['08','taught-model'],['09','semantic-prior']]){
        const table=exclude?'outside-'+g.group:'E';
        const content=readFileSync('docs/hid/HID-'+stage+'/'+table+'.mjs','utf8').replaceAll('\r\n','\n');
        const path='src/gsa/'+file+'.mjs';
        if(exclude)writeFileSync(path,content);
        else assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),content);
        parts.push(content);
      }
      modelDigest=hash(parts);
    }else if(arm){
      assert.equal(process.env.GITHUB_ACTIONS,'true');
      const table=arm==='cross'?'outside-'+g.group:arm;
      const text=semantic?(arm==='base'?'export default {};\n':readFileSync('docs/hid/HID-09/'+table+'.mjs','utf8').replaceAll('\r\n','\n')):arm==='base'?'export default {actions:{},sites:{},effects:{},support:{}};\n':
        readFileSync('docs/hid/HID-08/'+table+'.mjs','utf8').replaceAll('\r\n','\n');
      writeFileSync(semantic?'src/gsa/semantic-prior.mjs':'src/gsa/taught-model.mjs',text);
      modelDigest=hash(text);
    }
    const budgets=deliveryBudgets(g.code,g.levels).map(b=>b.actions);
    assert(Number.isInteger(folds[g.code]));
    const r=await run(g,folds[g.code],budgets);
    const projection=process.env.HID_VIEW;
    const receipt={source,arm,modelDigest,...(projection?{projection,
        variant:process.env.REVISION_CONTROL==='off'?'base':'full'}:{}),runner:process.env.GITHUB_SHA,batch:key,node:process.version,...r};
    writeFileSync(out+'/'+g.code+'.json',JSON.stringify({receipt,sha256:hash(receipt)}));
    console.log(g.code,r.summary.levels,r.summary.actions,r.summary.reason,r.events.length);
  }
}
if (process.send) await decide();
else if (process.argv[1]===file) await batch(process.argv[2],process.argv[3]);
