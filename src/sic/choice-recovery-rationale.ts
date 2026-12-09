import { captureChoiceRationale, choiceRationale, type CapturedChoiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, count, noun, pair, reference, relate, sentences, such, type Clause } from './reasoning-english.ts';
import { commandTerm } from './choice-input-rationale.ts';

export function officialLossRationale(facts: { command: string; sequence: number; remaining: number; remainingMs: number;
  newFatalChoice: boolean; state: string }, evidence: readonly string[]) {
  const command = commandTerm(facts.command);
  if (!command || facts.state !== 'GAME_OVER' || !facts.newFatalChoice || facts.remaining <= 0 || facts.remainingMs <= 0) return;
  return choiceRationale('recovery.source_official_loss', sentences(
    action('end', { subject: noun('game'), object: noun('trial'), tense: 'past', destination: { preposition: 'after', term: command } }),
    action('have', { subject: noun('budget'), object: count('action', facts.remaining, undefined, 'remaining') })), facts, evidence);
}

/** The host chooses Undo vs Reset after the source has requested recovery.
 * Its actual capability checks are captured here, before either host operation. */
export function selectRecoveryRationale(source: ChoiceRationale | undefined, method: 'undo' | 'reset',
  facts: { reason: string; automatic: boolean; canUndo: boolean; canReset: boolean },
  at: CapturedChoiceRationale['capturedAt']): CapturedChoiceRationale | undefined {
  if (!source || !facts.automatic || method === 'undo' && !facts.canUndo || method === 'reset' && !facts.canReset) return;
  const restore = action(method, { subject: such('SIC'), object: method === 'undo' ? noun('command') : reference('level', at.level),
    purpose: action('restore', { object: noun('arrangement', { modifier: 'earlier' }) }) });
  let why: Clause = source.clause;
  if (facts.reason === 'sic_observed_unplanned_material_loss') why = sentences(why,
    action('have', { subject: noun('command', { modifier: 'earlier' }), object: noun('operation', { modifier: 'available' }),
      negative: facts.canUndo ? undefined : true, purpose: action('undo', { object: noun('change') }) }));
  const choice = choiceRationale('recovery.' + method + '.' + source.criterion.replace(/^recovery\.source_/, ''), why,
    { cause: source.facts, method, ...facts }, source.evidence, { goal: restore,
      expected: action('match', { subject: noun('board', { modifier: 'expected' }),
        object: noun('arrangement', { modifier: method === 'reset' ? 'initial' : 'earlier' }) }) });
  return captureChoiceRationale(choice, at);
}
