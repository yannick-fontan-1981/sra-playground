import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexAcquiredReturns, acquiredReturnFor } from '../scripts/sic-clarity-lot-5-returns.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-lot5-delayed-return.json', import.meta.url), 'utf8'));
const fact = fixture.row.acquiredState.trace[14].facts;
const find = index => acquiredReturnFor(index, 'CASC', 'sic_gated_cascade', fact.beforeRef, fact.afterRef);

test('CASC A2 facts published at A3 bind only to the original A2 before/after pair', () => {
  const index = new Map(); indexAcquiredReturns(index, fixture.row, fixture.locator);
  const retained = find(index); assert.ok(retained);
  assert.equal(retained.evidence.publishedAtAction, 3); assert.equal(retained.evidence.jsonPointer, '/acquiredState/trace/14/facts'); assert.deepEqual(retained.facts, fact);
  assert.equal(retained.evidence.sha256, fixture.locator.sha256);
  assert.equal(acquiredReturnFor(index, 'CASC', 'sic_gated_cascade', fact.afterRef, fact.afterRef), undefined);
  assert.equal(acquiredReturnFor(index, 'MOTO', 'sic_gated_cascade', fact.beforeRef, fact.afterRef), undefined);
  assert.equal(acquiredReturnFor(index, 'CASC', 'foreign-family', fact.beforeRef, fact.afterRef), undefined);
});

test('publication with a different return ref cannot certify the target action', () => {
  const row = structuredClone(fixture.row); row.acquiredState.trace[14].observation_ref = 'foreign';
  const index = new Map(); indexAcquiredReturns(index, row, fixture.locator); assert.equal(find(index), undefined);
});

test('conflicting retained facts fail closed while identical repeated snapshots preserve the first locator', () => {
  const index = new Map(); indexAcquiredReturns(index, fixture.row, fixture.locator);
  const repeated = structuredClone(fixture.row); repeated.sequence = 20;
  indexAcquiredReturns(index, repeated, { ...fixture.locator, offset: 900000 });
  assert.equal(find(index).evidence.publishedAtAction, 3);
  repeated.acquiredState.trace[14].facts.matched = !fact.matched;
  indexAcquiredReturns(index, repeated, fixture.locator); assert.equal(find(index), undefined);
});
