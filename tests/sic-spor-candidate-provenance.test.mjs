import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compileSporEditorialCatalogue, sporEditorialGuard } from '../scripts/build-sic-spor-editorial-catalogue.mjs';
import { matchesReviewedFacts } from '../scripts/sic-choice-rationale-review.mjs';

const directory = new URL('../docs/diagnostics/sic-choice-rationale-109/', import.meta.url);
const proofBytes = gunzipSync(readFileSync(new URL('spor-f-editorial-source-proof.json.gz', directory)));
const proof = JSON.parse(proofBytes);
const notes = JSON.parse(readFileSync(new URL('spor-f-qualification-review-notes.json', directory)));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

test('SPOR candidate documents cannot relabel the frozen F proof or reuse F notes as later judgments', async () => {
  const unusedSource = '/no-interpreter-needed-for-a-rejected-review';
  await assert.rejects(compileSporEditorialCatalogue(proofBytes, notes, unusedSource, { candidate: 'g' }), /cannot relabel/);
  await assert.rejects(compileSporEditorialCatalogue(proofBytes, notes, unusedSource, { candidate: '../f' }), /candidate name/);
  // This changed digest is deliberately artificial. It cannot become native
  // evidence; it only proves the candidate and source boundaries fail closed.
  const laterBytes = Buffer.from(JSON.stringify({ ...proof, sourceSha: '0'.repeat(40) }));
  const laterPacket = { ...notes, sourceSha: '0'.repeat(40), sourceProofSha256: digest(laterBytes) };
  await assert.rejects(compileSporEditorialCatalogue(laterBytes, laterPacket, unusedSource), /immutable source/);
  await assert.rejects(compileSporEditorialCatalogue(laterBytes, laterPacket, unusedSource, { candidate: 'g' }), /separate explicit native review notes/);
  await assert.rejects(compileSporEditorialCatalogue(laterBytes, { ...laterPacket, candidate: 'G', sourceProofSha256: '0'.repeat(64) }, unusedSource, { candidate: 'g' }));
});

test('SPOR continuation and localized comparison guards preserve their factual premises without coordinate whitelists', () => {
  const action = proof.examples.find(row => row.choice.criterion.startsWith('compartment.'));
  const facts = structuredClone(action.choice.facts);
  facts.outletContext = { observation: 'retained-earlier-explanation', outletEvidence: facts.outletRefs[1] };
  facts.localNeighbors = [{ ...facts.selected, filled: 2, contents: [[3, 2]] }];
  const guard = sporEditorialGuard(action.choice.criterion, facts);
  assert.equal(matchesReviewedFacts(facts, guard), true);
  assert.equal(matchesReviewedFacts({ ...facts, outletContext: undefined }, guard), false);
  assert.equal(matchesReviewedFacts({ ...facts, localNeighbors: [] }, guard), false);
  const changedMaterial = structuredClone(facts);
  changedMaterial.localNeighbors[0].filled = 0;
  changedMaterial.localNeighbors[0].contents = [];
  assert.equal(matchesReviewedFacts(changedMaterial, guard), false);
  const translated = structuredClone(facts);
  translated.localNeighbors[0].point = [500, 500];
  translated.localNeighbors[0].box = [499, 499, 503, 503];
  translated.outletContext.observation = 'another-valid-earlier-observation';
  assert.equal(matchesReviewedFacts(translated, guard), true);
});
