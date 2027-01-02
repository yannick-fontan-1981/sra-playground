// Post-run examiner, restricted to the seven authorized cases.
// Nothing is loaded into either decision-maker here.
import './closed.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {digest,evidence,sum,openCode} from './admissions.mjs';
import {archive,accounts,compare,record} from './coverage.mjs';
import {out} from './restart.mjs';
import {checkFamilies,target} from './boundary-results.mjs';
import {audit} from './relay.mjs';
import {cases} from './family-series.mjs';
import * as trial from './family-trial.mjs';
export const withdrawal={...trial,cohort:cases,source:'d2cf08f0f08faa90e8bb8c5d1560fac32e09b381',
  file:evidence+'U939b-withdrawals.json.gz'};
export const read=name=>JSON.parse(gunzipSync(readFileSync(name)));
const assoc=(names,f)=>Object.fromEntries(names.map(k=>[k,f(k)]));
export function collect({scratch,plan}){
  const get=name=>read(scratch+name+'.json.gz');
  return {manifest:get('manifest'),done:get('done'),items:plan.map((_,i)=>get(i))};
}
export function validateItem(item,i,config,seal,done,old){
  const {plan,arms}=config,{arm,code}=plan[i];
  const {receipt,...body}=item;
  assert.equal(receipt,digest(body));assert.equal(receipt,done.checks[i]);
  const {result:r,origin,cpuUs,peakKiB,elapsedMs}=body;
  assert.equal(item.seal,seal);assert.equal(item.i,i);
  assert.equal(r.code,code);assert.deepEqual(origin,openCode(code));
  assert(cpuUs>0&&peakKiB>0&&elapsedMs>0&&elapsedMs<600000);
  audit('history',r);
  assert(!r.K&&r.H&&old);
  const w=r.H.withdrawal,n=old.cost[0];
  assert.equal(w.at,n+1);assert.equal(r.cost[0],n);assert(w.ms>=0&&Number.isFinite(w.ms));
  const mask=arms[arm];
  assert.deepEqual(w.altered,mask.filter(k=>w.altered.includes(k)));
  for(const k of ['steps','receipts'])assert.deepEqual(r[k].slice(0,n),old[k].slice(0,n));
  for(const k of ['at','remaining','fingerprint','before'])
    assert.deepEqual(r.receipts[n][k],old.receipts[n][k]);
  if(!mask.length){
    for(const k of ['steps','proof','receipts','hand','cost','hash','state','stop','won','finished'])
      assert.deepEqual(r[k],old[k],k);
    assert.equal(r.H.imports,old.H.imports);assert.deepEqual(r.H.stats,old.H.stats);
  }
  return {code,arm};
}
export function evaluate(data,config=withdrawal){
  const {manifest,done,items}=data;
  const {plan,source,arms,cohort}=config;
  const prior=read(archive),cold=read(out),tracked=read(target);
  const checked=checkFamilies(tracked,prior,cold);
  assert.deepEqual(JSON.parse(JSON.stringify(checked)),tracked.report);
  assert.deepEqual(manifest,{stamp:source,plan,arms,node:prior.index.node});
  const seal=digest(manifest);
  assert.equal(done.seal,seal);assert(done.elapsed>0);
  assert.equal(items.length,plan.length);assert.equal(done.checks.length,plan.length);
  assert(cohort.every(k=>cases.includes(k)));
  const baseline=assoc(cohort,code=>prior.items.find(t=>t.arm==='history'&&t.result.code===code).result);
  const rows=assoc(cohort,()=>({}));
  for(const [i,item] of items.entries()){
    const {arm,code}=validateItem(item,i,config,seal,done,baseline[plan[i].code]);
    assert(!rows[code][arm]);rows[code][arm]=item;
  }
  const names=Object.keys(arms);
  const reports=assoc(cohort,code=>{
    const old=baseline[code],restart=cold.items.find(i=>i.result.code===code).result;
    const prefix=old.cost[0];
    const byArm=assoc(names,k=>{
      const r=rows[code][k].result;
      const diff=compare([old],[r]).rows[0];
      assert(diff.common>=prefix);
      const first=diff.first?{...diff.first,local:diff.first.at-prefix}:null;
      assert.deepEqual(r.steps.slice(0,diff.common),old.steps.slice(0,diff.common));
      const {altered,ms}=r.H.withdrawal;
      const sameAsCold=restart.hash===r.hash;
      if(sameAsCold)assert.deepEqual(restart.steps,r.steps);
      return {won:r.won,steps:r.steps.length,altered,ms,first,delta:diff.delta,change:diff.change,
        sameAsCold,sameAsHistory:old.hash===r.hash,sameReceipts:digest(old.receipts)===digest(r.receipts)};
    });
    return {prefix,full:old.won,cold:restart.won,byArm};
  });
  const totals=assoc(names,k=>{
    const set=cohort.map(code=>rows[code][k]);
    const base=cohort.map(code=>baseline[code]);
    const same=compare(base,set.map(t=>t.result));
    const a=accounts(set);
    assert.equal(a.steps,a.replayed);assert(a.peakBranch<=32);
    return {...a,altered:set.filter(t=>t.result.H.withdrawal.altered.length).length,
      changed:cohort.length-same.identical,added:same.added,lost:same.lost,
      interventionMs:sum(set,t=>t.result.H.withdrawal.ms)};
  });
  return {reports,totals,sessions:items.length,commands:sum(items,t=>t.result.steps.length)};
}
export function replay(config=withdrawal,write=false){
  if(write){
    const raw=collect(config);raw.report=evaluate(raw,config);record(config.file,raw);
  }
  const b=read(config.file),v=evaluate(b,config);
  assert.deepEqual(JSON.parse(JSON.stringify(v)),b.report);
  console.log(v.sessions,v.commands);
  for(const [k,x] of Object.entries(v.totals))
    console.log(k,x.won,x.full,x.steps,x.altered,x.changed,x.added,x.lost);
  for(const [code,entry] of Object.entries(v.reports))for(const [k,row] of Object.entries(entry.byArm))
    if(!row.sameAsHistory)console.log(code,k,row.won,row.steps,row.first?.local,row.sameAsCold);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  replay(withdrawal,process.argv[2]==='--write');
