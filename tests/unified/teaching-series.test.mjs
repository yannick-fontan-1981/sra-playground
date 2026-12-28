import test from 'node:test';
import assert from 'node:assert/strict';
import {siteSeries,equivalentRules} from '../../scripts/unified/transfer-series.mjs';
import {optionEvidence} from '../../scripts/unified/success-series.mjs';
test('a common continuation cannot choose the generating operation',()=>{
  const a=equivalentRules();assert.equal(a.pairs,40);assert.equal(a.split,a.checked);
  assert.equal(a.failures,0);
});
test('unseen ordered supports have equal-sized counterexamples',()=>{
  const a=siteSeries();
  assert.equal(a.cases,256);assert.equal(a.improved,a.cases);assert.equal(a.lost,0);
  assert.equal(a.ruled,a.cases);assert.equal(a.unclear,a.cases);
});
test('each eligible choice is actually tried at its prefix',()=>{
  const a=optionEvidence();
  assert.deepEqual([a.total,a.selected,a.extra,a.equal,a.observed],[112,24,0,37,24]);
  assert(a.views.every(t=>t.finished&&t.active===(t.count>0)));
});
