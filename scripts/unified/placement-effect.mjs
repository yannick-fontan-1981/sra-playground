// A complete 2 × 2 × 2 experiment on one exposed case. Keep the actual
// physical suffix separate from a plan that existed but was abandoned.
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {read,save,digest} from './harness.mjs';
const order=['none','position','union','visible','actor','surface','fixed','all'];
const switches=['testPositions','includeOverlay','preserveActor'];
const policy=name=>configuration(name.replace(/^counted-/,''));

export function effects(rows,metric){
  assert.equal(rows.length,8);
  const values=rows.map(t=>t[metric]);
  assert(values.every(Number.isFinite));
  for(let b=1;b<=4;b*=2)for(let i=0;i<8;i++)if(i&b)values[i]-=values[i^b];
  return values;
}
export function contrast(left,right){
  assert.equal(left.code,right.code);
  const arms={...left.records,...right.records};
  assert.deepEqual(Object.keys(arms).sort(),[...order].sort());
  const {all}=arms,base=policy(all.policy);
  const rows=order.map((key,index)=>{
    const r=arms[key];
    const expected={...base};
    switches.forEach((s,i)=>{expected[s]=!!(index&(1<<i))});
    assert.deepEqual(policy(r.policy),expected);
    for(const field of ['opening','source','fingerprint','view'])assert.equal(r[field],all[field]);
    assert.equal(r.view,'native');
    assert.equal(r.levels.length,all.levels.length);
    assert.deepEqual(r.levels.slice(0,-1),all.levels.slice(0,-1));
    assert.equal(r.won,r.levels.filter(t=>t.credit).length);
    assert.equal(r.steps,r.levels.reduce((n,t)=>n+t.gestures,0));
    const planned=r.levels.at(-1).placements?.at(-1);
    const m=r.placement;
    return {key,on:switches.filter(k=>expected[k]),policy:r.policy,hash:r.hash,physical:r.physical,
      levels:r.won,wins:Number(r.won===r.levels.length),gestures:r.steps,
      proposed:m.plans,candidates:m.candidates,verified:m.verified,partial:m.overlaps,
      ...planned&&{forecast:planned.predicted},followed:planned?.matched??0,
      exact:Number(!!planned?.complete&&planned.actual===planned.predicted),
      cpuUs:r.cpuUs,wallMs:r.ms};
  });
  const changes=Object.fromEntries(['levels','wins','gestures','proposed','verified','exact']
    .map(k=>[k,effects(rows,k)]));
  const reference=rows.at(-1),partial=rows[3];
  return {scope:'One diagnostic, not blind. Each effect is the alternating sum over subsets of the active switches in that row. Row 0 is the baseline. Time is descriptive.',
    code:left.code,source:all.source,inputs:[digest(left),digest(right)],order,switches,rows,changes,
    commonForecast:!!reference.forecast&&reference.forecast===partial.forecast,
    physicalPaths:new Set(rows.map(t=>t.physical)).size};
}
if(import.meta.main){
  const [a,b,out]=process.argv.slice(2);
  const report=contrast(read(a),read(b));
  save(out,report);
  console.log(report.changes,report.commonForecast,report.physicalPaths);
}
