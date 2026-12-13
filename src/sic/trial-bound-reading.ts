import { feedbackChoiceRationale, type FeedbackChoiceFacts } from './choice-feedback-trial-rationale.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { renderSentence, type Clause } from './reasoning-english.ts';

// Compress the two conditional clauses of a measured minimax choice. Keep the
// actual placement and ordered prefix in the grammar, including their sites.
// This reader has no access to the result of the action or to inherited text.
export function trialBoundReading(choice: CapturedChoiceRationale, clause: Clause, palette: readonly string[]) {
  if ((choice.criterion !== 'feedback.minimax_trial' && choice.criterion !== 'feedback.preserve_trial')
    || clause.kind !== 'sentences' || JSON.stringify(choice.clause) !== JSON.stringify(clause)) return;
  const facts = choice.facts as unknown as FeedbackChoiceFacts;
  const { candidates, worstResidual: worst, evaluatedTrials, prefix, trial, slots, value, feedbackRuleCount: rules } = facts;
  if (typeof candidates !== 'number' || !Number.isSafeInteger(candidates) || candidates < 2
    || worst === undefined || !Number.isSafeInteger(worst) || worst < 0 || worst > candidates
    || (evaluatedTrials !== undefined && (!Number.isSafeInteger(evaluatedTrials) || evaluatedTrials < 2))
    || !Array.isArray(prefix) || !Array.isArray(trial) || trial.length !== slots || prefix.length >= slots
    || trial[prefix.length] !== value || !prefix.every((ink, i) => ink === trial[i])
    || !Array.isArray(facts.feedbackRows) || !Array.isArray(facts.slotPoints) || facts.slotPoints.length !== slots
    || !Array.isArray(facts.palettePoint) || !choice.evidence.length) return;
  // Preserve all guards on the historical forecast, union and evidence links.
  // Unknown or incomplete clause shapes retain the ordinary grammar.
  const rebuilt = feedbackChoiceRationale(facts, choice.evidence);
  if (rebuilt?.criterion !== choice.criterion || JSON.stringify(rebuilt.clause) !== JSON.stringify(clause)) return;
  const parts = clause.clauses;
  const tail = parts.at(-1), condition = parts.at(-2);
  if (tail?.kind !== 'action' || tail.verb !== 'minimize'
    || !condition || !('relation' in condition) || condition.relation !== 'if') return;
  const placement = parts.filter(c => c.kind === 'action' && (c.verb === 'begin' || c.verb === 'fill'));
  if (placement.length !== (prefix.length ? 2 : 1)) return;
  const lines: string[] = [];
  const first = parts[0];
  if (first?.kind === 'action' && first.verb === 'predict' && facts.openingForecast) {
    lines.push('Under one rule, the model predicted at most ' + facts.openingForecast.bound + ' answers.');
  }
  if (parts.some(c => 'relation' in c && c.relation === 'so') && rules !== undefined && rules > 1) {
    lines.push(rules + ' rules fit the marks. Across them, ' + candidates + ' distinct answers remain.');
  } else if (parts.some(c => c.kind === 'action' && c.verb === 'use')) {
    lines.push('Using one rule for the marks, the model allows ' + candidates + ' answers.');
  } else {
    lines.push(candidates + ' answers fit the feedback so far.');
  }
  for (const part of placement) lines.push(renderSentence(part, palette));
  const compared = evaluatedTrials === undefined ? 'the trials compared' : 'the ' + evaluatedTrials + ' trials compared';
  lines.push('If the full trial is rejected, the model predicts at most ' + worst + (worst === 1 ? ' answer' : ' answers')
    + ' left, the lowest worst case among ' + compared + '.');
  return lines.join(' ');
}
