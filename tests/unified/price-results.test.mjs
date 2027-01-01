import assert from 'node:assert/strict';
import test from 'node:test';
import {prefix} from '../../scripts/unified/price-results.mjs';
const sample=(entries,initial='sample')=>({initial,actions:entries.map(t=>t[0]).filter(Boolean),
  detail:entries.map(([d,choice])=>({d,hypothesis:choice&&{question:choice}}))});
test('a stopped trial and a continuation are not a changed decision',()=>{
  const full=sample([[1,1],[4,4],[2,1]]),short=sample([[1,1],[4,4],[]]);
  assert.deepEqual(prefix(full,short),{actions:2,compared:2,revised:0,changed:0,longer:1,shorter:0});
  assert.equal(prefix(short,full).shorter,1);
  assert.throws(()=>prefix(full,sample([],'other')));
});
test('a different retained explanation matters even if the command agrees',()=>{
  const a=sample([[1,1],[4,4],[2,1]]),b=sample([[1,4],[4,4],[3,1]]);
  assert.deepEqual(prefix(a,b),{actions:2,compared:3,revised:1,changed:1,longer:0,shorter:0});
});