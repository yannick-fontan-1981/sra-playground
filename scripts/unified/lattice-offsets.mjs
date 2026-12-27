// Contrast automatic contour alignment and the origin inferred after
// motion. Calibration by other routes is intentionally left intact.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {digest,read,save,evidence,selected,sum} from './harness.mjs';
import {paired,first,verify,summary,pairs,delta,interaction,outcome} from './lattice-interactions.mjs';
import {csv} from './progress-audit.mjs';

export const settings=['tileorigindepartureorigin','departureorigin','tileorigin','']
  .map(k=>'factoredregisters'+(k?'without'+k:''));
export function audit(row,arm,withheld=false){
  const r=row.learning.gridAudit;
  assert.equal(r.withhold,withheld);
  assert(!r.cut);
  const t=r.origins;
  assert.equal(t.staticOff,!(arm&1));
  assert.equal(t.motionOff,!(arm&2));
  for(const k of ['fitted','nonzero','attempts','possible','refined']){
    assert(Number.isSafeInteger(t[k])&&t[k]>=0);
  }
  assert(t.fitted>=t.nonzero);
  assert(t.fitted>=t.attempts&&t.attempts>=t.possible&&t.possible>=t.refined);
  if(t.motionOff)assert.equal(t.refined,0);
  return t;
}
function jointOpenings(rows){
  const trials=[];
  const start=t=>[t.opening,...t.reached.map(i=>t.steps[i-1].after)];
  const openings=rows.map(start);
  for(let level=0;level<rows[3].won;level++){
    if(rows.slice(0,3).some(r=>r.won!==level))continue;
    assert(openings.every(t=>t[level]));
    if(new Set(openings.map(t=>t[level])).size===1)trials.push(level+1);
  }
  return trials;
}
export function compare(arms){
  const indices=verify(arms,settings);
  const motion=read(evidence+'U205a-motion.json').lists.regular;
  const centered=read(evidence+'U205b-centers.json').rows.filter(t=>t.cases.some(c=>c.center)).map(t=>t.code);
  const eligible=new Set([...motion,...centered]);
  const before=read(evidence+'U203n-milestones.json').rows;
  const rows=selected.all.map((code,i)=>{
    const series=indices.map(group=>group.get(code)),end=series[3];
    const r=paired(series);
    const origins=series.map((t,j)=>audit(t,j));
    assert.equal(before[i].code,code);
    assert.equal(end.opening,series[0].opening);
    return {...r,origins,observed:eligible.has(code),sameNative:end.hash===before[i].hash&&r.hashes[3]===before[i].physical,
      firstBoth:first(series[0],end),firstContour:first(series[2],end),firstMotion:first(series[1],end),
      sameOpening:jointOpenings(series)};
  });
  const effect={combined:delta(rows,0,3),contour:delta(rows,2,3),motion:delta(rows,1,3),
    contourOnly:delta(rows,0,1),motionOnly:delta(rows,0,2)};
  const {both}=pairs(rows,{both:[0,1,2,3]});
  const list=f=>rows.filter(f).map(r=>r.code);
  const incidence=rows=>({worlds:rows.length,
    proposed:rows.filter(r=>r.origins[3].nonzero).length,
    recovered:rows.filter(r=>r.origins[3].refined).length,
    changed:rows.filter(r=>r.firstBoth).length,
    improved:rows.filter(r=>r.values[3]>r.values[0]).length,
    harmed:rows.filter(r=>r.values[3]<r.values[0]).length,
    levels:sum(rows,r=>r.values[3]-r.values[0]),gestures:sum(rows,r=>r.gestures[3]-r.gestures[0])});
  const groups={all:incidence(rows),observed:incidence(rows.filter(r=>r.observed)),
    remaining:incidence(rows.filter(r=>!r.observed))};
  return {manifest:arms[3].manifest,proof:digest(arms),summary:summary(arms),groups,
    main:effect,comparison:both,sameOpening:list(r=>r.sameOpening.length),changedSince:list(r=>!r.sameNative),rows};
}
function table({rows}){
  return csv({rows:rows.map(t=>({
    code:t.code,levels:t.levels,observedMotion:t.observed,neither:t.values[0],contourOnly:t.values[1],
    motionOnly:t.values[2],both:t.values[3],change:t.values[3]-t.values[0],interaction:interaction(t.values),
    effect:outcome(t.values),jointFromSameOpening:t.sameOpening.join('+')||'-',
    stepsWithout:t.gestures[0],steps:t.gestures[3],firstChange:t.firstBoth,firstContour:t.firstContour,firstMotion:t.firstMotion,
    automatic:t.origins[3].fitted,offset:t.origins[3].nonzero,attempts:t.origins[3].attempts,
    supports:t.origins[3].possible,revisions:t.origins[3].refined,unchangedSinceU203:t.sameNative
  }))});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const tag=evidence+'U206p-',report=compare(read(tag+'results.json.gz').arms);
  if(mode==='--write'){
    save(tag+'offsets.json',report);
    writeFileSync(tag+'offsets.csv',table(report));
  }else{
    assert.equal(digest(report),digest(read(tag+'offsets.json')));
    assert.equal(table(report),readFileSync(tag+'offsets.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(report.groups,report.sameOpening,report.changedSince);
  for(const [k,v]of Object.entries(report.main))console.log(k,v.levels,v.higher.join(' '),'/',v.lower.join(' '));
}
