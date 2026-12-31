import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

function study(label){
  const x=read('docs/unified/evidence/U651'+label+'-projects.json.gz');
  const compare=verifyComparison(x);
  const {arms:a}=x;
  assert.equal(new Set(Object.values(x.sources)).size,1);
  assert.equal(x.sources.T4,'e28728e20160261ce0764b4d0fb0d2dbaa18ed7b');
  assert(compare('joint','directJoint').differences.every(t=>t.equal&&t.review));
  const prior=read('docs/unified/evidence/U650'+label+'-projects.json.gz').arms.T4.records;
  assert.deepEqual(a.T4.records.map(r=>r.hash),prior.map(r=>r.hash));
  return {x,a,compare,changed:compare('T4','joint').differences.filter(t=>!t.equal)};
}

test('A shared supply inference changes work on a physical case without changing its path',()=>{
  const {a,compare,changed}=study('b');
  assert.deepEqual(changed,[]);
  assert.equal(a.joint.metrics.won,42);
  for(const k of ['noProvision','noOperation']){
    const [d]=compare('joint',k).differences;
    assert.equal(d.code,'DIM6');
    assert(d.equal&&!d.log);
    assert.equal(a[k].metrics.expanded-a.joint.metrics.expanded,125);
  }
});

test('Neither the position nor the displaced public traces suffice for the recovered first choice',()=>{
  const {a,x,compare,changed}=study('c');
  assert.equal(a.joint.metrics.won,46);
  assert.equal(changed.length,5);
  for(const d of changed){
    assert.equal(d.code,'SS10');
    assert.equal(d.first.at,1);
    assert.equal(d.delta,0);
    assert.equal(d.steps,-1);
  }
  for(const k of ['alone','noPosition','noTrace','noProvision','noOperation']){
    assert(compare('T4',k).differences.every(t=>t.equal));
    assert.equal(compare('joint',k).differences.filter(t=>!t.equal).length,5);
  }
  const p=a.joint.records.find(t=>t.code==='SS10'&&t.view==='vertical');
  const u=x.observations[p.trace][0];
  const {fields,cover}=u.prior.response.choice.offers[0].reconstruction;
  assert.deepEqual(fields.map(t=>t.kind),['position','trace','trace']);
  assert.deepEqual(cover.requirements,[[0],[1],[2]]);
  assert.deepEqual([cover.comparisons,cover.missing],[100,60]);
  assert.deepEqual(cover.chosen,[0,1,2]);
  assert.equal(u.after.action.action,2);
  const {observation,newLinks}=u.after.receipt;
  assert.equal(observation.position,'[183,false,false]');
  assert.deepEqual(observation.options,[0,2]);
  assert.deepEqual(newLinks,[{condition:0,receiver:266,reversed:true}]);
  assert.equal(u.after.receipt.explained,false);
  assert.equal(x.sequences[p.hash].filter(t=>t.level===1).length,64);
});

test('Joint readings preserve all native replay credits on the full development transformation set',()=>{
  const {a,changed,compare}=study('d');
  assert.deepEqual([a.joint.metrics.attempts,a.joint.metrics.codes,a.joint.metrics.won],[100,10,362]);
  assert.equal(compare('T4','joint').lost,0);
  assert.equal(changed.length,5);
  assert.equal(changed.reduce((s,v)=>s+v.steps,0),-5);
});
