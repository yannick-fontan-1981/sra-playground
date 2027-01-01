// Paired comparisons after play only. Distinguish a new end from
// unlocking later levels, a changed proof from a changed gesture and
// actual charge from the smaller counts inside one proposal.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {read,digest,sum,save} from '../harness.mjs';
import {frozenBatch} from '../open-batches.mjs';
import {registry} from '../discovery-roster.mjs';
import {series,verify,describe} from './audit.mjs';
import {reportCost} from '../reconstruct.mjs';

const official=['FT09','LS20','SB26','SC25','TR87'];
export const prior=path=>new Map(read(path).items.map(t=>[t.result.code,t.result]));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const stat=g=>!g?0:g.inspected+g.links+g.comparisons+g.constraints+g.formed;
function split(a,b){
  assert.equal(a.opening,b.opening);
  for(let i=0;i<Math.max(a.events.length,b.events.length);i++){
    const x=a.events[i],y=b.events[i];
    if(!eq(x?.proof.command,y?.proof.command)){
      const extract=e=>e?{command:e.proof.command??null,before:e.before,
        spent:e.proof.cost.spent,branches:e.proof.cost.branches,
        reason:e.proof.lack??e.proof.project?.effect}:null;
      return {at:i+1,after:i?a.steps[i-1].after:a.opening,reference:extract(x),tested:extract(y)};
    }
    if(a.steps[i]||b.steps[i])assert.equal(a.steps[i].after,b.steps[i].after);
  }
}
export function contrastOf(a,b){
  assert.equal(a.code,b.code);
  const first=split(a,b);
  const delta=b.won-a.won;
  return {code:a.code,official:official.includes(a.code),first:first??null,same:b.hash===a.hash,
    proofSame:a.seal===b.seal,extra:b.steps.length-a.steps.length,delta,
    reached:!a.won&&!!b.won,lostFirst:!!a.won&&!b.won,
    complete:!a.finished&&b.finished,partial:!a.finished&&a.won>0&&b.finished,
    lostEnd:a.finished&&!b.finished,unlocked:Math.max(0,delta-1),
    gained:Math.max(0,delta),lost:Math.max(0,-delta),before:a.won,won:b.won,steps:b.steps.length};
}
export function intervention(r){
  const v=r.events.map((e,i)=>{
    const {proof:p,review}=e,a=p.acquisition,q=a?.consultation?.proof;
    const record=review?.reads.find(t=>t.relation==='registration');
    const declared=p.requests.filter(t=>t.rel==='registration').map(t=>t.id);
    const issued=p.project?.scope.some(t=>declared.includes(t))&&!!p.command;
    const formation=stat(a?.formation)+stat(a?.sense)+stat(q?.work)+stat(q?.proof?.work);
    return {at:i+1,seen:!!a,sensed:!!a?.sense,need:!!a?.need,attempt:!!q,
      proof:!!q?.permission,created:!!a?.planned,issued:!!issued,credit:!!issued&&!!review?.credit,
      status:record?.status,verified:!!record&&!record.terminal,retained:!!a?.rechecked,
      reserved:!!a?.reserved,formation,expanded:a?.search?.expanded??0,pruned:a?.search?.pruned??0,
      cut:reportCost(e).cuts,ms:r.times[i].inside.registration??0,stop:a?.stop??null};
  });
  return v;
}
function scores(list){
  return {n:list.length,won:sum(list,t=>t.won),complete:list.filter(t=>t.finished).length,
    levels:sum(list,t=>t.levels),steps:sum(list,t=>t.steps.length)};
}
export function stats(group,reference){
  const differences=group.map(r=>contrastOf(reference.get(r.code),r));
  const metrics=group.flatMap(intervention);
  const a=group.filter(r=>official.includes(r.code));
  const b=group.filter(r=>!official.includes(r.code));
  const count=(keys,l)=>Object.fromEntries(keys.split(' ').map(k=>[k,sum(l,t=>+t[k])]));
  const starts=metrics.filter(t=>t.attempt);
  return {...describe(group),official:scores(a),domestic:scores(b),
    delta:count('same proofSame extra reached lostFirst complete partial lostEnd unlocked gained lost',differences),
    activation:count('sensed need attempt proof created issued retained reserved credit formation pruned expanded cut',metrics),
    consultation:series(starts.map(t=>t.ms)),involvement:series(metrics.filter(t=>t.seen).map(t=>t.ms)),
    feedback:Object.fromEntries(['confirmed','contradicted','unmeasured'].map(k=>
      [k,metrics.filter(t=>t.status===k).length])),
    stops:Object.fromEntries([...Map.groupBy(metrics.filter(t=>t.stop),t=>t.stop)].map(([k,v])=>[k,v.length])),
    differences};
}
export function analyze(batch,{arms,source,codes=registry.map(t=>t.code),reference}){
  verify(batch);
  assert.equal(batch.index.source,source);
  assert.equal(digest(batch.room.arms),digest(arms));
  const groups=new Map(Object.keys(arms).map(k=>[k,batch.items.filter(t=>t.arm===k).map(t=>t.result)]));
  const report={};
  for(const [name,runs]of groups){
    assert.deepEqual(runs.map(r=>r.code),codes);
    report[name]=stats(runs,reference);
  }
  return {groups,report};
}
export function by(groups,k,code){
  const r=groups.get(k).find(t=>t.code===code);
  assert(r);return r;
}
export function material(dir,arms,codes){
  const room=read(dir+'/room.json.gz');
  return {room,...frozenBatch(dir,Object.keys(arms),codes)};
}
export function checkedReport(asset,root,arms,codes,method){
  if(root)assert(!existsSync(asset));
  const batch=root?material(root,arms,codes):read(asset);
  const report=method(batch);
  if(root)save(asset,{...batch,report});
  assert.equal(digest(read(asset).report),digest(report));
  for(const [k,t]of Object.entries(report)){
    const a=t.activation;
    console.log(k,t.complete,t.won,t.gestures,t.delta.gained,t.delta.lost,t.delta.same,a.need,a.issued,a.credit);
  }
  console.log('checked',digest(report));
  return report;
}
