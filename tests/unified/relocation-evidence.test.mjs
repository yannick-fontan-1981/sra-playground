import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

const sha='2b671f5d09a368375c562d1f7647fe1f59903e60';
const keys=['projectedRole','handOnly','stageOnly','relocate','directRelocation','omitJoints','trySelection'];
function loadStudy(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const compare=verifyComparison(x),metrics=k=>x.arms[k].metrics;
  assert.deepEqual([...new Set(Object.values(x.sources))],[sha]);
  assert(compare('relocate','directRelocation').differences.every(t=>t.equal&&t.review));
  return {x,compare,metrics};
}

test('U674 observes the radius and subsequently the motion of the installed support',()=>{
  const {x,compare,metrics}=loadStudy('U674b');
  assert.deepEqual(keys.map(k=>metrics(k).won),[55,55,55,56,56,55,56]);
  const diff=compare('projectedRole','relocate');
  assert.deepEqual(diff.differences.filter(t=>!t.equal).map(t=>[t.code,t.delta,t.first.at]),
    [['SS09',1,229]]);
  assert.deepEqual(metrics('relocate').terms.filter(k=>!metrics('projectedRole').terms.includes(k)),
    ['world.shapes.joint']);
  const record=k=>x.arms[k].records.find(t=>t.code==='SS09');
  const event=(k,i)=>x.observations[record(k).trace].find(t=>t.i===i);
  const entry=event('relocate',229),move=event('relocate',230);
  const {question,demand}=entry.prior.project.phases.supply;
  assert.deepEqual([question.who.index,question.who.place,entry.prior.proposed],[1,302,{d:6,p:[9,48]}]);
  assert.deepEqual(demand.sites,[94,152]);
  const {radius,source,op,after}=question.witnesses[0];
  assert.deepEqual([radius,source,op,after],[2,264,1,244]);
  const ext=entry.after.receipt.extent;
  assert.deepEqual([ext.measured,ext.live,ext.status],[2,2,'aligned']);
  assert.deepEqual([move.after.receipt.prior,move.after.receipt.left,move.after.receipt.compatible],[6,1,[3]]);
  assert.deepEqual(move.prior.forecast.filter(t=>t.live&&t.positions.bridges.includes(244)).map(t=>t.law),[3]);
  assert.equal(event('dropReach',229).after.receipt.extent.status,'withheld');
  assert.equal(metrics('dropReach').won,55);
  const steps=x.sequences[record('relocate').hash];
  assert.equal(move.prior.delivery.length,84);
  assert.deepEqual(move.prior.delivery.map(q=>q.command),
    steps.slice(229,313).map(t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}})));
  assert.deepEqual([steps[312].level,steps[313].level],[6,7]);
  const trials=k=>record(k).projections.find(t=>t.at===230).trials.map(t=>t.expanded);
  assert.deepEqual(trials('relocate'),[769]);
  assert.deepEqual(trials('lateDelivery'),[12000,769]);
  for(const k of ['lateDelivery','trySelection','quietRelocation'])
    assert(compare('relocate',k).differences.every(t=>t.equal));
  assert.equal(metrics('immediateDelivery').actions-metrics('relocate').actions,8);
  assert.equal(metrics('unfilteredDelivery').won,54);
  assert.deepEqual(compare('projectedRole','unfilteredDelivery').differences
    .filter(t=>t.delta).map(t=>[t.code,t.delta]),[['SS06',-2],['SS09',1]]);
  assert.equal(Object.values(x.arms).reduce((n,a)=>n+a.metrics.actions,0),32305);
});

test('U674 repositions an installed support under six changed presentations of one opening',()=>{
  const {x,compare,metrics}=loadStudy('U674d');
  assert.deepEqual(keys.map(k=>metrics(k).won),[491,491,491,497,497,491,497]);
  assert.equal(keys.reduce((n,k)=>n+metrics(k).actions,0),165347);
  assert.deepEqual(keys.map(k=>metrics(k).finished),keys.map(()=>38));
  const diff=compare('projectedRole','relocate').differences.filter(t=>!t.equal);
  assert.deepEqual(diff.map(r=>[r.view,r.first.at]),[
    ['palette',229],['mirror',229],['transpose',220],['clockwise',220],['combined',220],['shift',229]
  ]);
  for(const [k,v]of [['handOnly',6],['omitJoints',6],['trySelection',0]])
    assert.equal((compare(k,'relocate')??compare('relocate',k)).differences.filter(t=>!t.equal).length,v);
  for(const row of diff){
    assert.deepEqual([row.code,row.delta],['SS09',1]);
    const r=x.arms.relocate.records.find(t=>t.code===row.code&&t.view===row.view);
    const step=x.observations[r.trace].find(t=>t.prior.delivery);
    assert.deepEqual([step.i,step.after.receipt.left],[row.first.at+1,1]);
    const steps=x.sequences[r.hash].slice(step.i-1,step.i-1+84);
    assert.deepEqual(step.prior.delivery.map(t=>t.command),steps.map(t=>
      ({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}})));
    assert.equal(steps.at(-1).level,6);
  }
});
