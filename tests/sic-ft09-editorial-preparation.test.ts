import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { draftEditorialComparisons } from '../scripts/prepare-sic-ft09-editorial-review.mjs';

const prefix = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-clarity-e-prefix.json', import.meta.url), 'utf8'));
const returns = new Map<number, any>(JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ft09-public-returns.json.gz', import.meta.url))).toString()).examples
  .map((row: any) => [row.sequence, row]));
// This fixture exercises only the pending-reading formatter. It does not claim
// to be a new native replay: prepareFt09EditorialReview separately requires the
// source fingerprints, raw execution/acquisition journals and public returns.
const proof = { sourceSha: 'f'.repeat(40), sourceDirty: false, examples: prefix.examples.map((row: any) => ({
  ...row, receipt: returns.get(row.sequence).receipt,
  legacy: Object.fromEntries(['reason', 'expectation', 'result'].map(channel => [channel, row.legacy[channel] ?? null])),
})) };

test('reading preparation keeps 75 exact three-channel comparisons pending and binds each to its own words', () => {
  const { comparisons, index } = draftEditorialComparisons(proof);
  assert.equal(comparisons.examples.length, 225);
  assert.equal(index.operations, 75); assert.equal(index.pendingChannels, 225);
  const ids = new Set<string>();
  for (const example of comparisons.examples) {
    assert.equal(ids.has(example.id), false); ids.add(example.id);
    const source = proof.examples.find((row: any) => row.sequence === example.sequence);
    assert.equal(example.composedText, source.phrases[example.channel]);
    assert.equal(example.legacyText, source.legacy[example.channel]);
    assert.equal(example.actionReview.phrase, example.composedText);
    assert.equal(example.composedTextSha256, createHash('sha256').update(example.composedText).digest('hex'));
    assert.equal(example.verdict, 'pending');
    for (const judgment of ['grammaticalEnglish', 'understandableWithoutProofPanel', 'improvesExplanation', 'faithfulToDecision'])
      assert.equal(example[judgment], null);
    for (const question of Object.values(example.questions) as any[]) {
      assert.equal(question.applicable, null); assert.equal(question.answered, null); assert.equal(question.explanation, '');
    }
    if (example.channel === 'result') assert.ok(example.evidence.includes(source.receipt.nativeCheck.observationRef));
    assert.equal(example.companionExamples.length, 2);
  }
  assert.deepEqual(new Set(index.groups.flatMap((group: any) => group.examples)), ids);
  assert.equal(index.groups.every((group: any) => group.reviewStatus === 'pending'), true);
});

test('reading preparation refuses an unfinished source, a missing channel and duplicated public actions', () => {
  assert.throws(() => draftEditorialComparisons({ ...proof, sourceDirty: true }), /clean frozen native source/);
  assert.throws(() => draftEditorialComparisons({ ...proof, examples: [...proof.examples, proof.examples[0]] }), /One review operation/);
  const missing = structuredClone(proof); missing.examples[0].phrases.expectation = '';
  assert.throws(() => draftEditorialComparisons(missing), /retained expectation clause and phrase required/);
});
