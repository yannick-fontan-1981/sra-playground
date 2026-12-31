import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {commonPlaces,settings} from './access-baseline.mjs';
import {examine,Witness,report} from './access-sharing.mjs';
import {independent} from './access-independent.mjs';
import {read,save,digest,sum} from './harness.mjs';
import {AccessArbiter} from '../../src/gsa/factors/access-arbiter.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';

// This named intervention is independent of which supports might become
// necessary. It is never part of the default reader or the outside panel.
class NearGoal extends Witness{
  propose(scene,menu,remaining){
    const plan=super.propose(scene,menu,remaining);
    this.local=0;
    const offer=independent(this,plan,menu);
    if(!offer)return plan;
    this.plan=undefined;
    return this.offered=offer;
  }
}
const make=options=>new AccessArbiter(options);
const contender=options=>new NearGoal(options);
export const cases={
  ordinary:{},authority:{nominate:true},near:{short:true},defend:{short:true,nominate:true},
  schedule:{short:true,bindEntry:true,nominate:true},passive:{short:true,bindEntry:true},
  relay:{bindEntry:true,nominate:true},
  noFacts:{short:true,bindEntry:true,nominate:true,noFacts:true},
  noTime:{short:true,bindEntry:true,nominate:true,noObligation:true},
  noReview:{short:true,bindEntry:true,nominate:true,noRevision:true},
  direct:{short:true,bindEntry:true,nominate:true,direct:true},
  unjoined:{bindEntry:true,nominate:true,noFacts:true},undated:{bindEntry:true,nominate:true,noObligation:true},
  unrevised:{bindEntry:true,nominate:true,noRevision:true},local:{bindEntry:true,nominate:true,direct:true},
  monitor:{bindEntry:true}
};
const pct=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1]:0;
export function profile(row,data){
  const ticks=data.diagnostics;
  const metrics=Object.fromEntries(['total','before','sensors','search','consultation','access','actual','after'].map(k=>{
    const ms=ticks.map(t=>t[k]??0);
    return [k,{n:ms.length,total:sum(ms),p95:pct(ms),peak:Math.max(0,...ms)}];
  }));
  const spent={search:0,edges:0,walks:0};
  for(const [i,t]of ticks.entries()){
    if(!t.effort||!row.decisions[i]?.credit&&i<ticks.length-1)continue;
    for(const [key,m]of Object.entries({search:60000,edges:300000,walks:8})){
      assert(t.effort[key]>=0&&t.effort[key]<=m);
      spent[key]+=m-t.effort[key];
    }
  }
  return {metrics,spent,incumbent:row.ordinary?.times,challenger:row.challenger?.times,
    elapsed:row.elapsedMs,cpuUs:row.cpuUs};
}
// Examiner only. Re-anchor the predecessor's prediction in the next
// publicly inferred state, not in the original projected trajectory.
function receipt(row,i,x){
  const steps=[];
  for(let j=i;j<row.decisions.length&&j<=i+3;j++){
    const d=row.decisions[j];
    const r=d.replyA?.accessReview?.items.find(t=>t.id===x.id);
    const step=row.steps[j];
    const next=row.decisions[j+1]?.before;
    const actual=next?.q?.evidence??next?.candidate?.proof?.evidence;
    const seen=actual&&!d.credit?actual.frame.centers[actual.prior.agents[x.actor]]:undefined;
    if(r?.position&&seen)assert.deepEqual(r.position,seen);
    steps.push({ordinal:j+1,op:step.action,point:step.point,
      after:step.after,status:r?.status,progress:r?.progress,observed:r?.position,seen,open:r?.open});
    if(d.credit||r?.status==='crossed'||r?.status==='revised'||r?.status==='expired')break;
  }
  return {id:x.id,steps};
}
function summary(row,data){
  const a=report(row,data);
  const conclusions={},readings={},duty={},evidence=[];
  let local=0,motion=0,maxBranches=0,compared=0,offers=0,shifts=0,different=0;
  const add=(table,name)=>table[name]=(table[name]??0)+1;
  const decisions=[];
  for(const [i,d]of row.decisions.entries()){
    const {comparison:q,ordinary,candidate,selected}=d.before;
    const distinct=!!ordinary&&!!candidate&&!agrees(ordinary.command,candidate.command);
    if(distinct)different++;
    if(ordinary?.proof.local)offers++;
    if(selected&&ordinary)shifts++;
    if(distinct&&q.rows.length)compared++;
    local+=q.cost.local??0;motion+=q.cost.transitions;
    const total=data.diagnostics[i].branches+data.latencies[i].branches;
    maxBranches=Math.max(maxBranches,total);
    assert(total<=32,'total account');
    for(const [k,t]of q.rows.entries()){
      if(t.duty)add(duty,t.duty);
      if(t.conclusion)add(conclusions,t.conclusion);
      const review=data.history[i][k];
      if(review.verdict)add(readings,review.verdict);
      if(review.release)add(readings,review.release);
    }
    const record={i:i+1,ordinal:q.at,prior:i?row.steps[i-1].after:row.opening,after:row.steps[i].after,
      first:ordinary?.command,second:candidate?.command,selected,reconsidered:q.nomination,reason:q.reason};
    decisions.push({...record,step:row.steps[i].action,point:row.steps[i].point});
    if(distinct&&q.rows.length)evidence.push({...record,items:candidate.proof.access.items,
      rows:q.rows,cost:q.cost,reply:data.history[i],credit:d.credit,
      ...q.nomination&&{follow:candidate.proof.access.items.map(x=>receipt(row,i,x))}});
  }
  return {...a,profile:profile(row,data),local,motion,maxBranches,compared,offers,shifts,different,conclusions,readings,duty,evidence,decisions};
}

export async function one(code,key){
  assert(commonPlaces.includes(code)&&Object.hasOwn(cases,key));
  const options=cases[key];
  const exp={policy:{...settings,...options.direct&&{direct:true}},options,make,
    ...options.short&&{contender}};
  const {row,data}=await examine(code,exp);
  return summary(row,data);
}
export function compare(a,b){
  assert.equal(a.opening,b.opening);
  const shorter=Math.min(a.decisions.length,b.decisions.length);
  let n=0;
  for(;n<shorter;n++){
    const u=a.decisions[n],v=b.decisions[n];
    if(u.step!==v.step||digest(u.point??null)!==digest(v.point??null))break;
    assert.equal(u.after,v.after);
  }
  if(a.hash===b.hash){assert(n===a.replay&&n===b.replay);return}
  const prefix=t=>t.decisions[n]?.prior??(n?t.decisions[n-1]?.after:t.opening);
  assert.equal(prefix(a),prefix(b));
  return {code:a.code,step:n+1,control:a.decisions[n],treatment:b.decisions[n],
    delta:b.won-a.won,commands:b.replay-a.replay};
}
export async function run(keys,target){
  assert(keys.length&&keys.every(k=>Object.hasOwn(cases,k)));
  const base=read('docs/unified/evidence/C2a-access.json.gz').rows.filter(t=>t.mode==='vacant');
  const arms=[];
  for(const key of keys){
    const rows=[];
    for(const [i,code]of commonPlaces.entries()){
      const r=await one(code,key);
      if(key==='ordinary')assert.equal(r.hash,base[i].hash);
      rows.push(r);
      console.log(key,code,r.won,r.replay,r.different,r.compared,r.shifts,JSON.stringify(r.conclusions));
    }
    arms.push({key,options:cases[key],rows,won:sum(rows,t=>t.won),steps:sum(rows,t=>t.replay),
      cpuUs:sum(rows,t=>t.cpuUs),transitions:sum(rows,t=>t.motion),local:sum(rows,t=>t.local)});
  }
  const pairs=[];
  for(const [i,a]of arms.entries())for(const b of arms.slice(i+1)){
    const changes=a.rows.map((t,j)=>compare(t,b.rows[j])).filter(Boolean);
    assert.equal(sum(changes,t=>t.delta),b.won-a.won);
    pairs.push({first:a.key,second:b.key,changes});
    console.log(a.key,b.key,a.won,b.won,changes.length);
  }
  if(target)save(target,{version:1,arms,pairs});
  return {arms,pairs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  await run(process.argv.slice(3),process.argv[2]);
}
