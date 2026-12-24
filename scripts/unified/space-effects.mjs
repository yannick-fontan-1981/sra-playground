// Matched differences conditioned on the entire layout. The variants of
// one chart share an opening. Do not treat them as independent draws.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { read,evidence,digest,save,sum } from './harness.mjs';
import { variants } from './space-trials.mjs';

export const order=['discoveries','translated','alternative','alternateframes'];
export function contrasts(report){
  const layouts=new Set(report.rows.map(r=>r.index));
  const caseCount=layouts.size*variants.length;
  assert.equal(report.rows.length,caseCount*order.length);
  const dif=f=>f[3]-f[2]-f[1]+f[0];
  const pairs=[];
  for(const layout of layouts)for(const law of variants){
    const arms=report.rows.filter(t=>t.index===layout&&t.law===law);
    assert.deepEqual(arms.map(t=>t.mode),order);
    assert.equal(new Set(arms.map(t=>t.optimum)).size,1);
    const won=arms.map(t=>t.won),gestures=arms.map(t=>t.gestures);
    const locations=arms.map(t=>t.chart?.verifiedSuffix??0);
    const delta=won[3]-won[0];
    const interaction=dif(won);
    const joint=won[3]&&!won[0]&&!won[1]&&!won[2];
    pairs.push({layout,law,won,gestures,locations,delta,interaction,joint:!!joint,
      common:won.every(Boolean),gestureInteraction:dif(gestures)});
  }
  function summary(rows){
    const gains=rows.filter(r=>r.delta>0),losses=rows.filter(r=>r.delta<0);
    const ids=f=>rows.filter(f).map(t=>[t.layout,t.law]);
    const common=rows.filter(t=>t.common);
    const total=field=>order.map((_,i)=>sum(rows,t=>t[field][i]));
    return {n:rows.length,won:total('won'),gestures:total('gestures'),locations:total('locations'),
      gains:gains.length,losses:losses.length,interaction:sum(rows,t=>t.interaction),
      commonWins:common.length,commonGestures:order.map((_,i)=>sum(common,t=>t.gestures[i])),
      joint:ids(t=>t.joint),negative:ids(t=>t.interaction<0),worse:ids(t=>t.delta<0),
      gestureInteraction:sum(rows,t=>t.gestureInteraction)};
  }
  const byLaw=Object.fromEntries(variants.map(law=>[law,summary(pairs.filter(r=>r.law===law))]));
  const byLayout=[...layouts].map(index=>{
    const q=summary(pairs.filter(r=>r.layout===index));
    return {index,won:q.won,delta:q.won[3]-q.won[0],interaction:q.interaction};
  });
  const costs=order.map(mode=>{
    const rows=report.rows.filter(r=>r.mode===mode);
    const opportunities=key=>sum(rows,r=>r.chart?.events[key]??0);
    return {mode,ms:sum(rows,r=>r.ms),cpuUs:sum(rows,r=>r.cpuUs),
      lost:opportunities('lost'),reconsidered:opportunities('alternative-approach'),
      predicted:opportunities('predicted-displacement'),
      encounters:opportunities('crossing'),votes:sum(rows,r=>r.chart?.votes??0)};
  });
  return {anchor:report.anchor,binding:digest(report),controls:order,comparisons:report.matched,
    all:summary(pairs),byLaw,byLayout,costs,pairs};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [label,flag]=process.argv.slice(2);
  const result=contrasts(read(evidence+label+'.json'));
  const out=evidence+label+'-effects.json';
  if(flag==='--write')save(out,result);
  assert.deepEqual(read(out),result);
  for(const [law,q]of Object.entries({...result.byLaw,all:result.all}))
    console.log(law,q.won,q.interaction,q.gains,q.losses,q.joint.length);
  console.log(result.byLayout.map(t=>t.delta),result.costs);
}
