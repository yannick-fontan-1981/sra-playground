import assert from 'node:assert/strict';
import test from 'node:test';
import {contrasts} from '../../scripts/unified/transfer-recall.mjs';
import {memoryEvidence,recallPairs} from '../../scripts/unified/success-recall.mjs';

test('selected and unselected examples predict opposite actions after the same metamorphosis',()=>{
  const t=contrasts();
  assert.equal(t.agreed,t.trials);assert.equal(t.wrong,0);assert.equal(t.without,0);
  assert.equal(t.ambiguous,t.trials);assert.equal(t.contradictory,t.trials);
});
test('a restored stage and an unchanged question can precede a new population',()=>{
  const t=memoryEvidence();
  assert.equal(t.turns.length,18);
  assert.equal(t.turns.filter(v=>v.measured).length,12);
  assert.equal(t.turns.filter(v=>v.delta===1).length,1);
  assert.equal(t.turns.filter(v=>v.delta<0).length,4);
  assert(t.turns.every(v=>v.newDelta===1));
  const p=recallPairs();
  assert(p.every(t=>!t.contrasts&&t.won===6));
  assert.equal(p.filter(t=>t.matched>0).length,3);
});
