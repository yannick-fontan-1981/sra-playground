import test from 'node:test';
import assert from 'node:assert/strict';
import {subjects,patterns} from '../../scripts/unified/variation-book.mjs';
import {campaign,examine,pack,unpack} from '../../scripts/unified/variation-bindings.mjs';
import {enlarge,transportOutcome,bindRelation} from '../../src/gsa/factors/relation-transport.mjs';
import {distinguish,reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';
import {prepareIntervention,predictControls,proposeIntervention,measureIntervention} from '../../src/gsa/factors/variation-interventions.mjs';
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
const book=subjects(),ideas=patterns();
const choice=(id)=>ideas.find(t=>t.id===id);
for(const [formula,rows]of Map.groupBy(book,s=>s.contract.formula)){
  test('transport '+formula+' before evaluating the reference and its rival',()=>{
    for(const w of rows)for(const n of [1,2,3,5,8]){
      const previous=structuredClone(w.samples);
      const r=bindRelation(formula,w.samples,n);
      const confirmed=[0,1].map(i=>r.apply(i));
      assert.deepEqual(confirmed,w.expected.map(t=>transportOutcome(formula,t,n)));
      assert.notDeepEqual(...confirmed);
      assert.deepEqual(...r.controls.map(t=>t[r.constant]));
      assert.notDeepEqual(...r.controls.map(t=>t[r.variable]));
      assert.equal(r.apply(null),undefined);
      assert.deepEqual(w.samples,previous);
    }
  });
}
for(const k of Object.keys(methods)){
  test('choose with '+k+' before an independent intervention, a freeze, a missing response and an unrelated effect',()=>{
    const a={before:[1,3],after:[1,4]},b={before:[3],after:[3]},missing={before:[1],after:undefined};
    for(const offers of [[b,a],[a,b],[missing,b,a]]){
      const selected=distinguish(k,offers);
      assert.equal(selected,a);
      assert.equal(reconsider(selected,[1,3]),'stationary');
      assert.equal(reconsider(selected,[1,4]),'changed');
      assert.equal(reconsider(selected,[1,7]),'other');
      assert.equal(reconsider(selected,[null,4]),'unknown');
    }
    assert(!distinguish(k,[missing,b]));
    assert(!distinguish(k,[{...a,available:false},b]));
    assert(!distinguish(k,[a,b],{left:0}));
    assert(!distinguish(k,[{...a,cost:2,reserve:3},b],{left:4}));
  });
}
test('an earlier position is useful only with a restoration method and enough remaining steps',()=>{
  const change={before:[0],after:[1]};
  assert(!distinguish('restore',[change],{left:1}));
  assert(!distinguish('restore',[change],{left:2,undo:false,reset:false}));
  assert(!distinguish('restore',[{...change,visited:false}],{left:3}));
  assert(distinguish('restore',[change],{left:2,undo:false,reset:true}));
  assert(!distinguish('compose',[change],{left:1}));
  assert(!distinguish('robust',[{...change,views:[change,{before:[0],after:[0]}]}]));
});
test('a counter that responds to both commands does not distinguish the commands',()=>{
  const trial=examine(book[14],choice('Q11.021'),2);
  assert.deepEqual(trial.states,[[10,2],[10,2],[8,6],[8,6]]);
  assert.equal(trial.variable,'values');
  assert.equal(trial.choice.control,0);assert.equal(trial.choice.input,2);
  assert.equal(trial.measured.verdict,'changed');
  assert.equal(trial.fixed.verdict,'stationary');
  assert.equal(trial.back,0);
  assert.equal(trial.observation,undefined);
});
test('the three invariants deny a discriminating intervention until the assumption itself changes',()=>{
  for(const key of ['Q14.053','Q14.059','Q14.065']){
    const intact=examine(book[100],choice(key),5);
    assert.equal(intact.forward,0);
    const changed=examine(book[100],choice(key),5,{challenge:true});
    assert(changed.forward&&changed.back);
  }
});
test('the examiner never overrides the model with the proposed answer',()=>{
  const w=book[70],r=bindRelation(w.contract.formula,w.samples,3);
  const q=prepareIntervention('quantification',2,{size:3});
  const a=predictControls(r,q);
  const p=proposeIntervention(w.contract.method,a);
  assert(p);
  const v=measureIntervention(r,q,p);
  assert.equal(v.verdict,'changed');
  assert.equal(measureIntervention(r,q,p,{negative:true}).verdict,'stationary');
  assert.equal(measureIntervention(r,q,p,{available:false}).verdict,'unknown');
  const faulty={...r,apply:()=>[995]};
  assert.equal(measureIntervention(faulty,q,p).verdict,'other');
  assert.throws(()=>bindRelation('balance',[w.samples[0],w.samples[0]],2));
  assert.throws(()=>enlarge('unknown',{values:[3],law:{}},2));
  assert.throws(()=>enlarge('order',{values:[3],law:{}},0));
});
test('a separate receipt exists per subject, polarity, variation and scale',()=>{
  for(let forward=0;forward<5;forward++)for(let back=0;back<3;back++)
    assert.deepEqual(unpack(pack({forward,back})),{forward,back});
  const rows=[book[0],book[1],book[14],book[100],book.at(-1)];
  const cases=[choice('Q01.001'),choice('Q03.002'),choice('Q11.021'),choice('Q14.065')];
  const r=campaign(rows,cases);
  assert.equal(r.all.pairs,20);
  assert.equal(r.all.changed,15);
  assert.equal(r.challenges.changed,5);
  for(const w of rows)for(const {n,on,off} of r.rows[w.id].evidence){
    for(const [i,p] of cases.entries())for(const negative of [false,true]){
      const {forward,back}=examine(w,p,n,{negative});
      assert.deepEqual(unpack((negative?off:on)[i]),{forward,back});
    }
  }
  assert.equal(new Set(rows.map(w=>r.rows[w.id].run)).size,rows.length);
});
