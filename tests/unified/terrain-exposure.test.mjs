import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';
import {verifyOpenings} from '../../scripts/unified/opening-coverage.mjs';

const revision='22922bc05951cc78990a05be8c835f415a42fd20';
const evidence=name=>read('docs/unified/evidence/'+name+'.json.gz');
function check(tag,treatment,direct,prior){
  const x=evidence(tag+'-projects');
  const compare=verifyComparison(x);
  assert.deepEqual([...new Set(Object.values(x.sources))],[revision]);
  assert(compare(treatment,direct).differences.every(t=>t.review&&t.equal));
  const diff=compare(prior,treatment);
  assert.equal(diff.gained,0);
  assert.equal(diff.lost,0);
  return {x,compare,diff};
}
test('U668 separates the new readings from an autonomous completion',()=>{
  const {x,compare,diff}=check('U668b','population','directPopulation','jointRanking');
  const changed=diff.differences.filter(t=>!t.equal);
  assert.equal(changed.length,1);
  assert.deepEqual(changed.map(d=>[d.code,d.first.at,d.first.old.action,d.first.issued.action]),
    [['SS06',144,3,2]]);
  const records=x.arms.population.records;
  assert.equal(x.arms.population.metrics.won,51);
  assert.equal(x.arms.population.metrics.actions,2482);
  for(const a of ['traceOnly','dryPopulation','dropComponent','dropShortage'])
    assert(compare('jointRanking',a).differences.every(t=>t.equal));
  assert.deepEqual(compare('population','quietPopulation').differences,[]);
  assert(compare('population','separateSites').differences.every(t=>t.equal));
  const prices=records.flatMap(t=>t.projections.filter(p=>p.population));
  assert.equal(prices.length,2);
  for(const p of prices){
    assert.equal(p.at,144);
    assert.deepEqual(p.population.readings.map(t=>t.shortage),[2,0]);
    assert.equal(p.population.selected,1);
  }
});
test('U668 fixed decisions count proposals, agreement and explained observations separately',()=>{
  const x=evidence('U668c-exposure');
  assert.equal(x.source,revision);
  const results=verifyOpenings(x);
  assert.deepEqual(x.results,results);
  for(const [i,a]of [x.traceOnly,x.population].entries()){
    const steps=a.flatMap(t=>t.steps);
    assert.equal(steps.length,4231);
    assert.equal(steps.filter(s=>s.prior.proposed).length,[1380,1387][i]);
    assert.equal(steps.filter(s=>s.prior.aligned).length,[1221,1228][i]);
    assert.equal(steps.filter(s=>s.result?.explained===true).length,[3804,3829][i]);
  }
  assert.deepEqual(results.filter(t=>t.plus||t.minus).map(t=>[t.code,t.plus,t.minus]),
    [['SS06',4,0],['SS07',15,0],['SS09',6,0]]);
});
test('U668 checks the direct implementation and all transformed scores pairwise',()=>{
  const {x,diff}=check('U668d','population','directPopulation','jointRanking');
  const m=x.arms.population.metrics;
  assert.deepEqual([m.attempts,m.finished,m.won,m.actions],[100,38,461,22076]);
  assert.equal(diff.differences.filter(t=>!t.equal).length,6);
});
