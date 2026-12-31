import assert from 'node:assert/strict';
import test from 'node:test';
import {render,aggregate,insert,contactUse,contactEvidence,surfaceEvidence,surfaceUse} from '../../scripts/unified/archetype-progress.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {review} from '../../scripts/unified/admission-comparison.mjs';

const get=s=>read('docs/unified/evidence/'+s);
test('The overview consumes authenticated aggregate counts without a failure list',()=>{
  const v=get('U587z-verdict.json'),anchor=get('U447z-verdict.json');
  const t=aggregate(v,anchor);
  assert.equal(t.eligible,0);
  assert.deepEqual(t.levels,[0,0]);
  assert.throws(()=>aggregate({...v,replay:[]},anchor));
  assert.throws(()=>aggregate({...v,baseline:{...v.baseline,gains:1}},anchor));
  assert.throws(()=>aggregate({...v,examined:137},anchor));
  assert.throws(()=>aggregate({...v,code:{...v.code,literalMatches:['leak']}},anchor));
  assert.throws(()=>aggregate(v,{...anchor,trajectory:'substitute'}));
});
test('Progress can be regenerated without overwriting history or duplicating a cohort',()=>{
  const tags=['U587w','U587x','U587y','U587z'];
  const summary=render(tags);
  assert.match(summary,/62\/138/);
  assert.match(summary,/455\/931/);
  assert.match(summary,/0\/10/);
  assert.throws(()=>render([...tags,tags[0]]));
  assert.throws(()=>render(['../input']));
  const historical='[Priorité U427 · Enrichir]\nConserver cet historique.';
  const doc=insert('A\n'+historical,summary);
  assert(doc.endsWith(historical));
  assert.equal(insert(doc,summary),doc);
  assert.throws(()=>insert(doc+summary,summary));
});
test('Different admissions and unverified counts are refused',()=>{
  const a=get('U592t-admitted.json.gz');
  review(a);
  a.trials.at(-1).counts.meaningAssignment.active++;
  assert.throws(()=>review(a));
  const b=get('U592t-admitted.json.gz');
  b.trials[0].results.pop();
  assert.throws(()=>review(b));
});

test('Demand, use and changed decisions only follow a checked, paired experiment',async()=>{
  const {mobilization}=await import('../../scripts/unified/archetype-progress.mjs');
  const v=get('U596z-verdict.json');
  const x=mobilization(v);
  assert(x.asked<x.trials&&x.models<x.asked&&x.changed<x.models);
  assert.equal(x.divergent,10);assert.equal(x.gained,0);assert.equal(x.lost,0);
  for(const bad of [t=>t.questionControl.replay=[],t=>t.questionControl.source='stale',
    t=>t.acquisition.status.changed++,t=>t.acquisition.paired.paired--,
    t=>t.acquisition.qualities.truePositive++,t=>t.acquisition.responses.veto++]){
    const z=structuredClone(v);bad(z);assert.throws(()=>mobilization(z));
  }
});

test('A local deferral is charged to a same-source replay and cannot manufacture a level gain',async()=>{
  const {denialGain}=await import('../../scripts/unified/archetype-progress.mjs');
  const v=get('U599z-verdict.json');
  const x=denialGain(v);
  assert.equal(x.saved,17);
  assert.equal(x.gains,0);
  assert.equal(x.diverged,x.immediate);
  assert.throws(()=>denialGain({...v,denialControl:{...v.denialControl,source:'other'}}));
  assert.throws(()=>denialGain({...v,denialPair:{...v.denialPair,saved:x.saved+1}}));
  assert.throws(()=>denialGain({...v,denialPair:{...v.denialPair,gains:1}}));
  assert.throws(()=>denialGain({...v,denialControl:{...v.denialControl,replay:[]}}));
});

test('The progress report separates active transfer, same-source savings and development learning',async()=>{
  const {localAcquisition,denialGain}=await import('../../scripts/unified/archetype-progress.mjs');
  const d=localAcquisition();
  assert.equal(d.total,40);
  assert.equal(d.finished,6);
  assert.equal(d.possible,80);
  assert.deepEqual(d.scores,[1,1,13,11]);
  assert.equal(d.interaction,-2);
  const a=get('U607z-verdict.json'),b=denialGain(a);
  assert.equal(a.source,'92517798b79575d7176478b32084ba5ef5a89f35');
  assert.equal(a.denialControl.trajectory,get('U594z-verdict.json').trajectory);
  assert.deepEqual([b.paired,b.diverged,b.saved,b.gains,b.losses],[138,5,17,0,0]);
  assert.equal(a.baseline.key,'U447z');
  assert.equal(a.baseline.unchanged,138);
});

test('A recovered development level and a passive forecast have separate evidence',async()=>{
  const {conditionEvidence}=await import('../../scripts/unified/archetype-progress.mjs');
  const t=conditionEvidence();
  assert.deepEqual([t.predicted,t.missing,t.alternatives,t.skipped],[7,12,67,1981]);
  assert.deepEqual([t.baseline,t.change,t.renew,t.early,t.recovered,t.completed],[23,24,25,16,29,2]);
  assert.deepEqual([t.without,t.with,t.same,t.unchanged,t.learned,t.used],[1,23,270,7144,46,0]);
});

test('A public proposal is different from a missing model, a refusal and a matched return',async()=>{
  const {roleEngagement}=await import('../../scripts/unified/archetype-progress.mjs');
  const r=get('U612z-verdict.json');
  assert.deepEqual(roleEngagement(r),{covered:9562,asked:6890,absent:6109,silent:774,
    declined:0,used:7,confirmed:6,taught:111,ended:0});
  assert.equal(r.baseline.unchanged,138);
  assert.equal(r.footprint,get('U610z-verdict.json').footprint);
  assert.notEqual(r.trajectory,get('U610z-verdict.json').trajectory);
  assert.equal(r.source,'685ec2d1f32ea725c48c67af6a888b33f7982d02');
  assert.throws(()=>roleEngagement({coupled:{...r.coupled,unavailable:6890}}));
  assert.throws(()=>roleEngagement({coupled:{...r.coupled,approved:8}}));
  assert.equal(roleEngagement({}),undefined);
});

test('Equal gesture and level totals can still hide a change of trajectory and additional selected actions',async()=>{
  const {roleEngagement}=await import('../../scripts/unified/archetype-progress.mjs');
  const a=get('U612z-verdict.json'),b=get('U614z-verdict.json');
  assert.equal(a.source,b.source);
  assert.equal(a.footprint,b.footprint);
  assert.notEqual(a.trajectory,b.trajectory);
  assert.equal(b.baseline.unchanged,138);
  assert.equal(a.totals.gestures+b.totals.gestures,32952);
  assert.deepEqual(roleEngagement(b),{covered:9562,asked:6890,absent:6109,silent:754,
    declined:0,used:27,confirmed:26,taught:110,ended:0});
  assert.deepEqual([b.coupled.seeking,b.coupled.approachedCondition,b.coupled.approached,
    b.coupled.relaunched,b.coupled.openedGoal],[23,5,15,0,0]);
});

test('Separate pre-credit hypotheses, interventions and controlled repeat wins',()=>{
  const c=contactEvidence();
  assert.equal(c.views,10);
  assert.equal(c.remaining,170);
  assert.deepEqual(c.transfer.map(t=>t.gestures),[120,115,113,113]);
  assert.deepEqual(c.repeated.map(t=>t.won),[0,4,3,3]);
  assert.equal(c.adapted.won,10);
  assert.equal(c.prior.won,8);
  assert.equal(c.loss,3);
  assert.equal(c.changed,23);
  assert.equal(contactUse(),undefined);
  assert.match(contactUse(c.publicCount),/588 écartées/);
  assert.throws(()=>contactUse({...c.publicCount,proposed:0}));
});

test('An intact trajectory and a recovery on a disclosed withdrawal are separate',()=>{
  const c=contactEvidence();
  assert.deepEqual(c.goals.map(t=>[t.won,t.gestures]),[[3,146],[4,260],[6,124],[6,118]]);
  assert.deepEqual(c.intact,{games:40,steps:7144});
  assert.equal(c.comparison.certified.conflicts,12);
  assert.equal(c.comparison.certified.won,c.comparison.declared.won);
  assert.match(contactUse(get('U624z-verdict.json').contactAdvice),/26 effets prévus et constatés et 7 prévisions démenties/);
});

test('A prediction transferred to a new episode can duplicate a decision already made',()=>{
  const withMemory=get('U626z-verdict.json'),prior=get('U624z-verdict.json');
  const r=withMemory.contactInheritance;
  assert.equal(withMemory.trajectory,prior.trajectory);
  assert.deepEqual([r.stored,r.requested,r.recognized,r.changedScale,r.effective,r.selected,r.forecastCredit],
    [9,8,5,3,5,0,5]);
  assert.match(contactUse(withMemory.contactAdvice,r),/5 correspondances/);
  assert.throws(()=>contactUse(withMemory.contactAdvice,{...r,selected:3}));
});

test('The disclosed movement controls can change without a new native outcome',()=>{
  const a=get('U626z-verdict.json'),b=get('U630z-verdict.json');
  assert.equal(a.trajectory,b.trajectory);
  assert.deepEqual(a.contactAdvice,b.contactAdvice);
  assert.equal(b.baseline.unchanged,138);
  assert.equal(b.qualification.retained,0);
  assert.match(surfaceEvidence(),/14 niveaux sur 270/);
  assert.match(surfaceEvidence(),/10 transformations sur 10 contre 7/);
});

test('Surface votes keep observed credits separate from commands and from attributed gains',()=>{
  const v=get('U638z-verdict.json');
  const output=surfaceUse(v.surfaceAdvice);
  assert.match(output,/8 gestes exécutés/);
  assert.match(output,/16 constatées dont 0/);
  assert.match(render(['U638z']),/Édition écartée/);
  assert.equal(surfaceUse(),undefined);
  assert.throws(()=>surfaceUse({...v.surfaceAdvice,own:17}));
  assert.throws(()=>surfaceUse({...v.surfaceAdvice,protected:0}));
});
