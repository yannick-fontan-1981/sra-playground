import test from 'node:test';
import assert from 'node:assert/strict';
import {supplies} from '../../scripts/unified/success-supplies.mjs';
import {exercise} from '../../scripts/unified/transfer-supplies.mjs';
import {unfold} from '../../scripts/unified/teaching-supplies.mjs';

test('bounded success does not mean termination or license an overlong suffix',()=>{
  const ref=reference=>({reference}),val=value=>({value});
  const check=(body,expected)=>unfold({groups:[{name:'x',body}],supply:[],expected},[],'x');
  assert.equal(check([ref('x'),val(1)],[1]).status,'sterile');
  assert.equal(check([val(1),ref('x')],[1,1,1]).status,'bounded');
  assert.equal(check([val(1),val(1),val(1)],[1,1]).status,'overlong');
  assert.equal(check([val(1),ref('x')],[1,1,2]).status,'mismatch');
  assert.equal(check([ref('u')],[1]).status,'undefined');
  assert(!check([val(1)],[1,1]).conforms);
});
test('a direct cut preserves neither origins nor compensation',()=>{
  const v=supplies();
  assert.deepEqual(v.removed,[5,6]);assert.deepEqual(v.stale,[7,9]);
  assert.deepEqual(v.recoveries,[[6,21,true],[7,23,true],[8,23,true]]);
  assert(v.omissions.length===4&&v.omissions.every(t=>!t[1]));
  assert(v.identicalUndo);
});
test('random layouts with overlap, cycles, arbitrary identities and repeated surface kinds',()=>{
  const t=exercise();
  assert.equal(t.correct,t.trials);
  assert.equal(t.rebuilt,t.trials);
  assert(t.wrongOrigin>0&&t.naive>0&&t.naive<t.rebuilt);
  assert(t.cycles>0&&t.cyclesRefused>0&&t.fungible>0&&t.alien>t.trials);
  assert.equal(t.unsafe,0);
});
