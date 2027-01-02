import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {chamber,scratch,plan,rooms} from './window-trial.mjs';
import {evidence,digest,sum} from './admissions.mjs';
const {audit}=await import('../transmission/trial.mjs');
const {reportCost}=await import('../reconstruct.mjs');
const source='f662f9c40eb86913d7ed1738092a1940284961dd';
const read=p=>JSON.parse(gunzipSync(readFileSync(p)));
const file=evidence+'U933d-window.json.gz';
function load(){
  const manifest=read(scratch+'manifest.json.gz'),done=read(scratch+'done.json.gz');
  return {manifest,done,cases:plan.map((_,i)=>read(scratch+i+'.json.gz'))};
}
function summary(r){
  audit(r);
  const events=r.events,measurements=[],pending=[];
  const bills=events.map(reportCost);
  const spent=Object.fromEntries(Object.keys(bills[0].spent).map(k=>[k,sum(bills,t=>t.spent[k])]));
  for(const [i,e]of events.entries()){
    const test=e.review?.reads.find(t=>t.window);
    if(!test)continue;
    measurements.push({at:i+1,revision:test.revision,...test.window});
    if(!test.window.renew&&!test.window.reopen)continue;
    const next=events[i+1],heard=next?.review?.reads?.find(t=>t.relation==='registration');
    pending.push({at:i+1,remaining:e.review.cost.left.probes,renew:test.window.renew,
      ...test.window.reopen!==undefined&&{authorized:test.window.reopen},count:test.window.count,position:e.proof.command,
      proposal:next?.proof.command??null,
      same:digest(e.proof.command)===digest(next?.proof.command??null),
      credit:!!next?.review?.credit,reception:heard?.revision??null,
      measured:!!heard?.frame,before:heard?.before??null,after:heard?.retained??null});
  }
  return {won:r.won,cost:r.cost,steps:r.steps.length,hash:r.hash,seal:r.seal,
    spent,cpu:r.session.state.cpu,peakKiB:r.session.state.peakKiB,
    branches:Math.max(...bills.map(t=>t.branches)),measurements,pending};
}
function difference(a,b){
  const limit=Math.min(a.events.length,b.events.length);
  let at=0;
  while(at<limit&&digest(a.events[at].proof.command??null)===digest(b.events[at].proof.command??null))at++;
  assert.deepEqual(a.steps.slice(0,at),b.steps.slice(0,at));
  return at<limit?at+1:null;
}
export function review({manifest:m,cases,done}){
  assert.equal(m.stamp,source);assert.deepEqual(m.plan,plan);assert.equal(m.config,digest(rooms));
  assert.equal(m.room.seal,chamber);assert.equal(digest(m.room.listing),chamber);
  assert.equal(done.seal,digest(m));assert.equal(done.checks.length,cases.length);
  assert.equal(cases.length,plan.length);
  const old=read(evidence+'U924b-general.json.gz');
  const report={},raw={};
  for(const [i,x]of cases.entries()){
    const {code,arm}=plan[i],r=x.result;
    assert.equal(x.i,i);assert.equal(x.seal,done.seal);assert.equal(x.receipt,done.checks[i]);
    assert.equal(digest([x.seal,i,r]),x.receipt);
    assert.equal(r.code,code);assert.equal(r.room,chamber);
    const result=summary(r);
    if(arm==='old'||arm==='empty'){
      const z=old.items.find(t=>t.arm===(arm==='old'?'active':arm)&&t.result.code===code).result;
      assert.equal(r.hash,z.hash);assert.equal(r.seal,z.seal);
    }
    (report[code]??={})[arm]=result;
    (raw[code]??={})[arm]=r;
  }
  const differences=[];
  for(const [code,x]of Object.entries(raw)){
    for(const [a,b]of [['silent','active'],['muteReverse','reverse']]){
      if(!x[a])continue;
      const first=difference(x[a],x[b]);
      differences.push({code,a,b,first,change:x[b].won-x[a].won});
      if(first){
        assert(first>1);
        // Through the observation granting permission, even the computation
        // and the paid responses of the two arms must agree.
        for(let i=0;i<first-1;i++){
          const u=x[a].events[i],v=x[b].events[i];
          assert.deepEqual(u.proof,v.proof);
          assert.deepEqual(u.applied,v.applied);
          assert.deepEqual(reportCost(u),reportCost(v));
        }
        const u=x[a].events[first-1],v=x[b].events[first-1];
        assert.deepEqual(u.before,v.before);
        assert(x[b].events[first-2].review.reads.some(t=>t.window?.reopen));
      }
    }
    if(x.restart)assert.equal(x.restart.seal,x.active.seal);
  }
  return {cases:cases.length,commands:sum(cases,x=>x.result.proof.count),report,differences};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const batch=load();batch.result=review(batch);
    writeFileSync(file,gzipSync(JSON.stringify(batch)+'\n'),{flag:'wx'});
  }
  const data=read(file);
  const r=review(data);
  assert.deepEqual(data.result,r);
  console.log(r.commands,r.differences);
}
