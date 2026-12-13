import assert from 'node:assert/strict';
import test from 'node:test';
import {continuityReason, untriedInputReason} from '../src/sic/clarity-continuity.ts';
import {action, check, count, input, noun, pair, relate, renderSentence, sentences} from '../src/sic/reasoning-english.ts';

test('a witnessed key versus click tie preserves its explicit reason, never a mismatched site',()=>{
  for (const key of [1,5]) {
    const base = {
      schema:'sic.choice.v1' as const, criterion:'input.encounter_order.input_order',
      evidence:['frame'], capturedAt:{observationRef:'frame',level:1,sequence:2,stepIndex:0},
      facts:{depth:0,comparison:{probe:'ACTION'+key,alternative:'ACTION6:3,6',witnessedReturns:0,
        alternativeReturns:0,otherInputs:6,criterion:'encounter_order'}}
    };
    const make = (x:number,rank=key)=>({...base, clause:sentences(
      action('be',{subject:noun('effect',{of:input(key)}),state:'unknown'}),
      sentences(action('have',{subject:pair(input(key),input(6,[x,6])),object:noun('test',{article:'no',modifier:'recorded'})}),
        action('rank',{subject:noun('testOrder'),object:input(rank),state:'first'})))});
    assert.equal(continuityReason(make(3)),undefined);
    assert.ok(continuityReason(make(2)));
    assert.ok(continuityReason(make(3,7)));
  }
});

test('an animation probe retains its untested pair only for the exact native comparison',()=>{
  const key=input(5);
  const capturedAt={observationRef:'frame',level:1,sequence:2,stepIndex:0};
  const comparison={probe:'ACTION5',alternative:'ACTION6:3,6',witnessedReturns:0,
    alternativeReturns:0,otherInputs:6,criterion:'encounter_order'};
  const c={schema:'sic.choice.v1' as const,criterion:'input.encounter_order.input_order',
    evidence:['frame'],capturedAt,facts:{depth:0,previousChange:null,comparison},
    clause:sentences(check(relate('or',action('change',{subject:key,tense:'can',object:noun('board')}),
      action('produce',{object:noun('response',{article:'a',modifier:'visible'}),
        destination:{preposition:'during',term:noun('animation')}}))),
      sentences(action('have',{subject:pair(key,input(6,[3,6])),object:noun('test',{article:'no',modifier:'recorded'}),
        destination:{preposition:'in',term:noun('comparison',{article:'this'})}}),
      action('rank',{subject:noun('testOrder'),object:key,state:'first',purpose:action('resolve',{object:noun('tie')})})),
      action('have',{subject:noun('comparison',{article:'this'}),object:count('inputValue',6,undefined,'other'),purpose:action('test')}))};
  const why=continuityReason(c)!;
  assert.equal(renderSentence(untriedInputReason(c,why)!),
    'The effect of Space is unknown in this arrangement. Space and Click at pixel (4, 7) have no recorded test in this comparison. The test order ranks Space first. This comparison has 6 other inputs to test.');
  assert.equal(untriedInputReason(c,check(action('change',{subject:key}))),undefined);
  assert.equal(untriedInputReason({...c,evidence:[]},why),undefined);
  for (const change of [{alternative:'ACTION6:4,6'},{witnessedReturns:1},{otherInputs:7}]) {
    const altered={...c,facts:{...c.facts,comparison:{...comparison,...change}}};
    assert.equal(untriedInputReason(altered,continuityReason(altered)??why),undefined);
  }
});
