import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {indistinguishable} from '../../scripts/unified/scope-effects.mjs';
import {contrasts,interpretEffects,estimates} from '../../src/gsa/factors/scope-fields.mjs';
import {EffectMemory} from '../../src/gsa/factors/effect-memory.mjs';
import {fields} from '../../src/gsa/factors/encounters.mjs';

const prior={inside:Object.fromEntries(Object.keys(fields).map(k=>[k,{belief:.56}]))};
const item=(a,b)=>({site:a,local:b,context:0});
test('a disagreement between previously redundant predicates survives before observing any new effect',()=>{
  const past=[{...item(0,0),outcome:false},{...item(1,1),outcome:true}];
  assert.equal(contrasts(past,[]).length,1);
  assert.equal(contrasts(past,[item(0,1)]).length,2);
  assert.throws(()=>contrasts(past,[],80));
});
test('outcomes and channel tags on untried offers cannot change the prediction',()=>{
  const memory=new EffectMemory(prior);
  const offers=[item(1,0),item(0,1)];
  assert.equal(interpretEffects(memory,offers,'inside').reason,'cold');
  memory.observe({...item(0,0),observed:{inside:false}});
  memory.observe({...item(1,1),observed:{inside:true}});
  const altered=offers.map(t=>({...t,input:'address',real:true,observed:{inside:true},credit:true}));
  const a=interpretEffects(memory,offers,'inside'),b=interpretEffects(memory,altered,'inside');
  assert.deepEqual(a,b);assert.deepEqual(estimates(a),a.raw);
  a.study.witness(a.candidates[0].facts,true);
  assert.equal(estimates(a)[0],1);
  assert.equal(memory.records.size,2);
  assert.deepEqual(interpretEffects(memory,offers,'inside'),b);
});
test('a description shared by two actions with distinct measured consequences is counted once',()=>{
  const group=[item(3,1),item(3,1),item(3,2)];
  assert.deepEqual(indistinguishable(group,[true,false,true]),{twins:1,pairs:2,ambiguousPairs:1});
  assert.deepEqual(indistinguishable(group,[true,null,true]),{twins:0,pairs:0,ambiguousPairs:0});
});
test('the two earlier baselines are reproduced before comparing any new estimate',()=>{
  const a=read(evidence+'U406a-effects.json'),b=read(evidence+'U400c-revision.json');
  for(const [k,t]of Object.entries(a.by)){
    const r=b.totals[k].ranking;
    assert.equal(r.fixed.units,t.aggregate.prior.units);
    assert.equal(r.joint.units,t.aggregate.legacy.units);
    assert.equal(t.observable,r.fixed.total);
    assert.equal(t.tests.held<=t.checked,true);
    assert.equal(a.games.reduce((v,g)=>v+g.deltas[k][2],0),t.aggregate.local.units);
  }
});
