import test from 'node:test';
import assert from 'node:assert/strict';
import {resources} from '../../scripts/unified/success-resources.mjs';
test('the same reservation function runs on all pre-identified consumers with identical paths and decisions',()=>{
  const {summary,uses}=resources();
  assert.deepEqual([summary.games,summary.runs,summary.identical,summary.levels,summary.steps],[7,14,14,88,1100]);
  assert.equal(new Set(uses.flatMap(t=>t.active)).size,6);
  assert(uses.every(t=>t.calls>0));
  assert(uses.some(t=>t.allocations>0)&&uses.some(t=>!t.allocations));
});

import {information} from '../../scripts/unified/success-information.mjs';
test('shared evaluation of observable partitions preserves every measured choice and physical trajectory',()=>{
  const {summary,uses}=information();
  assert.deepEqual([summary.games,summary.runs,summary.identical,summary.levels,summary.steps],[37,74,74,520,18024]);
  assert.equal(new Set(uses.flatMap(t=>t.active)).size,6);
  assert.equal(uses.filter(t=>t.partitions).length,36);
  assert.equal(uses.filter(t=>t.weighted).length,22);
  assert(uses.every(t=>t.partitions||t.weighted));
});
