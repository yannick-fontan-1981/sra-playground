import assert from 'node:assert/strict';
import {seriesBranches,optionReceipts} from './series-branches.mjs';
import {seriesBasis} from './success-series.mjs';

export function trendsEvidence(){
  const {views,current,paid}=seriesBranches('U214b');
  const readings=views.map(t=>{
    const tests=t.decisions.flatMap(d=>seriesBasis(d).answers.filter(a=>a.rule==='flux'||a.rule==='holding'));
    const receipts=t.decisions.flatMap(d=>d.modelReceipt.completed?.trends??[]);
    assert.equal(tests.length,receipts.length);
    const angle=tests.find(a=>a.field==='shapeAngle'),flow=tests.find(a=>a.rule==='flux');
    return {active:t.active,view:t.view,finished:t.finished,tests:tests.length,
      compatible:receipts.filter(t=>t.compatible).length,conflict:receipts.filter(t=>!t.compatible).length,
      duplicates:receipts.reduce((n,t)=>n+t.sources-1,0),
      ...angle&&{duration:angle.meta.duration,phase:angle.meta.phase,changes:angle.meta.changes,
        next:angle.meta.next},
      ...flow&&{sum:flow.meta.total,rate:flow.meta.rate,open:flow.meta.experiment.status==='open'}};
  });
  const rivals=optionReceipts(current,paid,q=>q.answers.filter(t=>t.rule==='flux').flatMap(t=>t.meta.rivals));
  const imposed=optionReceipts(current,paid,q=>q.answers.some(t=>t.rule==='holding'||t.rule==='flux')?[q.index]:[]);
  const conflict=optionReceipts(current,paid,q=>q.answers.filter(t=>t.rule==='holding'&&
    !t.allowed.includes(q.index)).flatMap(t=>t.allowed));
  assert(rivals.every(t=>!t.won&&!t.selected)&&imposed.every(t=>t.won&&t.selected));
  assert(conflict.every(t=>!t.won&&!t.selected));
  return {views:readings,rivals,imposed,conflict};
}
