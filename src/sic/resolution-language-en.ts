import { trialBoundReading } from './trial-bound-reading.ts';
import { untriedInputReason } from './clarity-continuity.ts';
import { relayCarryReading } from './relay-carry-reading.ts';
import { channelPigmentName } from './channel-pigment-name.ts';
import { outlineResultText } from './outline-reading.ts';
import { routeResultText } from './object-route-reading.ts';
import { transferResultText } from './transfer-probe-reading.ts';
import { pairResultText } from './gravity-pair-reading.ts';
import { passageResultText } from './passage-count-reading.ts';
import { squareResultText } from './repeated-square-reading.ts';
import { supportResultText } from './support-transfer-reading.ts';
import { isolatedResultText } from './isolated-readings.ts';
import { previewResultText } from './witness-preview-reading.ts';
import { captureChoiceRationale, choiceReasonClause, type CapturedChoiceRationale } from './choice-rationale.ts';
import { action, count, hasBoundWording, input, noun, reference, relate, renderSentence, such, type Clause } from './reasoning-english.ts';
import type { ResolutionLevel, ResolutionStep } from './resolution-summary.ts';

/** Legacy clauses need a visible binding. A captured source choice is bound by
 * its decision facts and chronological evidence instead: adding a coordinate
 * merely to pass a wording heuristic would not explain the decision. */
export function resolutionSentence(clause: Clause | undefined, palette: readonly string[] = [],
  choice?: CapturedChoiceRationale): string | undefined {
  if (!clause) return;
  if (choice) {
    const bound = trialBoundReading(choice, clause, palette);
    if (bound) return bound;
    const tie = untriedInputReason(choice, clause);
    if (tie) return renderSentence(tie, palette);
    const reading = relayCarryReading(choice, clause, palette);
    if (reading) return reading;
  }
  if (choice && clause.kind === 'sentences') {
    const measured = squareResultText(choice,clause,palette) ?? supportResultText(choice,clause,palette)
      ?? passageResultText(choice,clause,palette)
      ?? pairResultText(choice,clause,palette)
      ?? transferResultText(choice,clause,palette)
      ?? routeResultText(choice,clause,palette)
      ?? outlineResultText(choice,clause,palette)
      ?? isolatedResultText(choice,clause,palette);
    if (measured) return measured;
  }
  if (choice?.criterion === 'prepared.recheck_witnessed_preview') {
    const preview = previewResultText(choice,clause);
    if (preview) return preview;
  }
  const describeInk = choice?.criterion.startsWith('channels.') ? channelPigmentName : undefined;
  if (hasBoundWording(clause, palette)) return renderSentence(clause, palette, describeInk);
  if (!choice || !captureChoiceRationale(choice, choice.capturedAt, choice.continuation)) return;
  const encoded = JSON.stringify(clause);
  const retained = [choice.clause, choice.goal, choice.expected, choiceReasonClause(choice)]
    .some(source => source && JSON.stringify(source) === encoded);
  return retained ? renderSentence(clause, palette, describeInk) : undefined;
}

export function resultClauses(step: ResolutionStep): readonly (Clause | undefined)[] {
  const extra = step.count === 1 && step.reasoning?.observation ? [step.reasoning.observation] : [];
  if (step.reasoning?.findingCoversObservation && step.reasoning.finding) return [step.reasoning.finding, ...extra];
  const returns = step.check?.experimentVerdict;
  const check = returns === 'undecided' ? undefined : returns === 'supported' || returns === 'refuted'
    ? returns === 'supported' : step.check?.matched;
  const prediction = check != null && action(check ? 'support' : 'contradict', {
    subject: noun('return'), object: noun('prediction'), tense: 'past',
    destination: { preposition: 'after', term: input(step.command) },
  });
  return [step.reasoning?.finding, step.boardFinding, prediction || undefined, ...extra];
}

export function preparationClause(commands: number, pending = false): Clause {
  return pending
    ? action('require', { subject: noun('plan'), object: count('command', commands), tense: 'past',
      destination: { preposition: 'before', term: noun('test') } })
    : action('match', { subject: count('command', commands, undefined, 'preparatory'),
      object: noun('arrangement', { modifier: 'expected' }), tense: 'past' });
}

export function repeatedReturnsClause(repeated: NonNullable<ResolutionLevel['repeatedReturns']>): Clause {
  return action('repeat', { subject: noun('sequence', { of: count('command', repeated.period) }), tense: 'past',
    destination: { preposition: 'from', term: reference('action', repeated.firstAction) },
    extent: count('action', repeated.actions) });
}

export function revisionClause(source: ResolutionStep): Clause | undefined {
  const outcome = source.check?.experimentVerdict;
  const refuted = outcome === 'refuted' || outcome !== 'undecided' && source.check?.matched === false;
  if (!refuted) return;
  return relate('because', action('revise', { subject: such('SIC'), object: noun('plan'), tense: 'past' }),
    action('contradict', { subject: noun('return', { of: reference('action', source.action) }), object: noun('prediction'),
      tense: 'past', destination: { preposition: 'after', term: input(source.command) } }));
}

export function stoppedClause(level: ResolutionLevel): Clause | undefined {
  if (level.stopCode === 'level_action_budget') {
    return action('reach', { subject: such('SIC'), object: noun('limit', { of: count('action', level.actions) }), tense: 'past',
      destination: { preposition: 'on', term: reference('level', level.level) } });
  }
  if (level.stopEvidenceAction !== undefined) {
    return action('end', { subject: noun('game'), object: noun('trial'), tense: 'past',
      destination: { preposition: 'after', term: reference('action', level.stopEvidenceAction) } });
  }
}
