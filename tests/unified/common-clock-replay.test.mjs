import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load} from '../../scripts/unified/continuing-study.mjs';
import {paired} from '../../scripts/unified/continuing-pairs.mjs';

const {records,verdict:{arms}}=load('docs/unified/evidence/U746b-clock.json.gz');
test('separate conventional and geometric identities, account for every new completion',()=>{
  const a=arms.combined;
  assert.equal(a.summary.bases,120);
  assert.equal(a.base.both,93);
  assert.equal(a.againstPrior.losses.length,0);
  const g=a.againstPrior.changes;
  assert.equal(g.length,17);
  assert(g.every(t=>t.j===2&&t.left===null&&t.right.d===6&&t.to&&!t.from));
  const b=paired(records,'cold','combined');
  console.log('paired gains and losses against local cold',b.gains.length,b.losses);
  assert.equal(arms.lower.againstActive.same,240);
  assert.equal(arms.noReclaim.againstActive.same,240);
  assert.equal(arms.justReclaim.againstPrior.same,240);
});
test('charge predictive timing separately from its effect on the chosen command',()=>{
  for(const k of ['lower','measured','inherited','combined','direct']){
    let observed=0,right=0,early=0,late=0,missing=0;
    for(const p of records)for(const r of p.runs[k].rows){
      for(const [i,t] of r.steps.entries()){
        if(t.action?.d!==6)continue;
        const schedule=t.clock.schedules.find(a=>a.active===t.guided);
        assert(schedule?.applied);
        const f=t.feedback.result;
        const result=f.revision==='outstanding-intermediate'?r.steps[i+1].feedback.result:f;
        if(result.terminal){missing++;continue}
        assert.equal(f.index,result.index);
        const estimate=schedule.windows[f.index].lower;
        assert.equal(typeof result.signal,'boolean');
        observed++;right+=Number(estimate===result.duration);
        early+=Number(estimate<result.duration);late+=Number(estimate>result.duration);
      }
    }
    assert.equal(observed,right+early+late);
    assert.equal(observed,745);
    assert.equal(missing,186);
    console.log(k,{observed,right,early,late,missing});
  }
});
