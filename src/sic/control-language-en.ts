import type { ControlHoldingClaim } from '../logos-engine/v6-control-language.ts';
import { action, noun, relate, renderClause, renderSentence, renderTerm, such } from './reasoning-english.ts';

function controlHoldingParts(claim: ControlHoldingClaim) {
  const reflector = noun(claim.holder.kind);
  const passage = noun('passage', { ink: claim.accentInk });
  const mark = noun('square', { modifier: 'marked', ink: claim.accentInk });
  const actor = noun('actor', { ink: claim.departingInk });
  const statement = action('keep', { subject: reflector, object: passage, state: 'open', tense: 'past' });
  const motion = claim.pull ? action('pull', { subject: actor, object: such('it'), destination: { preposition: 'onto', term: mark }, tense: 'past' })
    : action('leave', { subject: actor, object: mark, tense: 'past' });
  const connector = claim.pull ? 'when' : 'while';
  return { reflector, passage, statement, motion, connector, clause: relate(connector, statement, motion) };
}

export function controlHoldingClause(claim: ControlHoldingClaim) {
  return controlHoldingParts(claim).clause;
}

export function controlHoldingSentence(claim: ControlHoldingClaim, palette: readonly string[] = []) {
  const { reflector, passage, statement, motion, connector, clause } = controlHoldingParts(claim);
  return { sentence: renderSentence(clause, palette), subject: renderTerm(reflector, palette),
    verb: renderClause(action('keep', { tense: 'past' })), object: renderTerm(passage, palette), result: statement.state!,
    circumstance: `${connector} ${renderClause(motion, palette)}` };
}
