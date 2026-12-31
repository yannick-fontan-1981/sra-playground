import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

const sha='bc3221ce63109de7f20800b130b119334a75abd5';
const keys=['possibleStudy','groundOnly','geometryOnly','projectedRole','directRoleFrame'];
function loadStudy(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const compare=verifyComparison(x),metrics=k=>x.arms[k].metrics;
  assert.deepEqual([...new Set(Object.values(x.sources))],[sha]);
  assert(compare('projectedRole','directRoleFrame').differences.every(t=>t.equal&&t.review));
  return {x,compare,metrics};
}
test('U673 distinguishes substrate, reflected geometry and a later forecast on a public trajectory',()=>{
  const {x,compare,metrics}=loadStudy('U673b');
  assert.deepEqual(keys.map(k=>metrics(k).won),[54,55,54,55,55]);
  assert.deepEqual(['originalLinks','passiveRole','quietRole','untestedRole'].map(k=>metrics(k).won),
    [55,54,55,55]);
  assert.deepEqual([metrics('projectedRole').actions,metrics('projectedRole').finished],[2649,4]);
  const diff=compare('possibleStudy','projectedRole');
  assert.deepEqual(diff.differences.filter(t=>!t.equal).map(t=>[t.code,t.delta,t.first.at]),
    [['SS09',1,207]]);
  const record=k=>x.arms[k].records.find(t=>t.code==='SS09');
  const r=record('projectedRole');
  const entry=i=>x.observations[r.trace].find(t=>t.i===i),steps=x.sequences[r.hash];
  const {choices,selected,before,after}=entry(203).prior.casting;
  assert.deepEqual(choices.map(t=>[t.source,t.floor,t.excluded]),[[54,'gap',true],[225,'ground',false]]);
  assert.deepEqual([selected,choices[selected].via,choices[selected].radius],[1,234,9]);
  assert.deepEqual([before,after],[[[[225],[]]],[[[246],[173]]]]);
  const {prior,after:result}=entry(207);
  assert.deepEqual([x.sequences[record('possibleStudy').hash][206].action,prior.proposed.d,steps[206].action],[5,2,2]);
  assert.deepEqual([prior.sign.site,prior.sign.hue,prior.sign.before.matches],[256,1,false]);
  assert.deepEqual([result.receipt.sign.site,result.receipt.sign.status],[256,'corroborated']);
  assert.deepEqual([203,207,210,213].map(i=>entry(i).prior.recourse.length),[27,23,20,16]);
  assert.deepEqual(entry(213).prior.recourse.map(n=>n<0?6:n),steps.slice(212,228).map(s=>s.action));
  assert.deepEqual([steps[227].level,steps[228].level],[5,6]);
  assert(compare('projectedRole','quietRole').differences.every(t=>t.equal&&t.review));
  assert(compare('projectedRole','untestedRole').differences.every(t=>t.equal));
  assert(compare('groundOnly','projectedRole').differences.every(t=>t.equal));
});
