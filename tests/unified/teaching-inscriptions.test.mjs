import test from 'node:test';
import assert from 'node:assert/strict';
import {drawingEvidence} from '../../scripts/unified/success-inscriptions.mjs';
import {alternateFunding} from '../../scripts/unified/transfer-inscriptions.mjs';

test('measured effects follow complete drawings and resources are paid only on contact',()=>{
  const v=drawingEvidence();
  assert.deepEqual([v.drawings,v.full,v.missing],[18,216,60]);
  assert.equal(v.pairs.length,6);
  assert.equal(v.pairs.filter(t=>t[3]&&t[4]).length,3);
  assert.equal(v.pairs.filter(t=>!t[3]&&t[4]).length,3);
  for(const t of v.summaries){
    assert.equal(t.won,6);
    if(t.off||t.kind!=='U212n')continue;
    assert(t.forecasts>0&&t.generated>0);
    assert(t.gains.some(([n])=>n===0));
  }
});
test('independent exhaustive oracle on irregular synthetic acyclic resource networks',()=>{
  const t=alternateFunding();
  assert(t.noRoute>0&&t.conditional>0&&t.preparation>0&&t.cheaperFirst>0);
  assert(t.financed>t.geometric);
  assert.equal(t.trials,t.financed+t.noRoute);
  alternateFunding(240,81902);
});
