import { captureChoiceRationale, choiceRationale, type CapturedChoiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, such, type Clause } from './reasoning-english.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { actorRevisionRecoveryCause } from './choice-actor-revision-recovery.ts';

export function officialLossRationale(facts: { command: string; sequence: number; remaining: number; remainingMs: number;
  newFatalChoice: boolean; state: string }, evidence: readonly string[]) {
  const command = commandTerm(facts.command);
  if (!command || facts.state !== 'GAME_OVER' || !facts.newFatalChoice || facts.remaining <= 0 || facts.remainingMs <= 0) return;
  return choiceRationale('recovery.source_official_loss', sentences(
    action('end', { subject: noun('game'), object: noun('trial'), tense: 'past', destination: { preposition: 'after', term: command } }),
    action('have', { subject: such('SIC'), object: count('action', facts.remaining, undefined, 'remaining') })), facts, evidence);
}

/** Render only the cause already retained by the native recovery producer.
 * In particular, a failed search is scoped to its measured model, and a route
 * from an earlier state is never described as a proven route from level entry.
 */
function recoveryCause(source: ChoiceRationale): Clause {
  const facts = source.facts;
  if (source.criterion === 'recovery.source_transport_deadlock'
    && Number.isSafeInteger(facts.configurations) && Number(facts.configurations) > 0 && facts.previous) {
    const repair = facts.repair as { priorPushes?: unknown; remainingPushes?: unknown } | undefined;
    const blockedPush = repair && Array.isArray(repair.priorPushes) && repair.priorPushes.length > 0
      && Array.isArray(repair.remainingPushes) && repair.remainingPushes.length === 0;
    return sentences(...(blockedPush ? [action('find', { subject: such('SIC'), tense: 'past',
      object: noun('push', { article: 'no', modifier: 'available' }),
      destination: { preposition: 'for', term: noun('piece', { modifier: 'movable' }) } })] : []),
    action('find', { subject: such('SIC'), object: noun('route', { article: 'a' }),
      negative: true, tense: 'past', destination: { preposition: 'among', term: count('arrangement', Number(facts.configurations)) },
      instrument: noun('rule', { modifier: 'measured', plural: true }) }),
    action('have', { subject: noun('arrangement', { modifier: 'earlier' }), object: noun('route', { article: 'a', modifier: 'predicted' }), tense: 'past' }));
  }
  if (source.criterion === 'recovery.source_actor_revision_restart' && facts.reason === 'revision_restart'
    && Number.isSafeInteger(facts.checked) && Number.isSafeInteger(facts.laws)) {
    const measured = actorRevisionRecoveryCause(facts);
    if (measured) return measured;
    return sentences(action('move', { subject: noun('reflector', { plural: true }), tense: 'past' }),
      action('find', { subject: such('SIC'), object: noun('route', { article: 'a' }), negative: true, tense: 'past',
        destination: { preposition: 'among', term: count('arrangement', Number(facts.checked), undefined, 'tested') } }),
      action('keep', { subject: such('SIC'), object: count('rule', Number(facts.laws)),
        destination: { preposition: 'from', term: noun('observation', { modifier: 'earlier', plural: true }) } }));
  }
  if (source.criterion === 'recovery.source_actor_support_recovery' && facts.currentSearchExhausted === true
    && Array.isArray(facts.route) && Number.isSafeInteger(facts.cost) && Number.isSafeInteger(facts.budget)
    && Number(facts.cost) >= facts.route.length && Number(facts.cost) <= Number(facts.budget)) {
    return sentences(action('reach', { subject: such('SIC'), object: noun('destination', { modifier: 'required', plural: true }),
      negative: true, tense: 'can', origin: noun('arrangement', { modifier: 'current' }),
      instrument: noun('rule', { modifier: 'measured', plural: true }) }),
      action('have', { subject: such('SIC'), object: noun('route', { article: 'a', modifier: 'predicted' }),
        destination: { preposition: 'from', term: noun('arrangement', { modifier: 'initial' }) } }),
      action('require', { subject: noun('route', { modifier: 'predicted' }), object: Number(facts.cost) > facts.route.length
        ? pair(count('move', facts.route.length), count('click', Number(facts.cost) - facts.route.length, undefined, 'selection'))
        : count('move', facts.route.length) }),
      action('have', { subject: such('SIC'), object: count('command', Number(facts.budget), undefined, 'remaining') }));
  }
  return source.clause;
}

/** The host chooses Undo vs Reset after the source has requested recovery.
 * Its actual capability checks are captured here, before either host operation. */
export function selectRecoveryRationale(source: ChoiceRationale | undefined, method: 'undo' | 'reset',
  facts: { reason: string; automatic: boolean; canUndo: boolean; canReset: boolean },
  at: CapturedChoiceRationale['capturedAt']): CapturedChoiceRationale | undefined {
  if (!source || !facts.automatic || method === 'undo' && !facts.canUndo || method === 'reset' && !facts.canReset) return;
  const target = noun('arrangement', { modifier: method === 'reset' ? 'initial' : 'earlier', of: reference('level', at.level) });
  const restore = action(method, { subject: such('SIC'), object: method === 'undo' ? noun('command', { modifier: 'last' }) : reference('level', at.level),
    purpose: action('restore', { object: noun('arrangement', { modifier: method === 'reset' ? 'initial' : 'earlier' }) }) });
  const capability = action('undo', { subject: such('it'), object: noun('command', { modifier: 'last' }),
    tense: 'can', ...(facts.canUndo ? {} : { negative: true as const }) });
  const why = sentences(recoveryCause(source), method === 'reset' && !facts.canUndo
    ? relate('because', restore, capability) : restore);
  const choice = choiceRationale('recovery.' + method + '.' + source.criterion.replace(/^recovery\.source_/, ''), why,
    { cause: source.facts, method, ...facts }, source.evidence, { goal: restore,
      expected: check(action('match', { subject: noun('board'), object: target }), 'that') });
  return captureChoiceRationale(choice, at);
}
