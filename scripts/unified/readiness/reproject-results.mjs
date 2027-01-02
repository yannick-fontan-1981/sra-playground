// Development receipts only. No action or teaching can be sent here.
import './closed.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {digest,evidence,sum,openCode} from './admissions.mjs';
import * as first from './reproject-trial.mjs';
import * as second from './reproject-stability.mjs';
const {audit}=await import('../transmission/trial.mjs');
const {reportCost}=await import('../reconstruct.mjs');
const read=p=>JSON.parse(gunzipSync(readFileSync(p)));
export const pilot={...first,rev:'b151672dea4dbbd61c871970b9da3bd3237da283',file:evidence+'U937b-reprojection.json.gz'};
export const full={...second,rev:'d71b1e59e5af7b78fc190c7aa11ed0858c3e85f7',file:evidence+'U938b-stability.json.gz'};
const assoc=(ks,f)=>Object.fromEntries(ks.map(k=>[k,f(k)]));
const count=(a,f)=>a.filter(f).length;
const work=(a)=>assoc(Object.keys(a[0]??{}),k=>sum(a,t=>t[k]));
const peak=(a,f)=>Math.max(0,...a.map(f));
function collect({scratch,plan}){
  const load=name=>read(scratch+name+'.json.gz');
  return {manifest:load('manifest'),done:load('done'),cases:plan.map((_,i)=>load(i))};
}
function record(r){
  audit(r);
  const bills=r.events.map(reportCost),checks=[],possible=[];
  let level=1,issued=0;
  for(const [j,e]of r.events.entries()){
    const p=e.proof;
    if(p.at===0&&j>0&&r.events[j-1].review?.credit)assert.equal(level,r.steps[j]?.level??r.won+1);
    if(e.review?.outcome==='contradicted'&&p.project?.constraint==='joint-access'&&
       p.project?.premise?.relation==='mobility'&&p.project.legs?.length>1&&!e.review.credit)
      possible.push(j+2);
    for(const attempt of p.attempts){
      const q=attempt.reconsidered;
      if(!q)continue;
      assert(possible.includes(j+1));
      const last=r.events[j-1];
      assert(last.applied.aligned&&last.review.reads.some(t=>t.relation==='mobility'&&t.actual&&t.status===q.status));
      assert.equal(q.length,last.proof.project.legs.length-1);
      assert(q.examined<=q.length&&q.transitions<=attempt.transitions);
      if(q.valid)assert(q.examined===q.length&&!q.stop);
      const reused=q.valid&&q.allowed&&attempt.resumed&&p.project?.constraint==='joint-access'&&
        digest(p.project.legs.map(t=>t.op))===digest(last.proof.project.legs.slice(1).map(t=>t.op));
      if(reused)issued++;
      checks.push({at:j+1,level,turn:p.at+1,...q,reused:!!reused,before:e.before,
        after:p.cost.left,command:p.command??null,received:e.review?.outcome??null});
    }
    if(e.review?.credit)level++;
  }
  assert.equal(level-1,r.won);
  const end=r.events.at(-1);
  return {code:r.code,won:r.won,levels:r.levels,finished:r.finished,cost:r.cost,steps:r.steps.length,
    hash:r.hash,seal:r.seal,spent:work(bills.map(t=>t.spent)),branches:peak(bills,t=>t.branches),possible,
    checks,issued,stop:end.proof.lack??null,left:end.proof.cost.left,
    cpu:r.session.state.cpu.user+r.session.state.cpu.system,peakKiB:r.session.state.peakKiB};
}
function pairs(a,b){
  let effect=null,price=null,first=null;
  for(let j=0;j<Math.min(a.events.length,b.events.length);j++){
    const x=a.events[j],y=b.events[j];
    if(!effect&&digest(x.proof.project?.steps??[])!==digest(y.proof.project?.steps??[]))effect=j+1;
    if(!price&&digest(reportCost(x).spent)!==digest(reportCost(y).spent))price=j+1;
    const from=x.proof.command??null,to=y.proof.command??null;
    if(digest(from)!==digest(to)){
      first={at:j+1,turn:y.proof.at+1,level:b.steps[j]?.level??a.steps[j]?.level,from,to,
        sameBudget:digest(x.before)===digest(y.before)};
      break;
    }
    if(from)assert.deepEqual(a.steps[j],b.steps[j]);
  }
  if(!first)assert.equal(a.hash,b.hash);
  return {effect,price,first,steps:b.steps.length-a.steps.length,delta:b.won-a.won,
    complete:Number(b.finished)-Number(a.finished)};
}
// Check the paired computations through their first admissible suffix.
// The subsequent ordinary replan and future episode costs may diverge.
function authority(a,b,info){
  const first=info.checks.find(t=>t.valid);
  const end=first?first.at-1:a.events.length;
  if(!first)assert.equal(a.hash,b.hash);
  for(let j=0;j<end;j++){
    const x=a.events[j],y=b.events[j];
    assert.deepEqual(x.before,y.before);
    assert.deepEqual(reportCost(x),reportCost(y));
    assert.deepEqual(x.proof.command,y.proof.command);
    assert.deepEqual(x.review,y.review);
  }
  if(!first)return null;
  const u=a.events[end],v=b.events[end];
  assert.deepEqual(u.before,v.before);
  const extract=e=>e.proof.attempts.map(t=>t.reconsidered).find(t=>t?.valid);
  const x=extract(u),y=extract(v);
  assert(y.allowed&&!x.allowed);assert.deepEqual({...x,allowed:true},y);
  return {at:first.at,checked:y.transitions,walks:u.before.walks,
    paidLeft:u.proof.cost.left,activeLeft:v.proof.cost.left};
}
function totals(runs){
  return {count:runs.length,won:sum(runs,t=>t.won),levels:sum(runs,t=>t.levels),
    partial:sum(runs,t=>!t.finished?t.won:0),full:count(runs,t=>t.finished),cost:work(runs.map(t=>t.spent)),
    steps:sum(runs,t=>t.steps),opportunities:sum(runs,t=>t.possible.length),invoked:count(runs,t=>t.checks.length),
    checked:sum(runs,t=>t.checks.length),valid:sum(runs,t=>count(t.checks,r=>r.valid)),
    acted:count(runs,t=>t.issued),uses:sum(runs,t=>t.issued),max:peak(runs,r=>r.branches),
    cpu:sum(runs,t=>t.cpu),peakKiB:peak(runs,t=>t.peakKiB)};
}
export function review({manifest:m,done,cases},variation){
  const {plan,rooms,chamber,rev}=variation;
  assert.equal(m.stamp,rev);assert.equal(m.config,digest(rooms));assert.deepEqual(m.plan,plan);
  assert.equal(m.room.seal,chamber);assert.equal(digest(m.room.listing),chamber);
  assert.equal(m.node,'v24.22.1');assert.equal(done.seal,digest(m));
  assert.equal(cases.length,plan.length);assert.equal(done.checks.length,plan.length);
  const prior=read(evidence+'U924b-general.json.gz');
  const names=Object.keys(rooms);
  const previous=variation===full?read(pilot.file).report.details:undefined;
  const by={};
  for(const [j,t]of plan.entries()){
    const {i,result:r,seal,receipt}=cases[j];
    assert.equal(i,j);assert.equal(seal,done.seal);assert.equal(done.checks[i],receipt);
    assert.equal(receipt,digest([seal,i,r]));assert.equal(r.code,t.code);
    openCode(t.code);assert.equal(r.room,chamber);
    if(t.arm==='old'){
      const ref=prior.items.find(v=>v.arm==='active'&&v.result.code===t.code).result;
      assert.equal(ref.hash,r.hash);assert.equal(ref.seal,r.seal);
    }
    const entry=previous?.[t.code]?.runs[t.arm];
    if(entry){assert.equal(r.hash,entry.hash);assert.equal(r.seal,entry.seal)}
    const one=by[t.code]??={};
    assert(!one[t.arm]);one[t.arm]=r;
  }
  const details={};
  for(const [code,raw]of Object.entries(by)){
    const runs=assoc(names,k=>record(raw[k]));
    if(raw.restart)assert.equal(raw.restart.seal,raw.active.seal);
    const contrasts=Object.fromEntries([['quiet','careful'],['silent','active'],['careful','active'],
      ...names.filter(k=>k!=='old').map(k=>['old',k])].map(([a,b])=>[a+'-'+b,pairs(raw[a],raw[b])]));
    const checks={careful:authority(raw.quiet,raw.careful,runs.careful),active:authority(raw.silent,raw.active,runs.active)};
    details[code]={runs,contrasts,checks};
  }
  const reportFor=entries=>assoc(names,k=>totals(entries.map(d=>d.runs[k])));
  const all=reportFor(Object.values(details));
  const transfers=previous?reportFor(Object.keys(details).filter(k=>!previous[k]).map(k=>details[k])):null;
  return {details,all,transfers,commands:sum(Object.values(all),t=>t.steps)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert(['pilot','full'].includes(process.argv[2]));
  const v=process.argv[2]==='pilot'?pilot:full;
  if(process.argv[3]==='--write'){
    const raw=collect(v);
    raw.report=review(raw,v);
    writeFileSync(v.file,gzipSync(JSON.stringify(raw)+'\n',{level:9}),{flag:'wx'});
  }
  const batch=read(v.file),r=review(batch,v);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),batch.report);
  console.log('commands',r.commands);
  for(const [k,t]of Object.entries(r.all))console.log(k,t.won,t.full,t.steps,t.invoked,t.checked,t.uses,t.max);
}
