import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { verifyRecoverySourceProof, compileRecoveryEditorialCatalogue } from '../scripts/build-sic-recovery-editorial-catalogue.mjs';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { validateEditorialReview } from '../scripts/sic-explanation-editorial-review.mjs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = new URL('../docs/diagnostics/sic-choice-rationale-109/', import.meta.url);
const proof = JSON.parse(gunzipSync(readFileSync(new URL('recovery-f-editorial-source-proof.json.gz', directory))));
const notes = JSON.parse(readFileSync(new URL('recovery-f-editorial-judgments.json', directory)));

test('five native recovery returns retain their original initial-board captures and eleven independent admissions', () => {
  const { catalogue } = compileRecoveryEditorialCatalogue(proof, notes);
  assert.equal(proof.recoveries.length, 5); assert.deepEqual(catalogue.conflicts, []);
  const criteria = Object.fromEntries(catalogue.entries.map(entry => [entry.criterion, { variants: entry.variants.map(variant => ({
    ...variant, reasonReviewed: variant.reviewed,
    editorialReview: variant.reviewed ? validateEditorialReview(root, variant.editorialReview, 'reason',
      variant.actionReview, variant.clauseShapeSha256).attestation : undefined,
    channels: Object.fromEntries([['expectation', variant.expectedReview], ['result', variant.resultReview]]
      .filter(([, review]) => review.reviewed).map(([channel, review]) => [channel, { ...review,
        editorialReview: validateEditorialReview(root, review.editorialReview, channel,
          review.actionReview, review.clauseShapeSha256).attestation }])),
  })) }]));
  const counts = { composed_qualified: 0, prewritten: 0, absent: 0 };
  for (const { compact: row } of proof.recoveries) {
    const knownEvidence = new Set([...row.knownCitedEvidence, row.choice.capturedAt.observationRef]);
    for (const field of ['reason', 'expectation', 'result']) {
      const clause = field === 'reason' ? row.choice.clause : field === 'expectation' ? row.choice.expected : row.resultClause;
      const value = explanationPresentation({ field, clause, legacy: row.fields[field].legacy,
        choice: row.choice, knownEvidence, palette: row.palette, criteria });
      const note = notes.entries.find(note => note.game === row.game && note.sequence === row.sequence && note.channel === field);
      assert.equal(value.status, note.recommendedVerdict === 'accept' ? 'composed_qualified' : 'prewritten', note.id);
      counts[value.status]++;
    }
  }
  assert.deepEqual(counts, { composed_qualified: 11, prewritten: 4, absent: 0 });
  for (const entry of catalogue.entries) for (const variant of entry.variants)
    for (const [field, review] of [['reason', variant], ['expectation', variant.expectedReview], ['result', variant.resultReview]])
      if (review.reviewed) assert.deepEqual(validateEditorialReview(root, review.editorialReview, field,
        review.actionReview, review.clauseShapeSha256).reasons, [], review.editorialReview.exampleId);
});

test('a substituted initial board or changed immediate return cannot support the retained restoration proof', () => {
  const missing = structuredClone(proof); delete missing.recoveries[0].targetCapture;
  assert.throws(() => verifyRecoverySourceProof(missing), /first pre-command pixels/);
  const changedTarget = structuredClone(proof);
  changedTarget.recoveries[0].targetCapture.raw.before.frame[0][0] ^= 1;
  assert.throws(() => verifyRecoverySourceProof(changedTarget), /Initial target must match/);
  const changedReturn = structuredClone(proof);
  changedReturn.recoveries[0].raw.after.frame[0][0] ^= 1;
  assert.throws(() => verifyRecoverySourceProof(changedReturn), /Expected values to be strictly deep-equal/);
  const incomplete = structuredClone(notes); incomplete.entries.pop();
  assert.throws(() => compileRecoveryEditorialCatalogue(proof, incomplete), /Every recovery field requires/);
});
