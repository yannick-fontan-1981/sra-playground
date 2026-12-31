// Native public-only protocol. This is an examiner. A learner has no
// access to the saved commands or to the truth of the simulator.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,game,read,save} from './harness.mjs';
import {settings} from './access-baseline.mjs';
import {play} from './continuous-play.mjs';
import {distribution,policies,sourceRevision} from './project-occasions.mjs';
import {registry,openCode,openFixed} from './discovery-roster.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

const stable={...settings,composeAccess:true,exportAccess:true,functional:true,
  recoverFunctions:true,publishInquiry:true,groundInquiry:true,...policies.relayStores};
const adaptive={...stable,observedActions:true,invertOcclusion:true,scopeEffect:true,
  allocateControls:true,sharePlaces:true,reviseControls:true};
const conditions={stable,adaptive,direct:{...adaptive,direct:true}};
const fields={...adaptive,interpretFields:true};
const shared={stable:adaptive,adaptive:fields,direct:{...fields,direct:true}};
const at=[0,1,2,4,8];
const ordinary=b=>({frame:b.frame,level:b.level,levelsCompleted:b.levelsCompleted,
  state:b.state,availableActionIds:b.availableActionIds});
const control=s=>typeof s.action==='number'?{d:s.action,...s.point&&{p:[s.point.x,s.point.y]}}:{host:s.action};
function principal(p){
  if(!p)return;
  if(p.field)return {field:p.field};
  const {goals,gap,project,laws,preview,displacement}=p;
  return {goals,gap,claims:laws,project:project&&{
    intent:project.intent,length:project.length,assumptions:project.assumptions},
    forecast:displacement?.forecast??preview?.op,
    ...(displacement&&{objects:displacement.positions,rules:displacement.operators})};
}
function answer(r){
  if(!r)return;
  if(r.field){const {terms,...field}=r.field;return {field}}
  const {status,left,prior,explained,changed,compatible,learned,aligned,predicted,revised,forecast}=r;
  return {status,left,prior,explained,changed,compatible,learned,aligned,predicted,revised,forecast};
}
export function failure(reason){
  if(!reason)return 'unreported';
  if(/limit|resource|fund|afford|budget|exhaust/.test(reason))return 'budget';
  if(/unrecognized-scene|unrecognized|frame-of-reference/.test(reason))return 'reading';
  if(/goal/.test(reason))return 'goal';
  if(/no-supported-project/.test(reason))return 'project';
  if(/repeated|unavailable/.test(reason))return 'action';
  return 'other';
}
function timers(){
  let left=initialEffort(),peak=0;
  const fields=['total','sensors','projection','consultation','search','arbitration','other'];
  const data=Object.fromEntries(fields.map(k=>[k,[]]));
  const used=Object.fromEntries(Object.keys(left).map(k=>[k,0]));
  return {
    add(d,credit){
      assert(d.branches<=32&&d.branches>=0);
      peak=Math.max(peak,d.branches);
      for(const k of fields){
        const value=k==='other'?Math.max(0,d.total-d.search-d.sensors):d[k]??0;
        assert(Number.isFinite(value)&&value>=0);
        data[k].push(value);
      }
      for(const k of Object.keys(used)){
        const n=left[k]-d.effort[k];
        assert(Number.isInteger(n)&&n>=0&&d.effort[k]>=0,'Invalid '+k);
        used[k]+=n;
      }
      left=credit?initialEffort():{...d.effort};
    },
    finish(){return {used,peak,clocks:Object.fromEntries(fields.map(k=>[k,distribution(data[k])]))}}
  };
}

function capture(name,observer,controls){
  const model=createLearner({...controls[name],reportEffort:true,...observer&&{conserveEffort:true}});
  const all=[],pending={};
  return {learner:{
    consider(input){
      const {frame,menu,remaining}=input;
      const result=model.consider(input);
      const {reason,effort,branches}=model.effort();
      const candidate=result?.command;
      const prior={image:digest(frame),menu,remaining,effort,branches,reason,
        candidate,terminal:result?.terminal,proof:principal(result?.proof)};
      const row={prior:structuredClone(prior),sealed:digest(prior)};
      pending.row=row;
      all.push(row);
      return result;
    },
    commit({command}){
      const r=model.commit({command});
      const p=pending.row;
      p.chosen={command:structuredClone(command),prior:p.sealed,forecast:answer(r)};
      p.frozen=digest(p.chosen);
      return r;
    },
    receive(result){
      const p=pending.row;
      assert.equal(digest(p.prior),p.sealed);
      assert.equal(digest(p.chosen),p.frozen);
      const receipt=model.receive(result);
      p.reply={credit:result.credit,...(!result.credit&&{image:digest(result.frame)}),answer:answer(receipt)};
      return receipt;
    },
    boundary(t){
      if(t?.host&&pending.row&&!pending.row.reply)pending.row.restore=t.host;
      model.boundary(t);
    }
  },all,statistics(){
    const {diagnostics}=model.report(),t=timers();
    const entered=all.filter(r=>!r.unavailable);
    assert.equal(entered.length,diagnostics.length);
    for(const [i,d]of diagnostics.entries())t.add(d,entered[i].reply?.credit);
    return t.finish();
  }};
}

export function episodes(all){
  const result=[];
  let episode;
  for(const [i,row] of all.entries()){
    if(!episode){
      episode={offset:i,frames:0,received:0,offers:0,denials:{},points:{},credits:0,align:0};
      result.push(episode);
    }
    const t=episode.frames++,p=row.prior;
    const command=row.chosen?.command;
    if(at.includes(t))episode.points[t]=row;
    if(p.candidate){
      episode.offers++;
      episode.firstOffer??=t;
      if(command){
        if(agrees(command,p.candidate))episode.align++;
        else if(episode.firstDifferent==null){episode.firstDifferent=t;episode.points[t]=row}
      }
    }else{
      const reason=p.reason??'unspecified';
      episode.denials[reason]=(episode.denials[reason]??0)+1;
      if(episode.firstBlock==null){episode.firstBlock=t;episode.points[t]=row;episode.failure=failure(reason)}
    }
    if(episode.firstOffer===t)episode.points[t]=row;
    if(row.reply||row.restore)episode.received++;
    if(row.reply?.credit){episode.credits++;episode=undefined}
  }
  return result;
}

async function fixed(row,clients){
  const service=dispatcher(row.seed);
  try{
    let scene=await service.send({type:'load',code:row.code,level:1});
    assert.equal(digest(ordinary(scene)),row.opening);
    let used=0;
    for(const step of row.steps){
      const {frame,availableActionIds:menu,level}=scene;
      const remaining=game.get(row.code).budgets[level-1]-used++;
      assert.equal(level,step.level);
      assert(remaining>0);
      const host=typeof step.action==='string';
      const active=scene.state==='NOT_FINISHED'&&menu.length>0;
      if(active)for(const c of clients)c.player.consider({frame,menu,remaining});
      if(host){
        assert.equal(step.action,'undo');
        assert(scene.canUndo);
      }else{
        assert(active);
        for(const c of clients)c.player.commit(control(step));
      }
      const next=await service.send(host?{type:step.action}:
        {type:'action',actionId:step.action,...step.point&&{data:step.point}});
      assert.equal(digest(ordinary(next)),step.after);
      assert.equal(digest(next.frame)!==digest(frame),step.changed);
      if(step.film){
        assert.equal(next.frames.length,step.images);
        assert.equal(digest(next.frames),step.film);
      }
      const credit=next.levelsCompleted>scene.levelsCompleted;
      if(credit)used=0;
      for(const c of clients){
        if(!host)c.player.receive({credit,frame:next.frame,menu:next.availableActionIds});
        else if(active)c.player.restore(step.action);
        else{
          c.player.boundary({host:step.action});
          c.tracker.all.push({restore:step.action,prior:{remaining,image:digest(frame),menu:[],reason:'host-only'},unavailable:true});
        }
      }
      scene=next;
    }
    assert.equal(scene.levelsCompleted,row.won);
    assert.equal(scene.state,'WIN');
  }finally{service.close()}
}
function result(tracker){
  const rows=tracker.all;
  const chronology=episodes(rows);
  const signature=digest(rows.map(t=>[t.prior.image,t.prior.candidate,t.prior.reason,t.prior.terminal,t.reply]));
  return {chronology,signature,count:rows.length,...tracker.statistics()};
}
export async function diagnose(code,mode,withFields=false){
  const controls=withFields?shared:conditions;
  const origin=openCode(code);
  assert(['prefix','solo'].includes(mode));
  const started=performance.now(),cpu=process.cpuUsage(),peak=process.resourceUsage().maxRSS;
  let arms={};
  if(mode==='prefix'){
    const clients=Object.keys(controls).map(name=>{
      const tracker=capture(name,true,controls);
      return {name,tracker,player:new PublicLearner(tracker.learner)};
    });
    const row=openFixed(code);
    await fixed(row,clients);
    for(const {name,tracker}of clients){
      const details=result(tracker);
      assert.equal(details.count,row.steps.length);
      assert.equal(details.chronology.length,origin.levels);
      arms[name]={hash:row.hash,...details};
    }
  }else{
    for(const name of Object.keys(controls)){
      const tracker=capture(name,false,controls);
      const row=await play(code,{mode:'solo',retain:false,factory:()=>tracker.learner});
      const details=result(tracker);
      const {won,finished,hash,stopped,cost,cpuUs,steps,proof}=row;
      assert.equal(proof.hash,hash);
      assert.equal(steps.length,proof.count);
      assert.equal(details.chronology.reduce((s,t)=>s+t.credits,0),won);
      arms[name]={won,finished,hash,stopped,cost,cpuUs,steps,proof,...details};
    }
    if(origin.population==='A'){
      const prior=read('docs/unified/evidence/U686b-projects.json.gz');
      const h=prior.arms.relayStores.records.find(t=>t.code===code);
      assert.equal(h.hash,arms.stable.hash);
    }
  }
  const time=process.cpuUsage(cpu),elapsedMs=performance.now()-started;
  assert(elapsedMs<600000);
  return {origin,mode,arms,cpuUs:time.user+time.system,elapsedMs,
    peakBeforeKiB:peak,peakKiB:process.resourceUsage().maxRSS,memory:process.memoryUsage()};
}

export function schedule(){
  return ['prefix','solo'].flatMap(mode=>['B','A'].flatMap(population=>
    registry.filter(t=>t.population===population).map(t=>({code:t.code,mode}))));
}
export async function run(root,part=0,workers=1,withFields=false){
  const source=sourceRevision();
  const options=digest(withFields?shared:conditions);
  for(const [i,{code,mode}] of schedule().entries()){
    if(i%workers!==part)continue;
    const path=join(root,mode+'-'+code+'.json.gz');
    if(existsSync(path)){
      const done=read(path);
      assert.equal(done.source,source);
      assert.equal(done.options,options);
      continue;
    }
    const item=await diagnose(code,mode,withFields);
    assert.equal(sourceRevision(),source);
    save(path,{source,options,...item});
    console.log(mode,code,...Object.values(item.arms).map(a=>a.won??a.chronology.filter(t=>t.offers).length),Math.round(item.elapsedMs));
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, ,root,i,n]=process.argv;
  await run(root,+i,+n,process.argv[5]==='fields');
}
