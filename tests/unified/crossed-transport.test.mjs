import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {checkGroup,interaction} from '../../scripts/unified/crossed-transport.mjs';
const prefix='docs/unified/evidence/';
const plan=read(prefix+'U587a-protocol.json'),anchor=read(prefix+'U447z-verdict.json');
const control=read(prefix+'U587w-verdict.json');
const sample=()=>Object.values(plan.arms).map(v=>({...structuredClone(control),policy:'counted-factored'+v}));
test('A pure interaction, interference and additivity have distinct signs for the same outcome',()=>{
  const a=interaction([1,1,3,6]);assert.equal(a.interaction,3);
  assert.equal(a.transportGivenResumption,3);
  assert.equal(interaction([5,6,7,7]).interaction,-1);
  assert.equal(interaction([100,100,90,90]).interaction,0);
  assert.throws(()=>interaction([1,2,3]));
});
test('Unequal measures, missing replay references, changed sources and switched comparisons are refused',()=>{
  const fixtures=sample();
  const equal=checkGroup(fixtures,anchor,control.source);
  assert.equal(equal.effects.won.interaction,0);
  assert.equal(equal.effects.gestures.interaction,0);
  for(const breakPair of [t=>t.source='x',t=>t.examined--,t=>t.totals.won++,t=>t.families.actions--,
    t=>t.replay=[],t=>t.baseline.key='x',t=>t.code.literalMatches.push('!'),t=>t.qualification.against='x']){
    const changed=sample();
    breakPair(changed[2]);
    assert.throws(()=>checkGroup(changed,anchor,control.source));
  }
  assert.throws(()=>checkGroup(fixtures.reverse(),anchor,control.source));
});
