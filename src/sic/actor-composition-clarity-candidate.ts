import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import type { ActorCell, ActorChoiceFacts } from './choice-actor-rationales.ts';
import { action, check, count, input, noun, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

/** Integration specimen only. No native family imports this module.
 * The three branches consume captured decision facts, never legacy wording or
 * the current return. Blockers remain independent of a valid grammar tree. */
export interface ActorCompositionCandidate {
  readonly choice?: ChoiceRationale;
  readonly blockers: readonly string[];
}
const at = (cell: ActorCell) => site(cell[0] + 1, cell[1] + 1);
const same = (left: ActorCell, right: ActorCell) => left[0] === right[0] && left[1] === right[1];
const validCell = (cell: ActorCell) => cell.length === 2 && cell.every(value => Number.isInteger(value) && value >= 0);
const validCommand = (ref: string) => /^ACTION[1-7]$/.test(ref);
const command = (ref: string) => input(Number(ref.slice(6)));
const piece = (ink: number, cell?: ActorCell) => noun('piece', { ink, ...(cell ? { location: at(cell) } : {}) });
const moved = (actor: Term, from: ActorCell, to: ActorCell): Clause =>
  action('move', { subject: actor, origin: at(from), destination: { preposition: 'to', term: at(to) } });
const blocked = (...blockers: string[]): ActorCompositionCandidate => ({ blockers });
function candidate(criterion: string, why: readonly Clause[], expected: readonly Clause[], facts: ActorChoiceFacts,
  evidence: readonly string[], derived: Readonly<Record<string, unknown>>, blockers: readonly string[] = []): ActorCompositionCandidate {
  return { choice: choiceRationale('actors_candidate.' + criterion, sentences(...why), { ...facts, candidateDerived: derived },
    evidence, { expected: sentences(...expected) }), blockers };
}

export function actorCompositionClarityCandidate(facts: ActorChoiceFacts, evidence: readonly string[]): ActorCompositionCandidate {
  if (!evidence.length || !validCommand(facts.command) || !validCell(facts.from)
    || !Number.isInteger(facts.actor) || facts.actor < 0) return blocked('missing_or_invalid_current_decision');
  const chosen = command(facts.command);

  // F SS07 A5: Up is the first approach command. The later withdrawal begins
  // only after Left reaches the recorded stance. Do not check that effect now.
  if (facts.contact?.withdrawal && facts.select === undefined) {
    const contact = facts.contact, next = facts.next;
    if (!facts.to || !validCell(facts.to) || !validCell(contact.at) || !validCell(contact.stance)
      || facts.actors.find(actor => actor.ink === facts.actor)?.cell === undefined
      || !same(facts.actors.find(actor => actor.ink === facts.actor)!.cell, facts.from)
      || !Number.isInteger(facts.index) || !Number.isInteger(facts.planned)
      || facts.index < 0 || facts.planned - facts.index !== 3 || same(facts.to, contact.stance)
      || !next?.to || !validCommand(next.command) || next.actor !== facts.actor
      || !same(next.from, facts.to) || !same(next.to, contact.stance)) return blocked('withdrawal_approach_not_fully_captured');
    const actor = piece(facts.actor), object = noun('object', { modifier: 'movable', location: at(contact.at) });
    return candidate('approach_before_withdrawal', [
      action('require', { subject: noun('test', { of: noun('withdrawal') }),
        object: noun('position', { of: actor, location: at(contact.stance) }) }),
      action('move', { subject: chosen, object: actor, origin: at(facts.from), destination: { preposition: 'to', term: at(facts.to) }, tense: 'can' }),
      action('be', { subject: command(next.command), object: noun('command', { modifier: 'next', article: 'the' }) }),
      action('reach', { subject: command(next.command), object: at(contact.stance), origin: at(next.from), tense: 'can' }),
      action('follow', { subject: object, object: noun('withdrawal', { modifier: 'later', of: actor }), tense: 'may' }),
      action('remain', { subject: count('command', facts.planned - facts.index - 1, undefined, 'planned'),
        destination: { preposition: 'after', term: noun('move', { article: 'this' }) } }),
    ], [
      check(moved(actor, facts.from, facts.to)),
      action('compare', { object, destination: { preposition: 'after', term: noun('move', { article: 'this' }) } }),
    ], facts, evidence, { immediateLanding: facts.to, nextStance: next.to, commandsAfterCurrent: 2, effectIsCurrent: false });
  }

  // F SS07 A416: the current click selects a recipient. Its following command
  // predicts actor AND object displacements. Set differences are paired only
  // for a single object, and only for the actual next modeled step.
  if (facts.select !== undefined && facts.relay?.future?.kind === 'contact') {
    const next = facts.next, future = facts.relay.future;
    const recipient = facts.actors.find(actor => actor.ink === facts.select);
    const from = future.objectFrom, to = future.objectTo;
    if (facts.command !== 'ACTION6' || facts.select === facts.actor || !recipient || !validCell(recipient.cell)
      || !next?.to || !validCell(next.from) || !validCell(next.to) || next.actor !== facts.select
      || !same(next.from, recipient.cell) || !validCommand(next.command) || future.command !== next.command
      || future.remaining !== 0 || !same(future.at, next.from) || !future.target || !same(future.target, next.to)
      || from?.length !== 1 || to?.length !== 1 || !validCell(from[0]!) || !validCell(to[0]!)
      || same(from[0]!, to[0]!) || facts.actors.some(actor => !validCell(actor.cell))) return blocked('next_contact_or_object_pair_not_captured');
    const actor = piece(facts.select), target = piece(facts.select, recipient.cell);
    const why = [
      action('require', { subject: noun('contact', { modifier: 'next' }), object: noun('control', { of: target }) }),
      action('select', { subject: chosen, object: target, tense: 'can' }),
      action('be', { subject: command(next.command), object: noun('command', { modifier: 'next' }),
        destination: { preposition: 'after', term: noun('selection', { article: 'this' }) } }),
      action('predict', { subject: noun('model', { modifier: 'selected' }), content: relate('and',
        moved(actor, next.from, next.to),
        moved(noun('object', { modifier: 'movable' }), from[0]!, to[0]!)) }),
    ];
    return candidate('select_before_object_displacement', why, [
      check(action('move', { subject: noun('mark', { modifier: 'selection' }), destination: { preposition: 'to', term: target } })),
      ...facts.actors.map(item => check(action('stay', { subject: piece(item.ink), location: at(item.cell) }))),
    ], facts, evidence, { immediateEffect: 'selection', followingCommand: next.command,
      objectFrom: from[0]!, objectTo: to[0]!, effectAfterThisCommand: 1, effectIsCurrent: false });
  }

  // F SS07 A221 has the landing and a measured transfer, but its captured
  // reflection subfact omits the reflector and the associated passage. The
  // partial candidate must not silently invent either landmark from prose.
  if (facts.reflection && facts.select === undefined) {
    const reflection = facts.reflection, actor = piece(facts.actor);
    if (!facts.to || !validCell(facts.to) || reflection.landings.length !== 1
      || !same(reflection.landings[0]!, facts.to) || !reflection.visible
      || reflection.knownCommand !== facts.command || !reflection.evidence
      || !evidence.includes(reflection.evidence)) return blocked('immediate_reflection_not_supported');
    const why: Clause[] = [
      action('mark', { subject: noun('outline', { modifier: 'visible' }),
        object: noun('landing', { modifier: 'projected', location: at(facts.to) }) }),
      action('produce', { subject: chosen, object: noun('transfer'), tense: 'past',
        destination: { preposition: 'in', term: noun('return', { modifier: 'earlier', evidenceActionRef: reflection.evidence }) } }),
    ];
    const blockers = ['passage_transition_not_captured'];
    if (reflection.mirror && validCell(reflection.mirror)) {
      why.push(action('project', { subject: noun('reflection', { of: noun('reflector', { location: at(reflection.mirror) }) }),
        object: noun('landing', { of: actor, location: at(facts.to) }), origin: at(facts.from) }));
    } else blockers.push('reflection_origin_geometry_not_captured');
    why.push(action('move', { subject: chosen, object: actor, origin: at(facts.from), destination: { preposition: 'to', term: at(facts.to) }, tense: 'can' }));
    return candidate('immediate_reflection_partial', why, [check(moved(actor, facts.from, facts.to))],
      facts, evidence, { immediateLanding: facts.to, effectIsCurrent: true }, blockers);
  }
  return blocked('outside_reviewed_candidate_scope');
}
