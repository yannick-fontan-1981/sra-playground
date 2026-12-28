// The admitted curriculum is the only diagnostic panel. Closed tests
// of the full panel go through graduate-test, never through this tool.
import assert from 'node:assert/strict';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {curricula} from './widening-sources.mjs';

export function controls(folder,policy,views=['native','combined','keysdbac']){
  const admitted=[...new Set(curricula().map(r=>r.source.code))].sort();
  const arms=views.map(view=>{
    const dir=folder+'/'+view+'/'+policy+'/';
    const {manifest,summary,rows,elapsedMs,workers}=read(dir+'panel.json.gz');
    const {runs,records,distinct,steps,executed}=read(dir+'checked.json.gz');
    assert.equal(manifest.view,view);
    assert.equal(manifest.policy,policy);
    for(const group of [rows,runs])assert.deepEqual(group.map(x=>x.code).sort(),admitted);
    assert.equal(records,admitted.length);assert.equal(distinct,records);
    assert.equal(steps,executed);assert.equal(steps,summary.gestures);
    assert.equal(steps,sum(rows,r=>r.steps.length));assert.equal(summary.won,sum(rows,r=>r.won));
    assert.equal(summary.finished,rows.filter(r=>r.finished).length);
    const cases=rows.map(t=>{
      const r=runs.find(z=>z.code===t.code);
      for(const k of ['hash','won','state','view','policy'])assert.equal(r[k],t[k]);
      for(const k of ['source','view','policy','fingerprint'])assert.equal(t[k],manifest[k]);
      assert.equal(t.steps.length,r.count);
      return {...r,levels:t.levels,receipt:t.receipt,cost:t.cost,cpuUs:t.cpuUs};
    });
    return {manifest,summary,elapsedMs,workers,executed,proof:digest(cases),cases};
  });
  assert.equal(new Set(arms.map(a=>a.manifest.source)).size,1);
  return arms;
}
export function compare(left,right){
  return right.map(a=>{
    const view=a.manifest.view;
    const old=left.find(t=>t.manifest.view===view);
    assert(old);
    const deltas=a.cases.map(t=>{
      const b=old.cases.find(z=>z.code===t.code);assert.equal(t.levels,b.levels);
      return {code:t.code,reached:t.won-b.won,finished:Number(t.won===t.levels)-Number(b.won===t.levels),
        commands:t.count-b.count,changed:t.physical!==b.physical};
    });
    const select=f=>deltas.filter(f).map(t=>t.code);
    return {view,won:select(d=>d.finished>0),lost:select(d=>d.finished<0),improved:select(d=>d.reached>0),
      declined:select(d=>d.reached<0),different:select(d=>d.changed),commands:sum(deltas,d=>d.commands)};
  });
}
if(import.meta.main){
  const [tag,folder,policy,base,...views]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z0-9]*$/);
  const arms=controls(folder,policy,views.length?views:undefined);
  const comparison=base&&base!=='-'?compare(read(evidence+base+'-controls.json.gz').arms,arms):null;
  save(evidence+tag+'-controls.json.gz',{tag,arms,comparison});
  console.log(arms.map(a=>[a.manifest.view,a.summary.finished,a.summary.won,a.executed,a.summary.pilotCpuMs]));
  if(comparison)console.log(comparison);
}
