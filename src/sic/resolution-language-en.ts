import { action, count, hasBoundWording, input, noun, reference, relate, renderSentence, such, type Clause } from './reasoning-english.ts';
import type { ResolutionLevel, ResolutionStep } from './resolution-summary.ts';

/** Only the grammar can produce summary prose. An ungrounded predicate stays an absent sentence. */
export function resolutionSentence(clause: Clause | undefined, palette: readonly string[]): string | undefined {
  return clause && hasBoundWording(clause, palette) ? renderSentence(clause, palette) : undefined;
}

export function resultClauses(step: ResolutionStep): readonly (Clause | undefined)[] {
  const returns = step.check?.experimentVerdict;
  const check = returns === 'undecided' ? undefined : returns === 'supported' || returns === 'refuted'
    ? returns === 'supported' : step.check?.matched;
  const prediction = check != null && action(check ? 'support' : 'contradict', {
    subject: noun('return'), object: noun('prediction'), tense: 'past',
    destination: { preposition: 'after', term: input(step.command) },
  });
  return [step.reasoning?.finding, step.boardFinding, prediction || undefined];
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
