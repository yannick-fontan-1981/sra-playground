// Read-only checks shared by the terminal qualifications. Matched paths
// compare actions in the native frame, independently of visible colours.
import assert from 'node:assert/strict';
import { baseline, check, compare, digest, evidence, matchSet, read, selected, sum, totals } from './harness.mjs';
import { measure } from './metrics.mjs';
import { experiences, slices, subtractions, treatment, verifyIsolation } from './restrict.mjs';

const groups=read(evidence+'U56-separation.json').summaries;
export function verifyLibrary(row){
  const arm=treatment(row.policy,!!row.separation);
  if(!arm){assert(!row.separation);return;}
  const source=experiences.includes(arm)?read(evidence+'U59b-register.json'):
    subtractions.includes(arm)?read(evidence+'U57-gates.json'):
    slices.includes(arm)?read(evidence+'U56-withdrawals.json'):groups;
  const entries=source.filter(g=>g.test.includes(row.code));
  assert.equal(entries.length,1);
  verifyIsolation(row.separation,entries[0].arms[arm].digest);
}
export function verifyPath(r,p){
  check(r);
  assert.equal(digest(r.decisions),r.audit);
  assert.equal(r.decisions.length,r.steps.length);
  verifyLibrary(r);
  assert.deepEqual([p.code,p.view,p.policy,p.hash,p.count,p.won,p.state],
    [r.code,r.view,r.policy,r.hash,r.steps.length,r.won,r.state]);
  assert.match(p.physical,/^[a-f0-9]{64}$/);
  let k=0;
  assert.deepEqual(p.reached,r.cost.slice(0,r.won).map(n=>(k+=n)));
  assert.equal(digest(r.steps),r.hash);
}
export function checked(label,keep=false){
  const root=evidence+label;
  const {rows,policy,view,set}=read(root+'-runs.json.gz');
  const m=read(root+'.json'),proof=read(root+'-replay.json.gz');
  matchSet(rows,selected[set]??set.split(','));
  assert.equal(proof.records,rows.length);
  assert.equal(proof.distinct,rows.length);
  assert.equal(proof.runs.length,rows.length);
  assert.equal(proof.executed,proof.steps);
  assert.equal(proof.steps,sum(rows,r=>r.steps.length));
  assert.deepEqual([m.policy,m.view,m.set],[policy,view,set]);
  assert.equal(m.audit,digest(rows.map(r=>r.audit)));
  assert.equal(m.trajectories,digest(rows.map(r=>r.hash)));
  assert.deepEqual(m.comparison.after,totals(rows));
  assert.deepEqual(m.metrics,measure(rows));
  const entries=rows.map((r,i)=>{
    assert.deepEqual([r.policy,r.view,r.fingerprint],[policy,view,m.fingerprint]);
    const p=proof.runs[i];
    verifyPath(r,p);
    const {decisions,algebra,stages,...compact}=r;
    return {...(keep?r:compact),physical:p.physical,reached:p.reached};
  });
  const sources=[...new Set(entries.map(x=>x.source))];
  return {label,policy,view,set,sources,fingerprint:m.fingerprint,metrics:m.metrics,
    totals:totals(entries),rows:entries};
}
export function armSummary(x){
  const {label,policy,view,set,sources,fingerprint,metrics:m,totals}=x;
  return {label,policy,view,set,sources,fingerprint,totals,
    cpuMs:m.costs.cpuMs,peakKiB:m.costs.peakKiB,forecasts:m.forecasts,outcomes:m.forecast,
    before:m.capacities.before,contracts:m.capacities.all,modules:m.algebra.modules,operations:m.algebra.operations};
}
export function requireSameSetup(arms) {
  const [{fingerprint,rows,sources}]=arms;
  for(const arm of arms){
    assert.equal(arm.fingerprint,fingerprint);
    assert.equal(arm.sources.length,1);
    assert.deepEqual(arm.sources,sources);
    assert.deepEqual(arm.rows.map(r=>[r.code,r.seed,r.levels]),rows.map(r=>[r.code,r.seed,r.levels]));
  }
}
// The same prefix is an actual common observation history. A proposal after
// the first difference is no longer a matched comparison.
export function divergence(a,b){
  assert.equal(a.code,b.code);
  assert.equal(a.seed,b.seed);
  assert.equal(a.view,b.view);
  assert.equal(a.opening,b.opening);
  let i=0;
  while(i<a.steps.length&&i<b.steps.length&&digest(a.steps[i])===digest(b.steps[i]))i++;
  const point=x=>x?[x.action,...(x.point?[x.point.x,x.point.y]:[])]:null;
  const before=i?a.steps[i-1].after:a.opening;
  const left=point(a.steps[i]),right=point(b.steps[i]);
  if(!left&&!right)return;
  assert.notDeepEqual(left,right,'Different native outcome after the same commands');
  return {code:a.code,decision:i+1,level:(a.steps[i]??b.steps[i]).level,before,left,right};
}
export function paired(left,right){
  const after=new Map(right.map(r=>[r.code,r]));
  const comparison=compare(left,right);
  const diffs=left.filter(a=>a.hash!==after.get(a.code).hash).map(a=>{
    const b=after.get(a.code);
    assert.notEqual(a.physical,b.physical);
    const delta=divergence(a,b);
    assert(delta);
    return delta;
  });
  assert.deepEqual(diffs.map(x=>x.code),comparison.changedPaths);
  return {...comparison,divergences:diffs,
    differentAudits:left.filter(a=>a.audit!==after.get(a.code).audit).map(a=>a.code)};
}
export function versusInitial(arm){
  assert.equal(arm.set,'all');
  assert.equal(arm.view,'native');
  return compare(baseline,arm.rows);
}
