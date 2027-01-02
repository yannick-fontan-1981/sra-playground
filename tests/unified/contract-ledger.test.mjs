import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audit,results} from '../../scripts/unified/relational/contract-analysis.mjs';
import {digest,versioned} from '../../scripts/unified/relational/anticipation-log.mjs';
import {first} from '../../scripts/unified/relational/contract-forecast.mjs';
import {second} from '../../scripts/unified/relational/contract-decision.mjs';
import {third} from '../../scripts/unified/relational/contract-verdict.mjs';
import {draw} from '../../scripts/unified/relational/contract-sampling.mjs';

const report=versioned(results),actual=audit();
const {metrics,primary,twins,novelty}=actual;
const a=versioned(first).record,b=versioned(second).record,c=versioned(third).record;
test('the draw is fixed before prediction and all three stages are bound by content',()=>{
  assert.equal(a.revision,'192292eea62bb2dc5a1b04f068351da5567a5fe7');
  assert.equal(digest(draw(a.revision).rows),digest(a.rows));
  assert.equal(digest(actual),report.hash);
  assert.equal(actual.size.tokens,160);
  assert.equal(actual.size.visible,320);
  assert.equal(actual.size.worlds,424);
  assert.equal(twins.ambiguous,104);
  assert.equal(twins.commonFirst,104);
  assert.equal(twins.differentOutcomes,48);
  assert.equal(twins.aliasScores,0);
  assert.equal(twins.aliasDifferences.length,4);
});
test('the withheld arm only changes who may rank the first projection',()=>{
  assert.equal(a.arms.ranked[0],a.arms.withheld[0]);
  for(const [j,row] of a.rows.entries()){
    const q=a.answers.core[j].forecast;
    for(const key of ['ranked','withheld']){
      const packet={frame:row.frame,invoice:q.charge,orders:q.alternatives[a.arms[key][1]]};
      assert.equal(digest(packet),b.results[key][j].packet);
    }
  }
  assert.deepEqual(metrics.ranked.pressure.early,metrics.withheld.pressure.early);
  assert.equal(metrics.withheld.changes.order,174);
  assert.equal(metrics.withheld.changes.call,50);
  assert.equal(metrics.ranked.wins,92);
  assert.equal(metrics.withheld.wins,73);
  assert.equal(metrics.withheld.losses,19);
  assert.equal(metrics.withheld.gains,0);
  assert.equal(metrics.project.wins,92);
  assert.equal(metrics.project.pressure.late.search,2190);
  assert.equal(metrics.ranked.pressure.late.search,438);
  assert.equal(metrics.direct.changes.trajectory,0);
});
test('an alternative identity at equal strength makes a previously destructive test usable',()=>{
  const r=a.rows[15],p=a.answers.core[15].forecast;
  assert.deepEqual(p.alternatives.guided,[[75,41]]);
  assert.deepEqual(p.alternatives.near,[[28,41]]);
  const get=id=>r.frame.catalog.find(s=>s.id===id);
  const identity=get(41).removes[0].origin;
  assert.equal(get(28).gives[0].origin,identity);
  assert.notEqual(get(75).gives[0].origin,identity);
  assert.equal(get(75).gives[0].ttl,3);
  assert.deepEqual(c.observed.ranked[25].actual.orders,[75,41]);
  assert.equal(c.observed.withheld[25].actual.solved,0);
  assert.equal(c.observed.ranked[25].actual.solved,1);
});
test('signs and prior knowledge are distinct from observed benefit',()=>{
  assert.equal(primary.actual,158);
  assert.equal(primary.called,120);
  assert.equal(primary.truePositive,120);
  assert.equal(primary.omissions.length,38);
  assert.equal(primary.wrongSignBound.length,0);
  assert.equal(novelty.primary.recombined.pairs,1);
  assert.equal(novelty.primary.recombined.productive,0);
  assert.equal(novelty.primary.declared.productive,10);
  assert.equal(metrics.third.wins,96);
  assert.equal(metrics.third.moreThanPair,8);
  assert.equal(actual.recoverable.missingDespiteAffordability,12);
  assert.equal(metrics.ranked.rescue,0);
  for(const r of Object.values(metrics)){
    assert.equal(r.unpaid,0);
    assert.equal(r.risk,0);
    assert(r.pressure.peak<=32);
  }
  for(const m of c.measures)assert.deepEqual(m.search.count,[1,5,20,60]);
});
