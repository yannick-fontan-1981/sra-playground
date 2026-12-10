import assert from 'node:assert/strict';

/** Compare the retained export with a fresh reading of the original bytes.
 * The evidence locator alone cannot certify the text at that locator. */
export function verifyArchivedPair(pair, request, result, rendered) {
  const delayed = result.status === 'deferred';
  assert.equal(result.status, pair.deferredObserved ? 'deferred' : 'immediate');
  assert.equal(pair.game, request.game);
  assert.equal(pair.family, request.family);
  assert.equal(pair.action, request.action);
  assert.equal(pair.evidence.beforeRef, request.beforeRef);
  assert.equal(pair.evidence.afterRef, request.afterRef);
  assert.deepEqual(pair.observationFacts, request.returned ?? null);
  if (delayed) {
    assert.equal(pair.proposedObserved, null);
    assert.equal(pair.proposedSchema, null);
    const archived = pair.deferredObserved;
    assert.equal(archived.schema, result.data.schema);
    assert.deepEqual(archived.facts, result.data);
    assert.equal(archived.factsSha256, result.retained.factsSha256);
    assert.equal(archived.text, rendered);
    const proof = result.retained.evidence;
    // The workflow used a path under its artifact directory. The ZIP has
    // the same source file at its root.
    assert.equal(archived.evidence.file, 'lot5-artifacts/' + proof.file);
    assert.deepEqual(archived.evidence, { ...proof, file: archived.evidence.file });
  } else {
    assert.equal(pair.proposedSchema, result.data.schema);
    assert.equal(pair.proposedObserved, rendered);
  }
}
