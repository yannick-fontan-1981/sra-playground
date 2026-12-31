import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';
const sha='c20e8de9ea2b6249d56aa961fc13bc49e1ac8fdd';
const conditions=['regionPlan','positionStudy','retainedLaws','possibleStudy','directStudy'];
function study(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const compare=verifyComparison(x);
  const direct=compare('possibleStudy','directStudy');
  assert(direct.differences.every(t=>t.review&&t.equal));
  assert.deepEqual([...new Set(Object.values(x.sources))],[sha]);
  const metrics=k=>x.arms[k].metrics;
  const interaction=key=>{
    const [base,a,b,ab]=conditions.map(k=>metrics(k)[key]);
    return ab-a-b+base;
  };
  return {x,compare,metrics,interaction};
}
test('U672 separates making a test reachable from retaining an unrelated premise after a surprise',()=>{
  const {x,compare,metrics,interaction}=study('U672b');
  assert.deepEqual(conditions.map(k=>metrics(k).won),[53,53,53,54,54]);
  assert.deepEqual([interaction('won'),interaction('finished')],[1,0]);
  const diff=compare('regionPlan','possibleStudy');
  assert.deepEqual(diff.differences.filter(t=>!t.equal).map(t=>[t.code,t.delta,t.first.at]),
    [['SS09',1,145]]);
  const record=k=>x.arms[k].records.find(t=>t.code==='SS09');
  const r=record('possibleStudy');
  const prior=i=>x.observations[r.trace].find(t=>t.i===i).prior;
  const work=k=>record(k).projections.find(t=>t.at===150)?.trials.map(t=>t.expanded);
  const stage=prior(144).project.phases.enableMeasurement;
  assert.deepEqual([stage.work.expanded,stage.work.steps],[10,198]);
  assert.deepEqual(stage.change[0].points,[168]);
  assert.deepEqual(stage.change[0].after,[343,212]);
  assert.equal(stage.change[0].turn,1);
  assert.deepEqual(prior(144).recourse,[2,5,-2]);
  assert.deepEqual(prior(147).position.threats,[168,172]);
  assert.equal(prior(147).recourse.length,58);
  assert.deepEqual(prior(150).position.threats,[]);
  assert.deepEqual(prior(150).position.bridges,[286]);
  assert.deepEqual(prior(150).retention.revised,['crates','bridges']);
  assert.deepEqual(prior(150).retention.assignment,[2,3]);
  assert.deepEqual(prior(150).retention.links,[{condition:1,receiver:285,reversed:false}]);
  assert.deepEqual(work('positionStudy'),[12000,6021]);
  assert.deepEqual(work('possibleStudy'),[11459]);
  assert.equal(prior(150).recourse.length,53);
  assert.deepEqual(prior(150).recourse.map(n=>n<0?6:n),x.sequences[r.hash].slice(149,202).map(t=>t.action));
  assert.deepEqual(r.proof.reached,[59,85,143,202]);
  assert.equal(r.proof.state,'GAME_OVER');
  assert.equal(r.proof.count,207);
  assert.deepEqual(['exactStudy','entryStudy'].map(k=>[metrics(k).won,record(k).proof.count]),
    [[53,143],[53,145]]);
  assert(compare('possibleStudy','quietStudy').differences.every(t=>t.review&&t.equal));
});

test('U672 all transformed changes belong to the exposed start and eight reach the diagnostic',()=>{
  const {compare,metrics,interaction}=study('U672d');
  assert.deepEqual(conditions.map(k=>metrics(k).won),[473,473,473,484,484]);
  assert.deepEqual([interaction('won'),interaction('finished')],[11,0]);
  const p=compare('regionPlan','possibleStudy');
  assert.deepEqual([p.gained,p.lost],[11,0]);
  const changes=p.differences.filter(t=>!t.equal);
  assert.deepEqual(changes.map(t=>t.code),Array(8).fill('SS09'));
  assert.deepEqual(changes.filter(t=>t.delta===2).map(t=>t.view),['transpose','clockwise','combined']);
  assert.deepEqual([metrics('possibleStudy').finished,metrics('possibleStudy').actions],[38,23108]);
});
