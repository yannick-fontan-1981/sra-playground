/** Validate the record of a human clarity comparison. This checks its binding,
 * not the truth of a reviewer's judgment; reviewers must read the actual text.
 * No sentence can acquire editorial approval from its AST or its source alone.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { createHash } from 'node:crypto';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const dimensions = ['why', 'how', 'where', 'when'];

export function validateEditorialReview(root, review, channel, actionReview, clauseShapeSha256, cache = new Map()) {
  const reasons = [];
  if (review?.reviewed !== true || review?.schema !== 'sic.explanation-editorial-review.v1')
    return { reasons: ['human_clarity_comparison_not_reviewed'] };
  const document = normalize(review.document ?? '').replaceAll('\\', '/');
  if (!document.startsWith('docs/') || document.split('/').includes('..') || !existsSync(join(root, document)))
    return { reasons: ['human_clarity_comparison_document_missing'] };
  if (!cache.has(document)) {
    const bytes = readFileSync(join(root, document));
    let packet = null; try { packet = JSON.parse(bytes); } catch { /* Invalid document remains pending. */ }
    cache.set(document, { sha256: digest(bytes), packet });
  }
  const retained = cache.get(document), packet = retained.packet;
  if (retained.sha256 !== review.sha256) return { reasons: ['human_clarity_comparison_document_changed'] };
  if (!packet) return { reasons: ['human_clarity_comparison_document_invalid'] };
  if (packet.schema !== 'sic.explanation-editorial-comparisons.v1' || !Array.isArray(packet.examples))
    return { reasons: ['human_clarity_comparison_document_invalid'] };
  const matches = packet.examples.filter(example => example.id === review.exampleId);
  if (matches.length !== 1) return { reasons: ['human_clarity_comparison_example_missing_or_ambiguous'] };
  const example = matches[0];
  if (!/^[0-9a-f]{64}$/.test(clauseShapeSha256 ?? '') || example.channel !== channel || example.sourceSha !== actionReview?.sourceSha
    || example.game !== actionReview?.game || example.level !== actionReview?.level
    || example.sequence !== actionReview?.sequence || example.clauseShapeSha256 !== clauseShapeSha256)
    reasons.push('human_clarity_comparison_not_bound_to_reviewed_action');
  if (!nonempty(example.composedText) || !(example.legacyText === null || nonempty(example.legacyText))
    || digest(example.composedText ?? '') !== example.composedTextSha256)
    reasons.push('human_clarity_comparison_text_missing_or_changed');
  const reviewedText = actionReview?.phrase ?? (channel === 'reason' ? actionReview?.why : undefined);
  if (!nonempty(reviewedText) || example.composedText !== reviewedText
    || channel === 'reason' && nonempty(actionReview?.why) && example.composedText !== actionReview.why)
    reasons.push('human_clarity_comparison_not_bound_to_native_phrase');
  if (example.verdict !== 'approved' || !nonempty(example.reviewNotes)
    || example.grammaticalEnglish !== true || example.understandableWithoutProofPanel !== true
    || example.improvesExplanation !== true || example.faithfulToDecision !== true)
    reasons.push('human_clarity_improvement_not_established');
  if (!Array.isArray(example.decisiveFacts) || !example.decisiveFacts.length
    || example.decisiveFacts.some(fact => !nonempty(fact))
    || !Array.isArray(example.evidence) || !example.evidence.length || example.evidence.some(ref => !nonempty(ref)))
    reasons.push('human_clarity_fact_and_evidence_links_missing');
  for (const dimension of dimensions) {
    const item = example.questions?.[dimension];
    // A dimension may be inapplicable, but that decision must be explicit and
    // explained. A nearby goal or another channel must be identified precisely.
    if (typeof item?.applicable !== 'boolean' || !nonempty(item.explanation)
      || item.applicable && item.answered !== true)
      reasons.push(`human_clarity_${dimension}_unresolved`);
  }
  return { reasons, ...(reasons.length ? {} : { attestation: { schema: review.schema,
    document, sha256: review.sha256, exampleId: review.exampleId, channel,
    composedTextSha256: example.composedTextSha256 } }) };
}
