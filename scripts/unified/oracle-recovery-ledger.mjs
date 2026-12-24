// Attest counterfactual branches from the same public prefix and useful probe.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,save,digest,sum} from './harness.mjs';
const [mode='--check',folder]=process.argv.slice(2);
const path='docs/unified/distillation/recovery.json.gz';
const {games}=read('docs/unified/distillation/sources.json');
const prior=mode==='--check'?read(path):undefined;
const seeds=new Map(read('docs/unified/evidence/U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));
assert(prior||mode==='--write'&&folder);
const rows=[];
const signature=x=>assert.match(x,/^[0-9a-f]{64}$/);
for(const code of Object.keys(games).sort()){
  const r=folder?read(join(folder,code+'.json')):prior.rows.find(x=>x.code===code);
  assert.equal(r.code,code);
  assert.equal(r.trace,games[code].traceSHA256);
  assert.equal(r.seed,seeds.get(code));
  const {attempts,best,arms,depth,baseline}=r;
  assert(games[code].levels.some(x=>x.n===r.level));
  assert.equal(r.prior,sum(games[code].levels.filter(x=>x.n<r.level),x=>x.steps));
  assert(baseline.credit&&baseline.spent===depth+baseline.remainingUsed&&depth>=1);
  for(const h of [r.opening,r.before,r.history,r.expected,r.plan,baseline.trajectory,baseline.tail])signature(h);
  assert.deepEqual(best,attempts.toSorted((x,y)=>y.rank-x.rank)[0]);
  for(const t of attempts){
    signature(t.observation);signature(t.common);
    assert.equal(t.spent,depth+1);
    assert(r.allowed.includes(Array.isArray(t.a)?6:t.a));
    if(t.rank>=0)assert.equal(t.rank,t.observation===r.expected?0:t.observation===r.before?1:t.observation===r.opening?2:3);
  }
  assert.deepEqual(Object.keys(arms),['keep','undo','reset',...(arms.seventh?['seventh']:[])]);
  assert.equal(arms.keep.restored,best.observation);
  for(const [name,v]of Object.entries(arms)){
    for(const h of [v.trajectory,v.tail,v.restored])signature(h);
    assert.equal(v.atStart,v.restored===r.opening);
    assert.equal(v.atPrior,v.restored===r.before);
    assert.equal(v.resume,name==='reset'||name==='seventh'&&v.atStart);
    if(!v.resume)assert.equal(v.exactTail,v.tail===baseline.tail);
    assert.equal(v.spent,depth+1+Number(name!=='keep')+v.remainingUsed);
    assert(v.remainingUsed<=baseline.spent-(v.resume?0:depth));
    assert(!v.exactTail||v.credit);
  }
  rows.push(r);
}
const summary=rs=>Object.fromEntries(['keep','undo','reset','seventh'].map(k=>{
  const avail=rs.filter(r=>r.arms[k]),arms=avail.map(r=>r.arms[k]);
  const count=f=>arms.filter(f).length;
  return [k,{n:arms.length,atStart:count(t=>t.atStart),atPrior:count(t=>t.atPrior),
    credit:count(t=>t.credit),exactTail:count(t=>t.exactTail),cost:sum(arms,t=>t.spent),
    rescued:avail.filter(t=>!t.arms.keep.credit&&t.arms[k].credit).length,
    lost:avail.filter(t=>t.arms.keep.credit&&!t.arms[k].credit).length,
    drift:avail.filter(t=>!t.arms[k].exactTail).map(t=>t.code)}];
}));
const counts={games:rows.length,tried:sum(rows,r=>r.attempts.length),
  selectionCost:sum(rows,r=>sum(r.attempts,t=>t.spent)),
  baseline:sum(rows,r=>r.baseline.spent),all:summary(rows),
  distinct:summary(rows.filter(r=>r.best.rank===3&&r.opening!==r.before)),
  other:rows.filter(r=>r.best.rank!==3||r.opening===r.before).map(r=>r.code)};
const result={counts,rows};
if(prior)assert.equal(digest(prior),digest(result));else save(path,result);
console.log(JSON.stringify(counts,(k,v)=>k==='drift'&&v.length>12?v.length:v));
