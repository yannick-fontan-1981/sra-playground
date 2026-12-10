/** A refused exact field must not become white through a different approved
 * variant. This helper only narrows admission. It cannot approve any wording. */
import assert from 'node:assert/strict';
import { matchesReviewedFacts } from './sic-choice-rationale-review.mjs';

const reviewOf = (variant, channel) => channel === 'reason' ? variant
  : variant[channel === 'expectation' ? 'expectedReview' : 'resultReview'];

export function findEditorialAdmissionConflicts({ game, entries, actions, judgments }) {
  assert.ok(typeof game === 'string' && game.length > 0);
  const choices = new Map(actions.map(action => [`${game}:${action.level}:${action.sequence}`, action.choice]));
  const byCriterion = new Map(entries.map(entry => [entry.criterion, entry]));
  const conflicts = [];
  for (const note of judgments) {
    if (note.recommendedVerdict !== 'hold' && note.verdict !== 'rejected') continue;
    assert.equal(note.game, game);
    assert.ok(['reason', 'expectation', 'result'].includes(note.channel));
    const choice = choices.get(`${game}:${note.level}:${note.sequence}`);
    assert.ok(choice, `Refused field is absent from its native proof: ${note.id}`);
    for (const variant of byCriterion.get(choice.criterion)?.variants ?? []) {
      const review = reviewOf(variant, note.channel);
      if (review?.reviewed === true && review.clauseShapeSha256 === note.clauseShapeSha256
        && matchesReviewedFacts(choice.facts, variant.match)) {
        conflicts.push({ criterion: choice.criterion, blockedVariant: variant.id, channel: note.channel,
          refusedField: note.id, approvedField: review.editorialReview?.exampleId ?? null });
      }
    }
  }
  return conflicts;
}

export function suspendConflictingEditorialAdmissions(input) {
  const conflicts = findEditorialAdmissionConflicts(input);
  const entries = structuredClone(input.entries);
  for (const conflict of conflicts) {
    const variant = entries.find(entry => entry.criterion === conflict.criterion).variants.find(variant => variant.id === conflict.blockedVariant);
    const review = reviewOf(variant, conflict.channel);
    review.reviewed = false;
    review.admissionHold = 'A refused native field also matches this factual guard and clause shape. A narrower context/evidence guard requires further review.';
  }
  return { entries, conflicts };
}
