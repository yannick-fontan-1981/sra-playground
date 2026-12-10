import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexAcquiredReturns, acquiredReturnFor, resolveOwnReturn, ownReturnCoverage }
  from '../scripts/sic-clarity-lot-5-returns.mjs';
import { readFieldIsolationReturn } from '../src/sic/field-isolation-clarity.ts';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-lot5-delayed-return.json', import.meta.url), 'utf8'));
const fact = fixture.row.acquiredState.trace[14].facts;
const find = index => acquiredReturnFor(index, 'CASC', 'sic_gated_cascade', fact.beforeRef, fact.afterRef);
const { ownReturnRegistry } = JSON.parse(readFileSync(new URL(
  '../docs/diagnostics/sic-clarity-lot-5/common-integration-final.json', import.meta.url), 'utf8'));
const rule = code => ownReturnRegistry.find(item => item.game === code);
const request = { game: 'CASC', family: 'sic_gated_cascade', action: 2, beforeRef: fact.beforeRef, afterRef: fact.afterRef };
const indexed = (row = fixture.row) => {
  const index = new Map();
  indexAcquiredReturns(index, row, fixture.locator);
  return index;
};
// This stub isolates transport from the cascade reader. VALV below also checks a real branch reader.
const resolve = (index, fields = {}) => resolveOwnReturn(index, rule('CASC'), { ...request, ...fields }, facts => facts);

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
  assert.equal(resolve(index, { returned: fact }).status, 'conflicting');
});

test('T03: a retrospective result is invisible before its actual publication, including at the original action', () => {
  const index = indexed();
  assert.equal(resolve(index, { publishedThrough: 2 }).status, 'missing');
  assert.equal(acquiredReturnFor(index, request.game, request.family, fact.beforeRef, fact.afterRef, 2), undefined);
  const result = resolve(index, { publishedThrough: 3 });
  assert.equal(result.status, 'deferred');
  assert.equal(result.retained.evidence.publishedAtAction, 3);
  assert.equal(result.retained.evidence.offset, fixture.locator.offset);
  assert.equal(resolve(indexed({ ...fixture.row, sequence: 2 })).status, 'deferred');
  for (const sequence of [1, null, undefined, '3', 2.5]) {
    assert.equal(resolve(indexed({ ...fixture.row, sequence })).status, 'malformed');
  }
  const missingPhase = structuredClone(fixture.row);
  delete missingPhase.acquiredState.phase;
  assert.equal(resolve(indexed(missingPhase)).status, 'malformed');
});

test('T04: the archive cannot repair or override a conflicting immediate receipt', () => {
  const index = indexed();
  const reordered = Object.fromEntries(Object.entries(fact).reverse());
  assert.equal(resolve(index, { returned: reordered }).status, 'immediate');
  for (const returned of [{ ...fact, matched: !fact.matched }, { ...fact, schema: 'foreign' }, { projected: true }]) {
    const denied = resolve(index, { returned });
    assert.equal(denied.status, 'conflicting');
    assert.equal(denied.data, undefined);
  }
  const wrongRef = structuredClone(fixture.row);
  wrongRef.acquiredState.trace[14].observation_ref = 'foreign';
  assert.equal(resolve(indexed(wrongRef), { returned: fact }).status, 'malformed');
});

test('T04: reject foreign game, family, schema, swapped or equal refs and malformed branch facts', () => {
  for (const fields of [{ game: 'VALV' }, { family: 'sic_field_isolation' }, { returned: { ...fact, schema: rule('VALV').schema } },
    { beforeRef: fact.afterRef, afterRef: fact.beforeRef }, { afterRef: fact.beforeRef }, { returned: { ...fact, family: 'other' } }]) {
    const denied = resolve(new Map(), { returned: fact, ...fields });
    assert.ok(['foreign', 'malformed'].includes(denied.status));
    assert.equal(denied.data, undefined);
  }
  const valv = rule('VALV');
  const projected = { schema: valv.schema, beforeRef: fact.beforeRef, afterRef: fact.afterRef, projected: true };
  const checked = resolveOwnReturn(new Map(), valv, { ...request, game: 'VALV', family: valv.nativeFamilies[0],
    returned: projected }, readFieldIsolationReturn);
  assert.equal(checked.status, 'malformed');
  assert.equal(checked.data, undefined);
});

test('T03: simulated delayed transport retains each registered schema and native family independently', () => {
  for (const spec of ownReturnRegistry) for (const family of spec.nativeFamilies) {
    const simulated = { schema: spec.schema, beforeRef: 'before', afterRef: 'after' };
    const row = { code: spec.game, sequence: 3, acquiredState: { phase: 'sealed_prefix', trace: [
      { kind: 'sic_resolution_observation', family, observation_ref: 'after', facts: simulated },
    ] } };
    const index = indexed(row);
    const result = resolveOwnReturn(index, spec, { game: spec.game, family, action: 1,
      beforeRef: 'before', afterRef: 'after' }, value => value);
    assert.equal(result.status, 'deferred', family);
    assert.equal(result.retained.evidence.publishedAtAction, 3);
  }
});

test('T08: count only registered families, combine both VOIS families, reject partial, extra and duplicate coverage', () => {
  const runs = [{ code: 'VOIS' }, { code: 'REWI' }], spec = rule('VOIS');
  const make = (n, status = 'immediate') => ({ game: 'VOIS', family: spec.nativeFamilies[n === 1 ? 0 : 1],
    action: n, beforeRef: 'r' + n, afterRef: 'r' + (n + 1), status, publishedAtAction: n });
  const rows = Array.from({ length: spec.expectedOwnRecords }, (_, i) => make(i + 1, i < 66 ? 'immediate' : 'deferred'));
  const assess = items => ownReturnCoverage(runs, items, ownReturnRegistry);
  const complete = assess([...rows, { ...make(197), family: 'shared' }, { ...make(1), game: 'REWI' }]);
  assert.equal(complete.games.VOIS.verified, true);
  assert.equal(complete.games.VOIS.immediate, 66);
  assert.equal(complete.games.VOIS.deferred, 130);
  assert.equal(complete.games.VOIS.sameActionPublication, 130);
  assert.equal(complete.games.REWI, undefined);
  assert.equal(complete.families['VOIS:shared'].actions, 1);
  assert.equal(complete.families['VOIS:shared'].immediate, 0);
  for (const bad of [[], rows.slice(0, 1), rows.slice(1), [...rows, make(197)], [rows[0], ...rows.slice(0, -1)]])
    assert.equal(assess(bad).games.VOIS.verified, false);
  for (const status of ['missing', 'malformed', 'conflicting', 'foreign']) {
    const denied = assess([make(1, status), ...rows.slice(1)]);
    assert.equal(denied.games.VOIS.verified, false);
    assert.equal(denied.games.VOIS[status], 1);
    assert.equal(denied.rejected[0].action, 1);
  }
});

test('CASC A2 facts reach the reader for the first time at A3', () => {
  const index = indexed();
  let reads = 0;
  const at = publishedThrough => resolveOwnReturn(index, rule('CASC'), { ...request, publishedThrough }, raw => {
    reads++;
    return raw;
  });
  assert.equal(at(2).status, 'missing');
  assert.equal(reads, 0);
  assert.equal(at(3).status, 'deferred');
  assert.equal(reads, 1);
});

test('the same CASC A2 locator cannot certify a changed sentence, payload or digest', async () => {
  const { verifyArchivedPair } = await import('../scripts/sic-clarity-lot-5-archive-pair.mjs');
  const result = resolve(indexed()), { facts, factsSha256, evidence } = result.retained;
  const file = evidence.file.split('/').pop();
  const evidenceCopy = { ...evidence, file: 'lot5-artifacts/' + file };
  const pair = { ...request, evidence: { beforeRef: fact.beforeRef, afterRef: fact.afterRef },
    observationFacts: null, proposedObserved: null, proposedSchema: null,
    deferredObserved: { text: 'original', schema: fact.schema, facts, factsSha256, evidence: evidenceCopy } };
  const read = { ...result, retained: { ...result.retained, evidence: { ...evidence, file } } };
  verifyArchivedPair(pair, request, read, 'original');
  for (const updated of [{ text: 'altered' }, { factsSha256: 'altered' }, { schema: 'foreign' },
    { facts: { ...facts, matched: !facts.matched } }, { evidence: { ...evidenceCopy, publishedAtAction: 2 } }]) {
    const changed = { ...pair, deferredObserved: { ...pair.deferredObserved, ...updated } };
    assert.throws(() => verifyArchivedPair(changed, request, read, 'original'), assert.AssertionError);
  }
});
