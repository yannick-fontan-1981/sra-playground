import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { validateEditorialReview } from '../scripts/sic-explanation-editorial-review.mjs';
import { editorialFixture } from './helpers/sic-editorial-review-fixture.mjs';

test('semantic approval cannot substitute for a bound clarity comparison of each channel', () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-editorial-'));
  try {
    const variant = { actionReview: { sourceSha: 'a'.repeat(40), game: 'FIXTURE', level: 2, sequence: 9 },
      clauseShapeSha256: 'b'.repeat(64), expectedReview: { clauseShapeSha256: 'c'.repeat(64) } };
    assert.deepEqual(validateEditorialReview(root, undefined, 'reason', variant.actionReview, variant.clauseShapeSha256).reasons,
      ['human_clarity_comparison_not_reviewed']);
    const packet = editorialFixture(root, variant);
    const inspect = (channel = 'reason', review = variant.editorialReview, action = variant.actionReview, shape = variant.clauseShapeSha256) =>
      validateEditorialReview(root, review, channel, action, shape);
    assert.deepEqual(inspect().reasons, []);
    assert.ok(inspect('expectation').reasons.includes('human_clarity_comparison_not_bound_to_reviewed_action'));
    assert.ok(inspect('reason', variant.editorialReview, { ...variant.actionReview, sequence: 10 }).reasons.length);
    const changeDocument = () => { const bytes = JSON.stringify(packet); writeFileSync(join(root, variant.editorialReview.document), bytes);
      return createHash('sha256').update(bytes).digest('hex'); };
    packet.examples[0].questions.when.answered = false;
    const changedHash = changeDocument();
    assert.ok(inspect().reasons.includes('human_clarity_comparison_document_changed'));
    variant.editorialReview.sha256 = changedHash;
    assert.ok(inspect().reasons.includes('human_clarity_when_unresolved'));
    packet.examples[0].questions.when.answered = true; packet.examples[0].improvesExplanation = false;
    variant.editorialReview.sha256 = changeDocument();
    assert.ok(inspect().reasons.includes('human_clarity_improvement_not_established'));
    packet.examples[0].improvesExplanation = true; packet.examples[0].composedText += ' Changed after the reading.';
    variant.editorialReview.sha256 = changeDocument();
    assert.ok(inspect().reasons.includes('human_clarity_comparison_text_missing_or_changed'));
    packet.examples[0].composedTextSha256 = createHash('sha256').update(packet.examples[0].composedText).digest('hex');
    variant.editorialReview.sha256 = changeDocument();
    assert.ok(inspect().reasons.includes('human_clarity_comparison_not_bound_to_native_phrase'),
      'A self-consistent packet cannot borrow the native receipt of a different sentence.');
  } finally { rmSync(root, { recursive: true, force: true }); }
});
