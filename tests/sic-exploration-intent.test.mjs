import assert from 'node:assert/strict';
import test from 'node:test';
import { explorationIntent } from '../src/sic/intent-language.ts';
import { isReasoningClause, action, reference } from '../src/sic/reasoning-english.ts';
const trial=(n,m)=>({criterion:'input.fewer_returns',evidence:['known'],facts:{depth:0,comparison:{
  criterion:'fewer_returns',probe:'ACTION2',alternative:'ACTION1',otherInputs:1,
  witnessedReturns:n,alternativeReturns:m,nearestAlternatives:[{action:'ACTION1',returns:m}]}}});
test('a comparison uses the two actual counts and ranks only a strict difference',()=>{
  const t=trial(1,3), c={id:2};
  const text=explorationIntent(t,c,[]);
  assert.match(text.reason,/1 test of Down against 3 of Up/);
  assert.match(text.expectation,/after Down/);
  for (const bad of [trial(1,1),trial(4,1),trial(-1,0),{...t,evidence:[]}]) assert.equal(explorationIntent(bad,c,[]),undefined);
  assert.equal(explorationIntent(t,{id:1},[]),undefined);
  t.facts.comparison.nearestAlternatives[0].returns=4;
  assert.equal(explorationIntent(t,c,[]),undefined);
});
test('a preview needs a prior landing covering its own marker, not the current landing',()=>{
  const witness={command:'ACTION4',before:'f',after:'g',indicated:[4,8],arrivedBox:[1,3,3,5]};
  const preview={command:'ACTION4',from:[12,14],indicated:[18,20],basis:'observed_here',witness};
  const show=()=>explorationIntent({criterion:'prepared.recheck_witnessed_preview',facts:{preview},evidence:['f']},{id:4},[]);
  assert.match(show().reason,/row 5, column 3.*row 8, column 7 to row 11, column 10/);
  witness.arrivedBox=[4,4,5,5]; assert.equal(show(),undefined);
  witness.arrivedBox=[1,3,3,5];witness.command='ACTION3';assert.equal(show(),undefined);
});
test('layout is a numbered reference, arbitrary strings are not units',()=>{
  const clause=unit=>action('test',{object:reference(unit,3)});
  assert.ok(isReasoningClause(clause('layout')));
  assert.ok(!isReasoningClause(clause('arbitrary')));
});
