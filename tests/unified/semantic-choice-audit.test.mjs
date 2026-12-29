import test from 'node:test';
import assert from 'node:assert/strict';
import {compare,measures} from '../../scripts/unified/semantic-choice-audit.mjs';

test('equal outcomes give no preference and tied scores split one decision',()=>{
  const m=measures();
  compare(m,[0,1],[1,1]);
  assert.equal(m.comparisons,0);
  compare(m,[2,2,0],[0,2,1]);
  assert.equal(m.top,.5);
  assert.equal(m.loss,1);
  assert.equal(m.exact,0);
  assert.equal(m.offeredTerminal,1);
  assert.equal(m.bestTerminal,.5);
  compare(m,[1,0,1],[1,-1,1]);
  assert.equal(m.top,1.5);
  assert.equal(m.loss,1);
  assert.equal(m.exact,1);
  assert.equal(m.source,1);
});
