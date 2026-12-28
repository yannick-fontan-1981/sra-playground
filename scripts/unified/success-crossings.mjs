import assert from 'node:assert/strict';
import {seriesBranches,optionReceipts} from './series-branches.mjs';
import {seriesBasis} from './success-series.mjs';
import {crossingLaws} from '../../src/gsa/factors/crossing-laws.mjs';

const contacts=q=>q.answers.filter(t=>t.rule==='reappearance').map(t=>t.meta);
export function crossingEvidence(){
  const {views,current,paid}=seriesBranches('U214c');
  const readings=views.map(t=>{
    const tests=t.decisions.flatMap(d=>contacts(seriesBasis(d)));
    return {active:t.active,view:t.view,finished:t.finished,
      trials:tests.map(q=>{
        const m=crossingLaws(q.a,q.b,q.at,{size:q.size});
        const queries=[...q.tested,...q.controls].map(t=>t.t);
        const before=m.select(queries);
        assert.equal(q.tested[0].t,before.t);assert.deepEqual(q.tested[0].alternatives,before.alternatives);
        return {first:before.t,laws:m.laws,live:q.live,checks:q.controls.length,
          later:q.controls.map(t=>t.actual),experiment:q.tested[0].actual,
          available:q.options.map(t=>[t.law,t.choices.length])};
      })};
  });
  const alternatives=optionReceipts(current,paid,q=>contacts(q).flatMap(t=>
    [...new Set(t.options.flatMap(u=>u.choices))]));
  assert(alternatives.every(t=>t.won===t.selected));
  return {views:readings,alternatives};
}
