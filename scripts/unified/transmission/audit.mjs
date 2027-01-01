// Everything here runs after the reader has terminated. No verdict data
// is imported by the learner or its public channel.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {openCode,registry} from '../discovery-roster.mjs';
import {frozenBatch} from '../open-batches.mjs';
import {read,save,digest,sum} from '../harness.mjs';
import {reportCost} from '../reconstruct.mjs';
import {audit} from './trial.mjs';

export const asset='docs/unified/evidence/U851b-isolation.json.gz';
export const source='9a7ed7847e9fcf9556a64385e0e9ce818ecc447f';
export function series(a){
  if(!a.length)return {n:0};
  const b=a.toSorted((x,y)=>x-y);
  const q=p=>b[Math.ceil(b.length*p)-1];
  return {n:b.length,sum:b.reduce((s,v)=>s+v,0),median:q(.5),p95:q(.95),max:q(1)};
}
export function describe(runs){
  const costs=runs.flatMap(t=>t.events.map(reportCost));
  const sessions=runs.map(t=>t.session),times=runs.flatMap(t=>t.times);
  return {games:runs.length,levels:sum(runs,t=>t.levels),first:sum(runs,t=>+(t.won>0)),
    complete:sum(runs,t=>+t.finished),won:sum(runs,t=>t.won),gestures:sum(runs,t=>t.steps.length),
    queries:costs.length,branches:Math.max(...costs.map(t=>t.branches)),
    spent:Object.fromEntries(Object.keys(costs[0].spent).map(k=>[k,sum(costs,c=>c.spent[k])])),
    boot:series(sessions.map(s=>s.bootMs)),instantiate:series(sessions.map(s=>s.startCost)),
    consider:series(times.map(t=>t.consider)),total:series(times.map(t=>t.consider+t.commit+t.receive)),
    cpuMs:sum(sessions,s=>s.state.cpu.user+s.state.cpu.system)/1000,measuredCpuMs:sum(sessions,s=>s.cpu)/1000,
    readerPeakKiB:Math.max(...sessions.map(s=>s.state.peakKiB))};
}
export function verify(batch){
  const {index,items,room:{manifest,arms}}=batch;
  const {graph,seal,listing,receipt}=manifest;
  assert.equal(digest(listing),seal);
  assert.equal(digest(receipt),graph);
  assert.equal(digest({arms,room:seal}),index.policy);
  assert.equal(index.plan.length,index.receipts.length);
  assert.equal(index.plan.length,items.length);
  const checked=new Set();
  for(const [i,t]of items.entries()){
    const {code,arm}=index.plan[i];
    assert.deepEqual(t.origin,openCode(code));
    assert.equal(t.arm,arm);
    assert.equal(t.policy,index.policy);
    assert.equal(t.source,index.source);
    assert.equal(t.node,index.node);
    assert.equal(digest(t.result),t.seal);
    assert.equal(t.seal,index.receipts[i]);
    const r=audit(t.result);
    assert.equal(r.code,code);
    assert.equal(r.room,seal);
    assert.equal(r.linkage,graph);
    assert(!checked.has([code,arm].join('/')));
    checked.add([code,arm].join('/'));
  }
}
export function earlier(){
  const {index,stripes,linkage}=read('docs/unified/evidence/U849b-native.json.gz');
  const refs=new Map();
  for(const [i,part]of stripes.entries()){
    const a=read(part);
    for(const [j,t]of a.entries()){
      if(t.arm!=='model')continue;
      const ix=j*stripes.length+i;
      const {code,arm}=index.plan[ix];
      assert.equal(arm,t.arm);
      assert.equal(t.result.code,code);
      assert.equal(digest(t.result),index.receipts[ix]);
      refs.set(code,t.result);
    }
  }
  assert.equal(refs.size,40);
  return {refs,graph:digest(linkage)};
}
export function identical(a,b){
  assert.equal(a.opening,b.opening);
  assert.equal(a.stopped,b.stopped);
  assert.equal(a.hash,b.hash);
  assert.equal(a.seal,b.seal);
  assert.equal(a.won,b.won);
}
function report(batch){
  verify(batch);
  assert.equal(batch.index.source,source);
  assert.deepEqual(batch.room.arms,{empty:{}});
  const {refs,graph}=earlier();
  assert.equal(batch.room.manifest.graph,graph);
  const runs=batch.items.map(t=>t.result);
  assert.deepEqual(runs.map(t=>t.code),registry.map(t=>t.code));
  for(const r of runs)identical(r,refs.get(r.code));
  return describe(runs);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,['empty']),room:read(root+'/room.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,summary});
  assert.deepEqual(summary,read(asset).summary);
  console.log(JSON.stringify(summary),digest(summary));
}
