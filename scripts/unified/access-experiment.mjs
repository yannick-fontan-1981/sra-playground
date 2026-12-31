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
  noFacts:{short:true,nominate:true,noFacts:true},noTime:{short:true,nominate:true,noObligation:true},
  noReview:{short:true,nominate:true,noRevision:true},direct:{short:true,nominate:true,direct:true}
};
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
      rows:q.rows,cost:q.cost,reply:data.history[i],credit:d.credit});
  }
  return {...a,local,motion,maxBranches,compared,offers,shifts,different,conclusions,readings,duty,evidence,decisions};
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
  assert.equal(a.decisions[n]?.prior??a.decisions[n-1]?.after,b.decisions[n]?.prior??b.decisions[n-1]?.after);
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
