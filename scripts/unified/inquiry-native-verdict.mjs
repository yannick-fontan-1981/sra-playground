// Checks access, receipt, choice, costs, actual command and paired native prefixes.
// The examiner is never linked by the model.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {check,digest,read,save,sum} from './harness.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {detached} from './detached-model.mjs';
import {breakdown,divergence,file as baseline} from './reconstruction-verdict.mjs';
import {arms} from './inquiry-study.mjs';

export const native='docs/unified/evidence/U737b-exchange-native.json.gz';
export const source='5ec037a9dbc5437e1fbf7eb9ea60ec763bf4bc98';
const names='model,direct,unlinked,permuted,first,neither,tail,question'.split(',');
const link=x=>x.action===6?{d:x.action,p:[x.point.x,x.point.y]}:
  typeof x.action==='number'?{d:x.action}:{host:x.action};

function norm(events){
  // Physical, intellectual and accounting behaviour stripped only of
  // catalogue lookups (which the direct implementation does not make).
  return JSON.parse(JSON.stringify(events,(k,t)=>k==='calls'?undefined:t));
}

export function confirm(t,{source,names,arms,exact=true}){
  const {index,items,linkage}=t;
  assert.equal(index.source,source);
  assert.deepEqual(index.arms,names);
  const seal=digest(linkage);
  assert.equal(index.policy,digest({arms,linkage:seal}));
  assert.equal(items.length,registry.length*names.length);
  assert.equal(index.plan.length,items.length);
  assert.equal(index.receipts.length,items.length);
  const byCode=new Map(registry.map(t=>[t.code,{}]));
  for(const [i,item] of items.entries()){
    const {arm,origin,result:r}=item;
    const {code}=origin;
    assert.equal(item.source,source);
    assert.deepEqual(origin,openCode(code));
    assert.deepEqual(index.plan[i],{arm,code});
    assert.equal(item.policy,index.policy);
    assert.equal(index.receipts[i],item.seal);
    assert.equal(item.seal,digest(r));
    assert.equal(arm in byCode.get(code),false);
    byCode.get(code)[arm]=r;
    check(r);
    assert.equal(r.code,code);
    assert.equal(r.linkage,seal);
    assert.equal(r.proof.hash,r.hash);
    assert.equal(r.seal,digest(r.events));
    assert.equal(r.events.length,r.times.length);
    assert.equal(r.events.length,r.steps.length+Number(r.stopped==='abstention'));
    for(const [j,e] of r.events.entries()){
      reportCost(e);
      const s=r.steps[j];
      if(!s){assert(e.proof.lack&&!e.applied);continue}
      assert.deepEqual(e.applied.actual,link(s));
      assert.deepEqual(e.review.actual,e.proof.command);
      assert.deepEqual(e.applied.forecasts,e.proof.forecasts);
      assert.deepEqual(e.proof.command,e.proof.project.steps[0]);
      assert(e.proof.decision.rows.some(t=>t.index===e.proof.decision.chosen));
      if(j>0&&!r.events[j-1].review.credit)assert.deepEqual(e.before,reportCost(r.events[j-1]).left);
      if(e.review.credit)assert(e.review.reads.every(t=>t.terminal));
    }
  }

  const old=read(baseline).items.filter(t=>t.arm==='model');
  const data={},deltas={},audit=[];
  for(const [code,x] of byCode){
    assert.equal(Object.keys(x).length,names.length);
    const {model:k,direct:d,permuted:p}=x;
    const direct=d&&digest(norm(k.events))===digest(norm(d.events));
    const stable=p&&k.hash===p.hash;
    audit.push({code,direct,stable});
    if(exact&&d)assert(direct,code+' direct proof');
    if(exact&&p)assert(stable,code+' permutation');
    const delta=deltas[code]={};
    for(const [key,r]of Object.entries({...x,original:old.find(t=>t.origin.code===code).result})){
      if(key==='model')continue;
      const diff=divergence(k,r);
      if(diff)delta[key]=diff;
    }
  }
  for(const arm of names){
    const rows=items.filter(t=>t.arm===arm);
    data[arm]=Object.fromEntries(['all','A','B'].map(g=>
      [g,breakdown(rows.filter(r=>g==='all'||r.origin.population===g))]));
  }
  return {data,deltas,audit};
}
export function verifyNative(t){
  const result=confirm(t,{source,names,arms});
  for(const code of Object.keys(result.deltas)){
    const u=t.items.filter(x=>x.origin.code===code);
    const k=u.find(x=>x.arm==='model').result;
    const diff=result.deltas[code].unlinked;
    if(!diff)continue;
    const other=u.find(x=>x.arm==='unlinked').result;
    const at=diff.at-1;
    const [a,b]=[k,other].map(x=>x.events[at].proof);
    assert.deepEqual(a.candidates,b.candidates);
    assert.deepEqual(a.decision.preferred,b.decision.preferred);
    diff.equalSpent=digest(a.cost.spent)===digest(b.cost.spent);
    diff.equalBranches=a.cost.branches===b.cost.branches;
  }
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output=native,root]=process.argv.slice(2);
  if(root)assert(!existsSync(output));
  const data=root?{...frozenBatch(root,names),linkage:(await detached('inquiry')).receipt}:read(output);
  const stats=verifyNative(data);
  if(root)save(output,{...data,results:stats});
  assert.deepEqual(read(output).results,JSON.parse(JSON.stringify(stats)));
  for(const [arm,{all:r}] of Object.entries(stats.data))console.log(arm,
    r.complete,r.won,r.steps,r.events,r.multi,r.maxBranches,r.cuts,
    r.duration.p50,r.duration.p95,r.duration.max,r.driverCpuMs);
  console.log('Differing from original',Object.keys(stats.deltas).filter(k=>stats.deltas[k].original));
}
