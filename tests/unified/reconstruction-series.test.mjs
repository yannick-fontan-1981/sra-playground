import assert from 'node:assert/strict';
import test from 'node:test';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

const source='80261f5b94036f780e646b653aac8d35e2515578';
const second='993d2474bbf4930791a09d8aa4a709f50bd3963f';
function study(tag,primary,direct){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const compare=verifyComparison(x);
  assert.equal(x.sources.frame,source);
  assert.equal(x.sources.induced,source);
  if(primary==='warranted')assert.equal(x.sources.warranted,second);
  assert.equal(x.sources[primary],x.sources[direct]);
  assert(compare(primary,direct).differences.every(t=>t.review&&t.equal));
  for(const v of x.details??[]){
    const steps=x.sequences[v.hash];
    const row=x.arms[primary].records.find(a=>a.code===v.code&&a.view===v.view);
    assert.equal(row.hash,v.hash);
    assert.equal(v.proof.hash,row.hash);
    for(const t of v.samples){
      assert.equal(t.prior.state,t.i===1?row.opening:steps[t.i-2].after);
      assert.equal(t.prior.proposed.d,steps[t.i-1].action);
      assert.equal(digest(t.prior),t.seal);
    }
  }
  return {x,a:x.arms,compare};
}

test('Reconstructing complementary capabilities reproduces the earlier method on eleven views of one source',()=>{
  const {x,a,compare}=study('U653c','induced','directInduced');
  assert.equal(a.induced.metrics.codes,1);
  assert.equal(a.induced.metrics.won,18);
  for(const key of ['induced','eager','source'])
    assert(compare('frame',key).differences.every(r=>r.equal));
  for(const key of ['noSource','noTeam','noJoint','proximity','admissible']){
    assert.equal(a[key].metrics.won,0);
    assert.equal(a[key].metrics.actions,22);
  }
  const r=a.induced.records[0],events=x.observations[r.trace];
  const p=events[0].prior.project.enlisted;
  assert.equal(p.projections,15);
  assert.equal(p.checks,99);
  assert.deepEqual(p.obligations.map(t=>t.target),[104,105,106,107,108]);
  assert.deepEqual(p.options,[[2],[1,3,4]]);
  assert.deepEqual(p.actors,[1,0]);
  const [first,second,third,link]=x.details[0].samples;
  assert.deepEqual([first,second,third,link].map(r=>r.i),[2,3,8,14]);
  assert.deepEqual([first,second,third].map(r=>r.result.left),[3,1,1]);
  assert.equal(link.result.revealed,1);
  assert.equal(x.observations[a.eager.records[0].trace][0].prior.project.enlisted.projections,213);
});

test('The successful reconstruction also removed an independent inquiry on other admissions',()=>{
  const b=study('U653b','induced','directInduced');
  const d=study('U653d','induced','directInduced');
  assert.deepEqual([b.a.induced.metrics.won,d.a.induced.metrics.won],[41,398]);
  assert.equal(b.compare('frame','induced').lost,1);
  const lost=d.compare('frame','induced').differences.filter(t=>t.delta<0);
  assert.equal(lost.filter(t=>t.code==='SS10').length,10);
  assert.equal(lost.filter(t=>t.code==='SS09').length,5);
  assert.equal(lost.length,15);
});

test('The independent information need and the physical possibility are checked separately',()=>{
  const {a,compare}=study('U654b','warranted','directWarranted');
  assert.equal(a.warranted.metrics.won,42);
  assert(compare('frame','warranted').differences.every(r=>r.equal));
  const d=compare('induced','warranted').differences.find(t=>t.code==='SS10');
  assert.equal(d.first.at,5);
  assert.equal(d.delta,1);
});

test('Opening every question does not substitute for its project relevance',()=>{
  const {x,a,compare}=study('U654c','warranted','directWarranted');
  assert.equal(x.details.length,44);
  assert.deepEqual(['frame','induced','freeNeed','defect','warranted'].map(k=>a[k].metrics.won),
    [126,110,120,120,126]);
  assert(compare('frame','warranted').differences.every(t=>t.equal));
  const bad=compare('frame','defect').differences.filter(t=>t.delta);
  assert.equal(bad.length,6);
  assert(bad.every(t=>t.code==='SS04'));
  const s=a.warranted.records.find(t=>t.code==='SS07'&&t.view==='native');
  const p=x.observations[s.trace][0].prior.project;
  assert.equal(p.support.shortage.required,3);
  assert.equal(p.support.shortage.available,2);
  assert.equal(p.enlisted.obligations.length,5);
});

test('Timing of the questions restores the transformed credits but changes one prefix extension',()=>{
  const {a,compare}=study('U654d','warranted','directWarranted');
  assert.equal(a.warranted.metrics.won,413);
  assert.equal(a.warranted.metrics.actions,19005);
  assert.equal(compare('induced','warranted').gained,15);
  assert.equal(compare('frame','warranted').lost,0);
  const changed=compare('frame','warranted').differences.filter(t=>!t.equal);
  assert.equal(changed.length,1);
  const [d]=changed;
  assert.deepEqual([d.code,d.view,d.first.at,d.steps,d.delta],['SS08','mirror',114,1,0]);
});
