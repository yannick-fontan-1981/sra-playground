// Validation of one frozen matrix. Inputs are the 40 published development
// admissions only. Closed games, transformations and withheld cases excluded.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {check,digest,read,save,sum} from './harness.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost,arms} from './reconstruct.mjs';
import {detached} from './detached-model.mjs';

export const file='docs/unified/evidence/U729b-reconstructed.json.gz';
const names=Object.keys(arms),source='0c819415ca369e1729f2cc4e41ab2dad082c7847';
const r3=t=>Math.round(t*1000)/1000;
const link=x=>x.action===6?{d:x.action,p:[x.point.x,x.point.y]}:
  typeof x.action==='number'?{d:x.action}:{host:x.action};
const tally=values=>Object.fromEntries([...Map.groupBy(values,t=>t)].map(([k,v])=>[k,v.length]).sort());
const distinct=t=>[...new Set(t)].sort();
const sizeOf=(t,test)=>t.filter(test).length;
function timing(items){
  const a=items.slice().sort((a,b)=>a-b);
  const n=a.length;
  return {n,p50:r3(a[Math.ceil(n*.5)-1]??0),p95:r3(a[Math.ceil(n*.95)-1]??0),
    max:r3(a.at(-1)??0),sum:r3(sum(a))};
}
export function breakdown(entries){
  assert(entries.length>0);
  const rows=entries.map(t=>t.result),events=rows.flatMap(t=>t.events);
  const times=rows.flatMap(t=>t.times);
  const costs=events.map(reportCost);
  const observations=events.flatMap(t=>t.review?.reads??[]);
  const attempts=events.flatMap(t=>t.proof.attempts);
  const valid=events.filter(t=>t.applied);
  const choices=events.filter(t=>new Set(t.proof.candidates.map(p=>digest(p.first))).size>1);
  const led=events.filter(t=>t.proof.project?.revalidated);
  return {
    games:rows.length,levels:sum(rows,t=>t.levels),won:sum(rows,t=>t.won),complete:sizeOf(rows,t=>t.finished),
    firstCredits:sizeOf(rows,t=>t.won>0),steps:sum(rows,t=>t.steps.length),
    undo:sum(rows,t=>sizeOf(t.steps,s=>s.action==='undo')),reset:sum(rows,t=>sizeOf(t.steps,s=>s.action==='reset')),
    starts:sizeOf(rows,t=>t.steps.length),readOpenings:sizeOf(rows,t=>t.events[0]?.proof.inputs.length>0),
    stops:tally(events.filter(t=>!t.proof.command).map(t=>t.proof.lack)),
    events:events.length,grounded:sizeOf(events,t=>t.proof.inputs.length>0),
    needs:sum(events,t=>t.proof.requests.length),withNeed:sizeOf(events,t=>!!t.proof.requests.length),
    eligible:sum(events,t=>t.proof.eligible),projects:sum(events,t=>t.proof.plans),
    offered:valid.length,admissible:sum(events,t=>t.proof.decision.rows.length),
    rejected:tally(events.flatMap(t=>t.proof.decision.rejected.map(x=>x.reason))),
    multi:choices.length,multiPlayed:sizeOf(choices,t=>!!t.applied),continued:led.length,
    remobilized:sizeOf(valid,t=>!!t.proof.decision.rows.find(r=>r.index===t.proof.decision.chosen)?.keep),
    multiEnd:sizeOf(valid,t=>t.proof.project.scope.length>1),
    reviews:tally(observations.map(t=>t.status)),visuallyMeasured:sizeOf(observations,t=>!t.terminal&&t.status!=='unmeasured'),
    visual:sum(events,t=>Number(!!t.review&&!t.review.credit)),terminals:sum(events,t=>Number(!!t.review?.credit)),
    revisions:tally(observations.flatMap(t=>t.revision?[t.revision]:[])),
    activeForms:distinct(costs.flatMap(t=>t.calls.flatMap(c=>c.used))),
    requested:distinct(costs.flatMap(t=>t.calls.map(c=>c.term))),
    maxBranches:Math.max(...costs.map(t=>t.branches)),cuts:sum(costs,t=>t.cuts),
    partial:tally(events.flatMap(t=>t.proof.refusals.filter(q=>q.cut).map(q=>q.cause))),
    spent:Object.fromEntries(Object.keys(costs[0].spent).map(k=>[k,sum(costs,t=>t.spent[k])])),
    constraints:sum(attempts,t=>t.constraints),revived:sizeOf(attempts,t=>t.resumed),
    duration:timing(times.map(t=>t.consider+t.commit+t.receive)),
    detail:Object.fromEntries(Object.keys(times[0].inside).map(k=>[k,timing(times.map(t=>t.inside[k]))])),
    driverMs:r3(sum(rows,t=>t.elapsedMs)),driverCpuMs:r3(sum(rows,t=>t.cpuUs)/1000),
    recordsMs:r3(sum(rows,t=>t.recordingMs)),cpuMs:r3(sum(entries,t=>t.cpuUs)/1000),
    maxKiB:Math.max(...entries.map(t=>t.peakKiB))
  };
}
function inputs(r,i){
  const s=r.steps[i],marker=s?link(s):null;
  const current=r.events?.[i],p=current?.proof;
  if(!p?.decision)return {marker};
  return {marker,needs:p.requests,chosen:p.decision.chosen,preferred:p.decision.preferred,
    forecast:p.forecasts,project:p.project?.steps,retained:p.project?.scope,
    before:p.cost.branches,result:current.review?.reads,...p.lack&&{lack:p.lack}};
}
export function divergence(a,b){
  assert.equal(a.opening,b.opening);
  if(a.hash===b.hash)return null;
  const n=Math.min(a.steps.length,b.steps.length);
  let i=0;
  while(i<n&&digest(link(a.steps[i]))===digest(link(b.steps[i]))){
    assert.equal(a.steps[i].after,b.steps[i].after);i++;
  }
  // H also seals the intervening film. Equal commands and all matching
  // public after-images can therefore have different archival hashes.
  if(i===a.steps.length&&i===b.steps.length){assert.equal(a.won,b.won);return null}
  return {at:i+1,prior:i?a.steps[i-1].after:a.opening,
    left:inputs(a,i),right:inputs(b,i),delta:a.won-b.won};
}
function norm(events){
  // Physical, intellectual and accounting behaviour stripped only of
  // catalogue lookups (which the direct implementation does not make).
  return JSON.parse(JSON.stringify(events,(k,t)=>k==='calls'?undefined:t));
}
export function validate(t,exact=false){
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
  const relay=read('docs/unified/evidence/U723b-coexistence.json.gz').items.filter(t=>t.arm==='relay');
  const history=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const data={},deltas={},joint=[],audit=[];
  for(const [code,x] of byCode){
    assert.equal(Object.keys(x).length,names.length);
    const {model:k,direct:d,permuted:p,relation,trail,neither}=x;
    const direct=digest(norm(k.events))===digest(norm(d.events));
    const stable=k.hash===p.hash;
    audit.push({code,direct,stable});
    if(exact){assert(direct,code+' direct proof');assert(stable,code+' permutation')}
    const delta=deltas[code]={};
    for(const [key,r] of Object.entries({...x,
      relay:relay.find(t=>t.origin.code===code).result,history:history.find(t=>t.code===code)})){
      if(key==='model')continue;
      const diff=divergence(k,r);
      if(diff)delta[key]=diff;
    }
    const unique=Math.max(0,k.won-Math.max(neither.won,relation.won,trail.won));
    const loss=Math.max(0,Math.min(neither.won,relation.won,trail.won)-k.won);
    joint.push({code,base:neither.won,cover:relation.won,association:trail.won,both:k.won,
      interaction:k.won-relation.won-trail.won+neither.won,unique,loss});
  }
  for(const arm of names){
    const rows=items.filter(t=>t.arm===arm);
    data[arm]=Object.fromEntries(['all','A','B'].map(g=>
      [g,breakdown(rows.filter(r=>g==='all'||r.origin.population===g))]));
  }
  return {data,deltas,joint,audit};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output=file,root]=process.argv.slice(2);
  const create=!!root;
  if(create)assert(!existsSync(output));
  const data=create?{...frozenBatch(root,names),linkage:(await detached()).receipt}:read(output);
  const stats=validate(data,true);
  if(create)save(output,{...data,results:stats});
  assert.deepEqual(read(output).results,JSON.parse(JSON.stringify(stats)));
  for(const [arm,{all:r}] of Object.entries(stats.data))console.log(arm,
    r.complete,r.won,r.steps,r.events,r.multi,r.maxBranches,r.cuts,
    r.duration.p50,r.duration.p95,r.duration.max,r.driverCpuMs);
  console.log('Interaction, exclusive gains and losses',
    ...['interaction','unique','loss'].map(k=>sum(stats.joint,t=>t[k])));
}
