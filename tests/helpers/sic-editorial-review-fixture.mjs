/** Explicit synthetic editorial records for gate tests, never campaign reviews. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const digest = value => createHash('sha256').update(value).digest('hex');
/** Isolated display-gate test attestation. Never used by a real catalogue. */
export function syntheticTextAttestation(text, channel) {
  return { actionReview: { phrase: text }, editorialReview: {
    schema: 'sic.explanation-editorial-review.v1', channel, composedTextSha256: digest(text),
  } };
}
export function editorialFixture(root, variant) {
  const document = 'docs/diagnostics/sic-choice-rationale-109/synthetic-editorial-fixture.json';
  mkdirSync(join(root, 'docs/diagnostics/sic-choice-rationale-109'), { recursive: true });
  variant.clauseShapeSha256 ??= 'b'.repeat(64);
  const examples = ['reason', 'expectation', 'result'].map(channel => {
    const review = channel === 'reason' ? variant : channel === 'expectation' ? variant.expectedReview : variant.resultReview;
    const composedText = `Synthetic ${channel} sentence used only to test review binding.`;
    if (review) review.actionReview = { ...(review.actionReview ?? variant.actionReview), phrase: composedText,
      ...(channel === 'reason' ? { why: composedText } : {}) };
    return { id: channel, channel, ...(review?.actionReview ?? variant.actionReview),
      clauseShapeSha256: review?.clauseShapeSha256 ?? 'a'.repeat(64),
      legacyText: 'Synthetic legacy sentence.', composedText, composedTextSha256: digest(composedText),
      decisiveFacts: ['fixture.known'], evidence: ['fixture-observation-before-command'],
      grammaticalEnglish: true, understandableWithoutProofPanel: true, improvesExplanation: true,
      faithfulToDecision: true, verdict: 'approved', reviewNotes: 'Synthetic attestation for validation tests; no actual game is qualified.',
      questions: Object.fromEntries(['why', 'how', 'where', 'when'].map(name => [name,
        { applicable: true, answered: true, explanation: `Synthetic ${name} comparison for a gate test.` }])) };
  });
  const packet = { schema: 'sic.explanation-editorial-comparisons.v1', examples };
  const bytes = JSON.stringify(packet);
  writeFileSync(join(root, document), bytes);
  for (const channel of ['reason', 'expectation', 'result']) {
    const review = channel === 'reason' ? variant : channel === 'expectation' ? variant.expectedReview : variant.resultReview;
    if (review) review.editorialReview = { schema: 'sic.explanation-editorial-review.v1', reviewed: true,
      document, sha256: digest(bytes), exampleId: channel };
  }
  return packet;
}
