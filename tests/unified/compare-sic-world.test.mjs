import test from 'node:test';
import assert from 'node:assert/strict';
import {prefixes} from '../../scripts/unified/compare-prefixes.mjs';
import {interventions} from '../../scripts/unified/contact-counterfactuals.mjs';
import {examine} from '../../scripts/unified/inspect-choice.mjs';
import {auditAdditions} from '../../scripts/unified/audit-additions.mjs';
import {series} from '../../scripts/unified/compare-verdicts.mjs';
import {evidence,read} from '../../scripts/unified/harness.mjs';

const first={action:6,point:{x:8,y:4}},second={action:6,point:{x:2,y:12}};
const travel={action:1},control={action:6,point:{x:14,y:5}};
test('assisted contrasts stop on either side of an intervention and never force an entire win',()=>{
  assert.deepEqual(prefixes([first,second,travel,travel,first,travel]),[0,1,2,4,5]);
  assert.deepEqual(prefixes([travel,travel,first]),[0,1,2]);
});
test('swap adjacent controls exactly once, replace all occurrences in a separate contrast',()=>{
  const seq=[travel,first,second,travel,first,travel],old=structuredClone(seq);
  const trials=interventions(seq,control);
  assert.deepEqual(seq,old);
  assert.equal(trials.filter(t=>t.kind==='substitute').length,3);
  assert.equal(trials.filter(t=>t.kind==='exchange').length,5);
  assert.deepEqual(trials.filter(t=>t.kind==='replaceControl').map(t=>t.orders.filter(x=>x===control).length),[2,1]);
  assert.equal(trials[0].orders,seq);
});
test('the audit distinguishes a proposal, its ordering and its execution',()=>{
  const p={rank:2,key:'b'},x={rank:1,key:'a'};
  const {controls}=examine({events:[{plans:[x,p],key:'a'},{plans:[x],key:'a'}]},['b','c']);
  assert.equal(controls[0].proposed,1);assert.equal(controls[0].chosen,0);
  assert.deepEqual(controls[0].ranks,[2,undefined]);assert.equal(controls[1].proposed,0);
});
test('opening a case leaves the native score intact and excludes it from transfer',()=>{
  const incumbent={key:'prior',additions:['A','B'],accepted:true,losses:0};
  const baseline={accepted:true,incumbent};
  const v=auditAdditions(baseline,['A']);
  assert.deepEqual(v.eligible,['B']);assert.deepEqual(v.diagnostic,['A']);assert.equal(v.retained,1);
  assert.deepEqual(incumbent.additions,['A','B']);
  incumbent.losses++;
  assert.equal(auditAdditions(baseline,['A']).retained,0);
});
test('the published cutoff is reproducible when a later comparison has an earlier label',()=>{
  const sample=read(evidence+'U421a-plateau.json');
  assert.deepEqual(JSON.parse(JSON.stringify(series(sample.reference,sample.first,sample.last))),sample);
});
test('the public audit and assisted trials have consistent budgets, starting images and costs',()=>{
  const sample=read(evidence+'U423d-comparison.json');
  const variants=read(evidence+'U423e-controls.json');
  assert.equal(sample.opening,variants.opening);
  assert.equal(sample.sic.actions,sample.sic.levels.reduce((s,t)=>s+t.actions,0));
  for(const f of ['U423h','U423i']){
    const study=read(evidence+f+'-prefixes.json');
    assert.equal(study.opening,sample.opening);assert.equal(study.teacher,sample.sic.hash);
    assert.equal(study.results[0].prefix,0);
    for(const a of study.results){
      assert(a.prefix>=a.overrides);assert.equal(a.remaining,a.choices.length);
      assert(a.remaining+a.prefix<=study.budget);
    }
  }
});
