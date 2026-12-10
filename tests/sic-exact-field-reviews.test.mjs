import test from 'node:test';
import assert from 'node:assert/strict';
import { action, noun, site, count } from '../src/sic/reasoning-english.ts';
import { choiceRationale, captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { exactFieldDigest, exactFieldPresentation, explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

function example(session='first-session') {
  const obs=n=>session+':epoch:2:revision:'+n+':frame:'+String(n).padStart(16,'0');
  const prior=obs(15), before=obs(16), returnedRef=obs(17);
  const clause=action('select',{object:noun('mark',{location:site(7,5,'pixel')})});
  const expected=action('become',{subject:noun('mark',{location:site(7,5,'pixel')}),state:'active'});
  const observed=action('stay',{subject:count('piece',3),manner:'in place',tense:'past'});
  const choice=captureChoiceRationale(choiceRationale('demo.selection',clause,
    {point:[6,4],previous:prior},[prior,before],{expected}),
    {observationRef:before,sequence:15,level:2,stepIndex:0});
  const shared={gameCode:'TEST',legacy:'The earlier sentence.',choice,
    knownEvidence:new Set([prior,before,returnedRef]),returnedRef};
  return {reason:{...shared,field:'reason',clause},expectation:{...shared,field:'expectation',clause:expected},
    result:{...shared,field:'result',clause:observed}};
}

for(const field of ['reason','expectation','result']) {
  test('exact '+field+' review survives only rebinding of the local session',()=>{
    const input=example()[field];
    const token=exactFieldDigest(input);
    assert.match(token,/^[0-9a-f]{64}$/);
    const registry={TEST:{[field]:Array.from({length:16},(_,i)=>i===15 ? token:null)}};
    const present=x=>exactFieldPresentation(x,registry);
    assert.equal(present(input).status,'composed_qualified');
    assert.equal(present(example('second-session')[field]).variant,'exact-'+token);
    assert.equal(present({...input,gameCode:'OTHG'}),undefined);
    assert.equal(present({...input,legacy:'A different prior comparison.'}),undefined);
    assert.equal(present({...input,knownEvidence:new Set()}),undefined);
    for(const other of Object.values(example()))if(other.field!==field)assert.equal(present(other),undefined);
    const tampered=structuredClone(input);
    tampered.choice.facts.point[0]++;
    assert.equal(present(tampered),undefined);
    const changed=structuredClone(input);
    changed.choice.capturedAt.sequence++;
    assert.equal(present(changed),undefined);
    assert.equal(explanationPresentation({...input,criteria:{}}).status,'prewritten');
  });
}

test('a later response cannot authorize an earlier finding or change the original choice',()=>{
  for(const input of Object.values(example())) {
    const later=input.returnedRef.replace('revision:17','revision:18');
    const other={...input,returnedRef:later,knownEvidence:new Set([...input.knownEvidence,later])};
    if(input.field==='result') {
      assert.equal(exactFieldDigest(other),undefined);
      assert.equal(exactFieldDigest({...input,returnedRef:undefined}),undefined);
      assert.notEqual(exactFieldDigest({...input,clause:example().reason.clause}),exactFieldDigest(input));
    } else assert.equal(exactFieldDigest(other),exactFieldDigest(input));
  }
});
