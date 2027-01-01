// Matched attribution. Do not reconstruct a score by picking a winner.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {arms,settings} from './commitment-relay.mjs';
import {asset as prefix} from './motion-disclosures-verdict.mjs';
import {asset as previous,lineage} from './realization-relay-verdict.mjs';
import {verify} from './role-relay-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {check,digest,game,read,save,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';

export const source='2ce338bf9cbdb87bc8cd905a682d0055f86d827e';
export const asset='docs/unified/evidence/U787b-commitment.json.gz';
export function direct(q,arm){
  if(!q?.exposure||arm==='permissive')return false;
  if(arm==='cautious')return true;
  const due=n=>Number.isInteger(n)&&n>0&&n<=q.steps.length;
  for(const t of q.info)if(due(t.in))for(const j of q.basis)if(!due(j.contact))return true;
  return false;
}

export function certify(r,arm,k,h,seal,prior){
  const a=r.events[0].admission;
  const proof=k.events[0].proof;
  assert.equal(r.events[0].before,digest(proof));
  assert(r.events.slice(1).every(t=>!('admission'in t)));
  assert.equal(r.firstOffer,!!proof.command);
  assert.equal(r.linkage,k.linkage);
  const q=proof.command?proof.project:null;
  assert.equal(a.defer,direct(q,arm));
  const dated=n=>Number.isSafeInteger(n)&&n>0&&n<=q.steps.length;
  const window=q?{present:true,horizon:q.steps.length,exposure:q.exposure,
    readings:q.info.filter(t=>dated(t.in)).map(t=>t.in),
    obligations:q.basis.map(t=>dated(t.contact)?t.contact:null)}:{present:false};
  assert.deepEqual(a.window,window);
  const reason=!q?'no-project':!q.exposure?'unexposed':!window.readings.length?'undated':
    !q.basis.length?'unspecified':window.obligations.includes(null)?'contingent':'inquiry';
  assert.equal(a.reason,reason);
  assert(r.admissionMs>=0&&r.admissionMs<=r.wall);
  if(a.defer){
    check(r);
    assert(k.steps.length>0&&r.firstOffer);
    assert.deepEqual(r.events[0].command,proof.command);
    assert.equal(r.hash,h.hash);
    assert.deepEqual(r.steps,h.steps);
    assert.deepEqual(r.hand,{at:1,won:0,used:0,received:h.opening,remaining:game.get(r.code).budgets});
    assert.equal(r.history.memoryDigest,h.memoryDigest);
    assert.equal(r.history.questions,seal.questions);
    assert.equal(r.history.decisions,seal.decisions);
    assert.equal(r.history.won,h.won);
    assert.equal(r.modelSteps+r.modelCredits+r.counts.selected,0);
    assert.equal(r.won,r.delegatedCredits);
    assert.equal(r.delegated,r.steps.length);
    assert.deepEqual(r.decisions,r.steps.map(()=>'history'));
    assert.equal(r.proof.hash,r.hash);
    assert.equal(r.proof.count,r.steps.length);
    assert.deepEqual(r.retention,{});
  }else{
    verify(r,{actor:'model',allow:false},k,h,seal);
    assert.equal(r.hash,prior.hash);
    assert.equal(r.history?.questions,prior.history?.questions);
    assert.equal(r.history?.decisions,prior.history?.decisions);
    assert.deepEqual(r.hand,prior.hand);
    assert.deepEqual(r.decisions,prior.decisions);
    assert.deepEqual(r.events.map(({admission,...rest})=>rest),prior.events);
  }
  assert(r.events.every(t=>t.branches<=32&&Object.values(t.bill).every(v=>Number.isSafeInteger(v)&&v>=0)));
}
const timing=xs=>{
  const t=xs.toSorted((a,b)=>a-b),n=t.length;
  const quantile=p=>t[Math.ceil(n*p)-1]??null;
  return {n,sum:sum(t),median:quantile(.5),p95:quantile(.95),max:quantile(1)};
};
function metrics(list,audit){
  const rows=list.map(x=>x.result);
  const vs=list.map(t=>audit[t.origin.code].arms[t.arm]);
  const acts=rows.flatMap(t=>t.steps);
  const ev=rows.flatMap(t=>t.events);
  const tails=rows.filter(t=>t.modelSteps&&t.hand);
  const count=fn=>rows.filter(fn).length;
  const bill=events=>Object.fromEntries(Object.keys(ev[0].bill).map(k=>[k,sum(events,t=>t.bill[k])]));
  return {
    n:rows.length,full:count(t=>t.finished),won:sum(rows,r=>r.won),levels:sum(rows,r=>r.levels),
    vsPrevious:{gamesUp:vs.filter(t=>t.rescued).length,gamesLost:vs.filter(t=>t.regressed).length,
      up:sum(vs,t=>Math.max(0,t.gain)),loss:sum(vs,t=>Math.max(0,-t.gain)),
      paths:vs.filter(t=>t.firstCommand).length,authors:vs.filter(t=>t.authors.from!==null).length},
    gestures:acts.length,undo:acts.filter(t=>t.action==='undo').length,reset:acts.filter(t=>t.action==='reset').length,
    offers:count(t=>t.firstOffer),deferred:count(t=>t.events[0].admission.defer),
    modelStarts:count(t=>t.modelSteps),onlyModel:count(t=>!t.hand&&t.finished),onlyH:count(t=>t.hand&&!t.modelSteps),
    switches:tails.length,modelCredits:sum(rows,t=>t.modelCredits),modelSteps:sum(rows,t=>t.modelSteps),
    rescueCredits:sum(rows,t=>t.delegatedCredits),rescueSteps:sum(rows,t=>t.delegated),
    charges:bill(ev),initial:bill(rows.map(t=>t.events[0])),peakBranches:Math.max(...ev.map(t=>t.branches)),
    admissionMs:timing(rows.map(t=>t.admissionMs)),wall:timing(rows.map(t=>t.wall)),
    live:timing(rows.map(t=>t.elapsedMs)),total:timing(list.map(t=>t.elapsedMs)),
    workerCpuMs:sum(list,t=>t.cpuUs)/1000,workerKiB:Math.max(...list.map(t=>t.peakKiB)),
    childCpuMs:sum(tails,t=>(t.history.stats.cpu.user+t.history.stats.cpu.system))/1000,
    childKiB:Math.max(0,...tails.map(t=>t.history.stats.peakKiB)),
    openingHistoryMs:sum(rows,t=>t.history?.cpuMs??0)};
}
export function results({index,items}){
  assert.equal(index.source,source);
  assert.equal(index.policy,digest(settings));
  assert.deepEqual(index.arms,arms);
  for(const t of [items,index.plan,index.receipts])assert.equal(t.length,arms.length*registry.length);
  const k=read(prefix),h=read('docs/unified/evidence/U722b-intact.json.gz'),f=read(previous);
  const audit=Object.fromEntries(registry.map(t=>[t.code,{arms:{}}]));
  for(const [i,item]of items.entries()){
    const {origin,arm,result:r}=item,{code}=origin;
    const a=audit[code];
    assert(a&&arms.includes(arm)&&!a.arms[arm]);
    assert.deepEqual(origin,openCode(r.code));
    assert.deepEqual(index.plan[i],{code,arm});
    for(const key of ['source','node','policy'])assert.equal(item[key],index[key]);
    assert.equal(item.seal,digest(r));
    assert.equal(item.seal,index.receipts[i]);
    const original=t=>{
      const v=t.items.find(x=>x.arm==='model'&&x.origin.code===code);
      assert.equal(v.seal,digest(v.result));
      return v.result;
    };
    const model=original(k),prior=original(f),hist=h.run.records.find(t=>t.code===code);
    certify(r,arm,model,hist,h.seals.find(t=>t.code===code),prior);
    const {defer,...assessment}=r.events[0].admission;
    a.assessment??=assessment;
    assert.deepEqual(a.assessment,assessment);
    const details=lineage(r,prior);
    a.arms[arm]={defer,won:r.won,gain:r.won-prior.won,
      rescued:r.finished&&!prior.finished,regressed:!r.finished&&prior.finished,
      authors:details,firstCommand:divergence(r,prior),toHistory:divergence(r,hist)};
  }
  for(const a of Object.values(audit)){
    assert.equal(Object.keys(a.arms).length,arms.length);
    assert(!a.arms.guarded.defer||a.arms.cautious.defer);
  }
  const stats=Object.fromEntries(arms.map(arm=>[arm,Object.fromEntries(['A','B','all'].map(p=>
    [p,metrics(items.filter(t=>t.arm===arm&&(p==='all'||t.origin.population===p)),audit)]))]));
  return JSON.parse(JSON.stringify({audit,stats}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [key,{all:s}]of Object.entries(report.stats))console.log(key,s.full,s.won,s.modelCredits,
    s.rescueCredits,s.gestures,s.vsPrevious,s.peakBranches);
}
