import test from 'node:test';
import assert from 'node:assert/strict';
import {layerEvidence} from '../../scripts/unified/success-layers.mjs';
import {layerTrials} from '../../scripts/unified/transfer-layers.mjs';
test('public marginal samples are announced before re-entry and survive view changes',()=>{
  const t=layerEvidence();
  assert(t.views.every(p=>p.finished&&p.active===!!p.anchors&&p.exact===p.margin+p.covered));
  assert.deepEqual(t.views.filter(p=>p.active).map(p=>[p.margin,p.covered,p.distinct]),Array(3).fill([4,12,1]));
  assert.equal(t.executions,196);assert.equal(t.survival,72);assert.equal(t.decisive,12);assert.equal(t.motion,5);
  assert.equal(t.open,124);
});
test('unequal body lengths, missing samples and a blocked reply remain distinct',()=>{
  const t=layerTrials();
  assert(t.exits&&t.occluded&&t.samples&&t.aliases&&t.independent&&t.blocked);
  assert.equal(t.samples+t.occluded,t.corrupt);assert.equal(t.missing,t.corrupt);
});
