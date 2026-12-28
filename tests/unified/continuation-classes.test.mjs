import test from 'node:test';
import assert from 'node:assert/strict';
import {distinctions,distinction,contextsForContrast} from '../../src/gsa/factors/continuation-classes.mjs';
import {answers,contrastOf,contrastInquiry} from '../../src/gsa/factors/result-readings.mjs';
import {timeLaws} from '../../src/gsa/factors/mutable-conditions.mjs';
import {separateEffects} from '../../src/gsa/factors/separating-experiments.mjs';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {continuations} from '../../scripts/unified/widening-continuations.mjs';
import {verify,isolate} from '../../src/gsa/factors/inquiry-methods.mjs';

test('shortest distinguishing words agree with a separate exploration for every two-bit system',()=>{
  const states=[0,1,2,3],rules=timeLaws();
  let checked=0;
  for(const r of rules)for(const a of rules)for(const b of rules.slice(a.index)){
    const inputs=[a.index,b.index],read=s=>r.values[s];
    const step=(s,i)=>Math.floor(s/2)+(rules[i].values[s]?2:0);
    const proof=distinctions({states,inputs,step,read});
    assert.equal(proof.status,'stable');
    for(const i of states)for(const j of states.slice(i+1)){
      const d=distinction(proof,i,j);checked++;
      if(read(i)!==read(j)){assert.equal(d.depth,0);continue}
      const other=separateEffects({inputs,initial:[i,j],observe:read,transition:step});
      if(other.status==='exhausted'){assert.equal(d.status,'equivalent');continue}
      assert.equal(d.depth,other.word.length);assert.equal(d.inputs.length,d.depth);
      const response=start=>read(d.inputs.reduce(step,start));
      assert.notEqual(response(i),response(j));
    }
  }
  assert.equal(checked,13056);
});

test('unknown, exhausted and censored are different. Crossing an untyped boundary is an error',()=>{
  const p={states:[0,1],inputs:[1],step:s=>1-s,read:()=>true};
  assert.equal(distinction(distinctions(p),0,1).status,'equivalent');
  assert.equal(distinctions({...p,step:()=>undefined}).status,'unknown');
  assert.equal(distinction(distinctions({...p,limit:1}),0,1).status,'open');
  assert.equal(distinction(distinctions({...p,read:()=>null}),0,1).status,'open');
  assert.throws(()=>distinctions({...p,step:()=>2}));
  assert.throws(()=>distinction(distinctions(p),0,3));
});

test('minimal contextual changes include incomparable and negative interventions',()=>{
  const rows=Array.from({length:8},(_,i)=>[true,!(i&1)&&((i&6)!==6)]);
  assert.deepEqual(contextsForContrast(rows,0,3).minimal.map(t=>t.changed),[[0],[1,2]]);
  const flipped=rows.map((_,i)=>rows[i^7]);
  assert.deepEqual(contextsForContrast(flipped,7,3).minimal.map(t=>t.changed),[[0],[1,2]]);
  assert.equal(contextsForContrast(rows.with(1,null),0,3).status,'open');
  assert.equal(contextsForContrast(rows,0,3,{limit:4}).status,'budget');
  assert.throws(()=>contextsForContrast(rows.slice(1),0,3));
});

test('a loss of precision can change the conclusion of an inquiry without changing its evidence',()=>{
  const pairs={set:[[0,1],[0,2]],tuple:[[1,2],[2,1]],bag:[[0,0,1],[0,1,1]],
    quantity:[[1,2],[2,3]],partition:[[1,1,0],[1,0,0]]};
  for(const [form,rows] of Object.entries(pairs)){
    const frozen=structuredClone(rows),type='symbol/'+form;
    assert.equal(contrastOf(type,...rows).status,'candidate');
    assert.equal(contrastOf(type,null,rows[0]).status,'unknown');
    assert.deepEqual(contrastInquiry(type,([predicted,observed])=>verify({predicted,observed}),rows),
      {coarse:true,fine:false,distinguished:true});
    const controlled=contrastInquiry(type,v=>isolate({cases:v.map((t,i)=>({factors:[i],observed:[t]}))}),rows);
    assert(controlled.distinguished);
    assert.deepEqual(rows,frozen);
  }
  assert.equal(contrastOf('partition',[0,1,1],[1,0,0]).status,'equal');
  assert.equal(contrastOf('set',[1,0,0],[0,1]).status,'equal');
  assert.equal(contrastOf('set',[],[3]).status,'visible');
  assert.equal(answers('set',[null]),undefined);
});

test('every model and inquiry receives its readings. The formal inventory survives anonymous compilation',()=>{
  const {contracts,patterns}=prior();
  const {all,noGoal,changes,histories}=continuations(contracts,patterns);
  assert.equal(all.report.signatures,207);assert.equal(all.report.rules,28);
  assert.equal(noGoal.report.signatures,179);assert.equal(noGoal.report.rules,26);
  for(const {questions,rules} of [all,noGoal]){
    assert(questions.every(q=>q.readout&&q.sameOutput&&q.inquiry.fixed.every(k=>!q.inquiry.mutable.includes(k))));
    assert(rules.every(r=>r.variables.length));
    const role=questions.find(t=>t.code==='command/occupancy/reach/compose');
    assert(role.additional.some(([k,j])=>k==='pose/access/reach/regress'&&j==='blocked'));
    for(const id of ['C21','C28'])assert(rules.find(r=>r.pattern.schema===id).variables.some(v=>v.hidden&&v.different.length));
  }
  assert.deepEqual(changes.at(-1).minimum,[32768,28672,3584,256]);
  assert.deepEqual(histories.pairs,[2632,6528,3344,552]);
});
