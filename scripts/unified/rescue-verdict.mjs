// Validate the fallbacks without granting either controller access to the
// decisions of the other controller. All comparisons are after the run.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {check,digest,read,save,game,sum} from './harness.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {frozenBatch} from './open-batches.mjs';
import {intact} from './intact-seals.mjs';
import {tailBudget,rescuePolicy} from './rescue.mjs';
import {file as modelFile,divergence} from './reconstruction-verdict.mjs';

export const file='docs/unified/evidence/U730b-rescue.json.gz';
const source='0eb7c9cba34a81249d96e9817e371faee4057f56';
const r3=t=>Math.round(t*1000)/1000;
function timing(a){
  const x=a.slice().sort((a,b)=>a-b);
  return {p50:r3(x[Math.ceil(x.length/2)-1]),p95:r3(x[Math.ceil(.95*x.length)-1]),
    max:r3(x.at(-1)),sum:r3(sum(x))};
}
function totals(items,pairs){
  const rows=items.map(t=>t.result),deltas=pairs.filter(t=>rows.some(r=>r.code===t.code));
  const events=rows.flatMap(t=>t.events);
  const count=fn=>rows.filter(fn).length;
  return {games:rows.length,levels:sum(rows,t=>t.levels),complete:count(t=>t.finished),won:sum(rows,t=>t.won),
    starts:count(t=>t.firstOffer),noHelp:count(t=>!t.hand),immediate:count(t=>!t.modelSteps&&t.hand),
    deferred:count(t=>t.modelSteps&&t.hand),steps:sum(rows,t=>t.steps.length),
    own:sum(rows,t=>t.modelSteps),delegated:sum(rows,t=>t.delegated),
    ownCredits:sum(rows,t=>t.modelCredits),delegatedCredits:sum(rows,t=>t.delegatedCredits),
    undo:sum(rows,t=>t.steps.filter(s=>s.action==='undo').length),
    reset:sum(rows,t=>t.steps.filter(s=>s.action==='reset').length),
    events:events.length,revisions:events.filter(t=>t.changed).length,
    outsider:sum(rows,t=>t.counts.outsider),displaced:sum(rows,t=>t.counts.displaced),
    maxBranches:Math.max(...events.map(t=>t.branches)),
    modelSpent:Object.fromEntries(Object.keys(events[0].bill).map(k=>[k,sum(events,t=>t.bill[k])])),
    deltaSteps:sum(deltas,t=>t.cost),unchanged:deltas.filter(t=>!t.first).length,
    gained:sum(deltas,t=>Math.max(0,t.delta)),lost:sum(deltas,t=>Math.max(0,-t.delta)),
    modelMs:timing(rows.map(t=>t.wall)),hostDecisionMs:timing(rows.map(t=>t.history?.cpuMs??0)),
    liveMs:timing(rows.map(t=>t.elapsedMs)),pairMs:timing(items.map(t=>t.elapsedMs)),
    driverCpuMs:r3(sum(items,t=>t.cpuUs)/1000),maxKiB:Math.max(...items.map(t=>t.peakKiB))};
}
export function validate({items,index}){
  const h=read('docs/unified/evidence/U722b-intact.json.gz'),k=read(modelFile);
  const policy=digest({authority:'latch-on-first-decline',intact});
  assert.equal(index.source,source);assert.equal(index.policy,policy);
  assert.deepEqual(index.arms,['rescue']);
  for(const x of [items,index.plan,index.receipts])assert.equal(x.length,registry.length);
  const pairs=items.map(({arm,origin,source:id,policy:pid,result:r,seal,node},i)=>{
    const {code}=origin;
    assert.equal(id,index.source);assert.equal(pid,index.policy);assert.equal(node,index.node);
    assert.deepEqual(origin,openCode(code));assert.deepEqual(origin,registry[i]);
    assert.equal(arm,'rescue');assert.deepEqual(index.plan[i],{code,arm});
    assert.equal(seal,digest(r));assert.equal(seal,index.receipts[i]);
    assert.equal(r.code,code);assert.equal(r.linkage,digest(k.linkage));
    assert.equal(r.policy,rescuePolicy);assert.equal(r.view,'native');
    check(r);
    const record=h.run.records.find(t=>t.code===code),w=h.seals.find(t=>t.code===code);
    const before=k.items.find(t=>t.arm==='model'&&t.origin.code===code).result;
    const n=before.steps.length;
    assert.equal(r.modelSteps,n);assert.equal(r.modelCredits,before.won);
    assert.equal(r.firstOffer,n>0);
    assert.equal(r.proof.code,code);assert.equal(r.proof.won,r.won);assert.equal(r.proof.hash,r.hash);
    assert.equal(r.proof.count,r.steps.length);assert.equal(r.delegated+n,r.steps.length);
    assert.equal(r.delegatedCredits+before.won,r.won);
    assert.equal(r.counts.selected,n);assert.equal(r.decisions.length,r.steps.length);
    assert.equal(r.counts.observed+r.steps.filter(x=>Number.isNaN(+x.action)).length,r.steps.length);
    assert.equal(r.events.length,r.counts.opportunities);
    assert.equal(!!r.history,!!r.hand);
    const same=(x,y)=>{assert.equal(x.after,y.after);assert.equal(x.action,y.action);assert.deepEqual(x.point,y.point)};
    for(let j=0;j<r.steps.length;j++){
      assert.equal(r.decisions[j],j<n?'model':'history');
      if(j<n)same(r.steps[j],before.steps[j]);
    }
    for(const [j,e]of before.events.entries())assert.equal(r.events[j].before,digest(e.proof));
    for(const e of r.events)assert(e.branches<=32);
    if(r.hand){
      const t=r.hand;
      assert.equal(before.stopped,'abstention');assert.equal(t.at,n+1);assert.equal(t.won,before.won);
      assert.equal(t.used,before.cost.at(-1));assert.equal(t.received,n?r.steps[n-1].after:r.opening);
      assert.deepEqual(t.remaining,tailBudget(game.get(code).budgets,t.won,t.used));
      assert.equal(r.history.won,r.delegatedCredits);
      assert.equal(r.history.authority,'historical');assert.equal(r.history.memoryDigest,record.memoryDigest);
      if(n===0){
        assert.equal(r.hash,record.hash);assert.equal(r.history.questions,w.questions);
        assert.equal(r.history.decisions,w.decisions);assert.equal(r.proof.physical,record.physical);
      }
    }else assert.equal(r.delegated,0);
    const diff=divergence(r,record);
    const result={code,first:diff?.at??null,delta:r.won-record.won,cost:r.steps.length-record.steps.length};
    if(n&&r.hand){
      const j=record.cost.slice(0,before.won).reduce((s,v)=>s+v,0)+r.hand.used;
      result.resume={at:r.hand.at,sameOpening:r.hand.received===(j?record.steps[j-1].after:record.opening),
        remaining:r.hand.remaining[0],reference:record.steps[j]?.point,delegated:r.steps[n]?.point};
    }
    return result;
  });
  return {pairs,...Object.fromEntries(['all','A','B'].map(p=>
    [p,totals(items.filter(t=>p==='all'||t.origin.population===p),pairs)]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output=file,root]=process.argv.slice(2);
  if(root)assert(!existsSync(output));
  const data=root?frozenBatch(root,['rescue']):read(output);
  const stats=validate(data);
  if(root)save(output,{...data,stats});
  assert.deepEqual(read(output).stats,JSON.parse(JSON.stringify(stats)));
  for(const p of ['A','B','all']){
    const x=stats[p];
    console.log(p,x.complete,x.won,x.steps,x.own,x.ownCredits,x.delegated,x.delegatedCredits,x.lost,x.maxBranches);
  }
  console.log('changed',stats.pairs.filter(t=>t.first).map(t=>[t.code,t.first,t.delta,t.cost]));
}
