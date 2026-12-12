import assert from 'node:assert/strict';
import test from 'node:test';
import {continuityReason} from '../src/sic/clarity-continuity.ts';
import {action, input, noun, pair, sentences} from '../src/sic/reasoning-english.ts';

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
