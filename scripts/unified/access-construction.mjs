// Admission-only bench. The observer never sees the game code, an
// existing action or the plan the examiner will compare it against.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest} from './harness.mjs';
import {play} from './continuous-play.mjs';
import {commonPlaces,settings} from './access-baseline.mjs';
import {examine} from './access-sharing.mjs';
import {profile,compare} from './access-experiment.mjs';
import {AccessArbiter} from '../../src/gsa/factors/access-arbiter.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';

const modular={composeAccess:true};
export const variations={
  before:{},build:modular,local:{...modular,direct:true},relay:{...modular,joint:true},
  omit:{joint:true},separate:{...modular,joint:true,noFacts:true},
  noTopology:{...modular,withdraw:['world.terrain.flood']},
  noOrder:{...modular,withdraw:['reasoning.planning.strips']},
  noReview:{...modular,withdraw:['mobilization.continuity.obligations']},
  noExchange:{...modular,noExchange:true},
  noRecovery:{...modular,noRecovery:true},
  noTest:{...modular,noPreparatoryTest:true}
};
const readPosition=(d,k)=>{
  const e=d?.before.q?.evidence??d?.before.candidate?.proof.evidence;
  return e?.frame.centers[e?.prior.agents[k]];
};
const dataFor=(d,i)=>{
  const {ordinary,candidate,selected,comparison}=d.before;
  return {i:i+1,first:ordinary?.command,second:candidate?.command,selected,
    reason:comparison?.reason,credit:d.credit};
};
const freeze=v=>digest(v??null);
function anonymized(decisions){
  // Equal hypotheses and public choices in the direct control. Source
  // paths and costs are deliberately excluded from this extra comparison.
  return digest(decisions.map(d=>{
    const {candidate:c,q}=d.before,r=d.replyA;
    const p=c?.proof;
    return {command:c?.command,position:q?.evidence?.prior,alternatives:q?.evidence?.alternatives,
      goals:p?.goals,laws:p?.laws,scope:p?.evidence?.scope,phases:p?.project?.phases,
      reply:r?.status,left:r?.left,revised:r?.revised,continued:r?.continued,credit:d.credit};
  }));
}
export function describe(row,data){
  const projects=[],passages=[],decisions=[],forms=new Set(),used={},requested={};
  let decisionsWithForecast=0,offered=0,excluded=0,revisions=0,opposed=0,interventions=0;
  const ticks=data.diagnostics,latencies=data.latencies;
  assert(row.proof.count===row.decisions.length&&ticks.length>=row.proof.count);
  for(const [i,d]of row.decisions.entries()){
    const {candidate,ordinary,selected,comparison}=d.before,p=candidate?.proof;
    const r=d.replyA,step=row.steps[i];
    if(p)offered++;
    if(ordinary&&comparison?.prefer)interventions++;
    if(d.before.q?.evidence?.alternatives?.length)decisionsWithForecast++;
    if(r?.revised)revisions++;
    if(Number.isInteger(r?.prior)&&Number.isInteger(r.left))excluded+=Math.max(0,r.prior-r.left);
    const anchor={...dataFor(d,i),step:step.action,point:step.point,
      prior:i?row.steps[i-1].after:row.opening,after:step.after};
    decisions.push(anchor);
    for(const t of [...p?.calculations??[],...r?.calculations??[]]){
      requested[t.term]=(requested[t.term]??0)+1;
      for(const form of t.used??[]){
        forms.add(form);
        used[form]=(used[form]??0)+1;
      }
    }
    if(p?.project?.phases){
      const start=p.project.phases;
      const trace=[];
      for(let j=i;j<i+p.project.length&&j<row.decisions.length;j++){
        const {before,replyA,credit}=row.decisions[j];
        const intention=before.candidate?.proof;
        const alive=j===i||!!intention?.continuing;
        if(!alive)break;
        trace.push({i:j+1,chosen:before.selected,aligned:replyA?.aligned,explained:replyA?.explained,
          continued:replyA?.continued,status:replyA?.status,credit});
        if(credit||!replyA?.continued)break;
      }
      projects.push({...anchor,phases:start,role:p.role,laws:p.laws,goals:p.goals,conditions:p.open,
        trace,intent:p.project.intent,expectedCount:p.project.length,
        assumption:p.project.assumptions,remaining:p.remaining,effort:p.effort,
        premises:p.access?.items,questions:p.calculations.map(({term,used,source,status})=>({term,used,source,status}))});
    }
    for(const x of p?.access?.items??[]){
      const y=r?.accessReview?.items?.find(t=>t.id===x.id);
      if(!y||y.status!=='crossed')continue;
      assert(x.visited&&!d.credit);
      const prior=readPosition(d,x.actor),actual=readPosition(row.decisions[i+1],x.actor);
      assert.deepEqual(prior,x.via);
      assert.deepEqual(y.position,x.beyond);
      if(actual)assert.deepEqual(actual,y.position);
      if(y.open===false)opposed++;
      passages.push({...anchor,request:x,receipt:y,priorPosition:prior,nextReading:actual});
    }
  }
  const maxBranches=Math.max(...ticks.map((t,j)=>t.branches+(latencies[j]?.branches??0)));
  assert(maxBranches<=32);
  return {code:row.code,opening:row.opening,hash:row.hash,replay:row.proof.count,won:row.won,
    stopped:row.stopped,cost:row.cost,projects,passages,decisions,maxBranches,decisionsWithForecast,
    offered,excluded,revisions,opposed,interventions,forms:[...forms].sort(),used,requested,
    observations:anonymized(row.decisions),profile:profile(row,data),
    terminal:freeze(row.terminal),timings:latencies.reduce((n,t)=>n+t.access,0)};
}

export async function assess(code,config){
  assert(commonPlaces.includes(code));
  const {joint,noFacts,...params}=config;
  const policy={...settings,exportAccess:true,...params};
  if(joint){
    const {row,data}=await examine(code,{policy,options:{nominate:true,bindEntry:true,noFacts},
      make:opts=>new AccessArbiter(opts)});
    return describe(row,data);
  }
  let learner;
  const row=await play(code,{mode:'solo',factory:()=>learner=createLearner(policy)});
  return describe(row,{diagnostics:learner.report().diagnostics,latencies:[]});
}
export async function run(keys,output,places=commonPlaces,modes=variations){
  const prior=read('docs/unified/evidence/C2a-access.json.gz').rows;
  const arms=[];
  for(const key of keys){
    assert(Object.hasOwn(modes,key));
    const config=modes[key],rows=[];
    for(const code of places){
      const item=await assess(code,config);
      const old=prior.find(t=>t.code===code&&t.mode===(config.joint?'vacant':'solo'));
      assert.equal(old.opening,item.opening);
      if(key==='before'||key==='omit')assert.equal(old.hash,item.hash);
      item.delta=item.won-old.won;
      rows.push(item);
      console.log(key,code,item.won,item.replay,item.projects.length,item.delta,item.maxBranches);
    }
    arms.push({key,config,rows,won:sum(rows,t=>t.won),steps:sum(rows,t=>t.replay),
      lost:rows.filter(t=>t.delta<0).map(t=>t.code),gained:rows.filter(t=>t.delta>0).map(t=>t.code)});
  }
  const pairs=[];
  for(const [i,a]of arms.entries())for(const b of arms.slice(i+1)){
    const changes=a.rows.map((t,k)=>compare(t,b.rows[k])).filter(Boolean);
    const beliefs=a.rows.flatMap((t,k)=>t.observations===b.rows[k].observations?[]:[t.code]);
    pairs.push({a:a.key,b:b.key,changes,beliefs});
    assert.equal(sum(changes,t=>t.delta),b.won-a.won);
  }
  const result={version:1,arms,pairs};
  if(output)save(output,result);
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const keys=process.argv.slice(3);
  assert(keys.length);
  await run(keys,process.argv[2]);
}
