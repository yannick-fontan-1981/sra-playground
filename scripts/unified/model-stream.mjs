// Fixed public trajectories. The recorded native commands drive the world,
// never the candidate. All comparisons of rival claims are examiner-only.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,game,joint,read,save} from './harness.mjs';
import {sourceRevision,distribution} from './project-occasions.mjs';
import {cohort} from './coupling-comparison.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {publicPolicy,completeProjection} from '../../src/gsa/factors/model-advisor.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {assessOutcome} from '../../src/gsa/factors/model-outcome.mjs';
import {projectedCommands} from './model-alternatives.mjs';
const old='8838857a0f115616bf839a9561d211428f1a134d';
const edition='factoredmodelregionrecorded';
const header=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
const played=t=>({d:t.command,...t.point&&{p:[t.point.x,t.point.y]}});
const go=(d,t)=>d.send({type:'action',actionId:t.d,...t.p&&{data:{x:t.p[0],y:t.p[1]}}});
const base=publicPolicy(configuration(edition));
const updated={...base,positionStudy:true,retainLaws:true,distinguishSource:true,mobileSupport:true,priceStock:true};
const recover={...updated,recoverOrder:true};
const local={...recover,separateReads:true};
export const profiles={original:base,updated,recover,join:{...recover,rejoinOnly:true},
  local,algebra:{...local,separateOnly:true},observe:{...local,auditRecovery:true},direct:{...local,direct:true}};

export function records(){
  const data=read('docs/unified/evidence/U671t-model.json.gz');
  assert.equal(data.source,old);
  const t=data.runs.find(t=>t.tag==='U671q');
  assert.equal(t.policy,'counted-'+edition);
  assert.deepEqual(t.records.map(t=>t.code).sort(),cohort);
  assert.deepEqual([t.won,t.gestures,t.undo,t.reset],[80,4231,0,0]);
  for(const r of t.records){
    assert(r.won===r.levels&&r.answered.length===r.gestures);
    assert(r.answered.every((s,i)=>s.at===i+1&&s.prior?.derivation?.reason));
  }
  return t.records;
}

function visit(r,t,bill,before,menu,remaining,check){
  const reference=t.prior.derivation;
  const why=r?'offered':bill.reason;
  if(check){
    assert.equal(why,reference.reason,'reader stop at '+t.at);
    assert.equal(digest(r?.command??null),digest(t.prior.proposed??null),'order at '+t.at);
    if(r){
      assert.equal(r.proof.project.intent,t.prior.project);
      assert.equal(r.proof.project.length,t.prior.length);
      assert.equal(digest(r.proof.evidence?.alternatives??null),digest(reference.forecasts??null));
    }
  }
  const billOf={};
  for(const [k,n]of Object.entries(before)){
    const charged=n-bill.effort[k];
    assert(Number.isInteger(charged)&&charged>=0&&bill.effort[k]>=0);
    if(charged)billOf[k]=charged;
  }
  const row={at:t.at,level:t.level,why,bill:billOf,
    ...(why==='search-limit'&&{exhausted:Object.keys(bill.effort).filter(k=>!bill.effort[k])})};
  if(!r)return row;
  const {proof:p}=r;
  const same=agrees(r.command,played(t));
  const complete=completeProjection(r,remaining);
  const status=assessOutcome(r,complete).status;
  return {...row,same,status,complete,intent:p.project.intent,first:r.command,length:p.project.length,
    signature:digest([p.evidence?.alternatives,p.evidence?.scope?.states]),
    continuing:!!p.continuing,...(p.recovery&&{recovery:p.recovery}),
    ...(complete&&status==='supported'&&{commands:projectedCommands(p,menu)})};
}
export async function stream(index,profile){
  const source=sourceRevision(),r=records()[index];
  assert(r&&cohort.includes(r.code)&&Object.hasOwn(profiles,profile));
  const seed=joint.witnesses.find(t=>t.code===r.code).joint.seed;
  const d=dispatcher(seed),observations=[],path=[];
  const options=profiles[profile],channel=new PublicLearner(createLearner(options));
  const started=process.cpuUsage();
  let used=0,last=initialEffort();
  try{
    let b=await d.send({type:'load',code:r.code,level:1});
    const opening=header(b);
    for(const t of r.answered){
      const remaining=game.get(r.code).budgets[b.level-1]-used,menu=b.availableActionIds;
      assert.equal(t.level,b.level);
      const z=channel.consider({frame:b.frame,menu,remaining});
      const bill=channel.reader.effort();
      const row=visit(z,t,bill,last,menu,remaining,profile==='original');
      const cmd=played(t);
      assert(menu.includes(cmd.d));
      channel.commit(cmd);
      const a=await go(d,cmd),credit=a.levelsCompleted>b.levelsCompleted;
      path.push({level:b.level,action:cmd.d,point:t.point,
        ...(a.frames?.length>1?{film:digest(a.frames),images:a.frames.length}:{}),
        changed:digest(b.frame)!==digest(a.frame),after:header(a)});
      const receipt=channel.receive({credit,frame:a.frame,menu:a.availableActionIds});
      const settled=channel.reader.effort();
      for(const [k,n]of Object.entries(bill.effort)){
        const extra=n-settled.effort[k];
        assert(Number.isInteger(extra)&&extra>=0&&settled.effort[k]>=0);
        if(extra)row.bill[k]=(row.bill[k]??0)+extra;
      }
      row.branches=settled.branches;
      if(credit)row.credit=true;
      if(receipt?.continued)row.continued=true;
      if(receipt?.recovery)row.proof=receipt.recovery;
      if(receipt?.revised||receipt?.revealed||receipt?.scope||receipt?.left<receipt?.prior)
        row.revision={status:receipt.status,revised:receipt.revised,links:receipt.revealed,
          left:receipt.left,prior:receipt.prior,scope:receipt.scope};
      observations.push(row);
      last=credit?initialEffort():settled.effort;
      used=credit?0:used+1;
      b=a;
    }
    assert.equal(b.levelsCompleted,r.levels);
    assert.equal(digest(path),r.hash);
    const cpu=process.cpuUsage(started),diagnostics=channel.reader.report().diagnostics;
    assert.equal(diagnostics.length,path.length);
    assert.equal(sourceRevision(),source);
    const features=['total','sensors','search','projection','arbitration','consultation','other'];
    return {profile,source,code:r.code,hash:r.hash,opening,path,version:digest(options),observations,
      cpuUs:cpu.system+cpu.user,peakKiB:process.resourceUsage().maxRSS,
      times:Object.fromEntries(features.map(k=>[k,distribution(diagnostics.map(t=>
        k==='other'?Math.max(0,t.total-t.sensors-t.search):t[k]))]))};
  }finally{d.close()}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [profile,index,file]=process.argv.slice(2);
  assert(file&&!existsSync(file));
  const r=await stream(Number(index),profile);
  save(file,r);
  const tally=(key)=>r.observations.filter(t=>t.why===key).length;
  console.log(r.profile,r.code,tally('offered'),tally('search-limit'),r.observations.filter(t=>t.commands).length);
}
