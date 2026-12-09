import type { DirectionalReturn } from './directional-return.ts';
import type { ContactFinding } from './contact-discoveries.ts';
import type { NativeResolution } from './native-resolution.ts';
import { action, check, count, noun, pair, relate, site, such, type Clause } from './reasoning-english.ts';

type Evidence = NonNullable<NativeResolution['resolutionEvidence']>;
type NativeOutcome = NonNullable<NativeResolution['outcome']>;
type Scope = 'contact' | 'actor' | 'passage';

export interface ResolutionReasoning {
  readonly goal: Clause;
  readonly why?: Clause;
  readonly expected?: Clause;
  readonly finding: Clause;
  readonly decision?: 'continue' | 'end' | 'revise';
  readonly evidenceRef: string;
}

const mark = noun('mark'), markedSquare = noun('square', { modifier: 'marked' });
const object = noun('object', { modifier: 'movable' }), reflector = noun('reflector');
const passage = noun('passage'), actor = noun('actor'), trial = noun('trial');
const destination = noun('destination', { modifier: 'marked' });
const board = noun('board'), preview = noun('preview', { modifier: 'visible' });
const expectedPosition = noun('position', { modifier: 'expected' });
const arrival = (subject = actor, place = expectedPosition) => action('reach', { subject, object: place, tense: 'past' });
const complete = action('confirm', { subject: noun('game'), object: such('level completion'), tense: 'past' });
const compareLanding = action('match', { subject: noun('landing'), object: preview });
const checkedLanding = { ...compareLanding, tense: 'past' as const };
const missed = (subject = actor, place = expectedPosition) => ({ ...arrival(subject, place), negative: true as const });
const unconfirmed = (target: ReturnType<typeof noun>) => action('confirm', { subject: noun('return'), object: target, negative: true, tense: 'past' });
const remained = (state: 'open' | 'closed') => action('stay', { subject: passage, tense: 'past', state });

export function contactFindingClauses(meaning: NonNullable<ContactFinding['meaning']>): { observed: Clause; hypothesis?: Clause } {
  switch (meaning.kind) {
    case 'occupation': return {
      observed: action('occupy', { subject: noun('actor', { ink: meaning.actorInk }), object: noun('mark', { ink: meaning.markInk }), tense: 'past' }),
      hypothesis: action('affect', { subject: noun('mark', { ink: meaning.markInk }), object: noun('object', { modifier: 'nearby', plural: true }), tense: 'may' }),
    };
    case 'displacement': return {
      observed: relate('and', action('move', { subject: noun('object', { ink: meaning.objectInk }), manner: 'one cell', tense: 'past' }),
        action('appear', { subject: noun('pattern', { article: 'a' }), tense: 'past' })),
    };
    case 'appearance': return {
      observed: action('change', { subject: noun('appearance', { of: object }), tense: 'past' }),
      hypothesis: action('form', { subject: object, object: noun('foothold', { article: 'a' }), tense: 'may' }),
    };
    case 'border': return {
      observed: action('border', { subject: count('object', meaning.count, undefined, 'matching'), object: noun('obstacle'), tense: 'past' }),
      hypothesis: check(action('pull', { subject: actor, object: noun('object', { plural: true }), tense: 'can' })),
    };
    case 'destinations': return {
      observed: action('show', { subject: board, object: { ...count('mark', 2, undefined, 'matching'), literal: true } }),
      hypothesis: check(action('occupy', { subject: noun('actor', { modifier: 'both' }), object: noun('destination', { modifier: 'marked', plural: true }), tense: 'can' })),
    };
  }
}

function family(key: string | null | undefined): Scope | undefined {
  if (key === 'sic_test_opening_sprite_contact') return 'contact';
  if (key === 'sic_observed_actor_composition') return 'actor';
  if (key === 'sic_paired_passage') return 'passage';
}

function pressureFinding(reason: string, plates: number): Clause | undefined {
  const measured = /^pressure_(placement|contrast)_(\d+)_(\d+)_(closed|open|unresolved)_(hypothesis|supported|verified|contradicted)$/.exec(reason);
  if (!measured) return;
  const [, kind, , active, state] = measured;
  const condition = { preposition: 'with' as const, term: count('plate', Number(active), plates, undefined, 'active') };
  if (state === 'unresolved') return unconfirmed(noun('passage', { modifier: 'open' }));
  if (state === 'closed') return { ...(kind === 'contrast' ? action('close', { subject: passage, tense: 'past' }) : remained('closed')),
    destination: condition };
  return action('open', { subject: passage, tense: 'past', destination: condition });
}

function contactGoal(plan: NativeResolution | null, reason: string): Clause {
  const contact = plan?.frameContact, discovery = plan?.explorationTrial;
  const pressure = discovery?.pressure;
  if (contact) return check(action('enter', { subject: noun('sprite', { modifier: 'highlighted' }), object: markedSquare, tense: 'can' }));
  if (pressure?.kind === 'exit') return action('reach', { object: noun('destination', { modifier: 'marked', plural: true }) });
  if (pressure) return check(action('open', { subject: passage, destination: { preposition: 'with', term: noun('plate', { modifier: 'all' }) } }));
  if (discovery?.alignment?.phase === 'probe' || reason === 'aligned_actor_reached_goal') return check(action('reach', { subject: actor, object: destination, tense: 'can' }));
  switch (discovery?.kind) {
    case 'test_push': return check(action('push', { subject: actor, object, tense: 'can' }));
    case 'test_pull': return check(action('pull', { subject: actor, object, tense: 'can' }));
    case 'test_control_transfer': return action('select', { object: noun('actor', { modifier: 'matching' }) });
    case 'test_crossing': return check(action('cross', { subject: actor, object: noun('region'), tense: 'can' }));
    default: return check(action('enter', { subject: actor, object: markedSquare, tense: 'can' }));
  }
}

function contactFinding(reason: string, moved: ReturnType<typeof noun>, position: ReturnType<typeof noun>): Clause | undefined {
  switch (reason) {
    case 'actor_pattern_at_target_cell': return action('appear', { subject: noun('sprite', { modifier: 'matching' }), tense: 'past', destination: { preposition: 'on', term: markedSquare } });
    case 'actor_reached_projected_cell': case 'actor_observed_on_trial_cell': return arrival(moved, position);
    case 'mark_entered_without_other_cell_changes': return relate('and', action('enter', { subject: moved, object: mark, tense: 'past' }),
      action('stay', { subject: noun('object', { plural: true }), manner: 'in place', tense: 'past' }));
    case 'trial_cell_not_occupied_by_actor': case 'projected_floor_route_diverged': return missed(moved, position);
    case 'actor_and_target_patterns_stayed_in_place': return action('stay', { subject: pair(moved, object), manner: 'in place', tense: 'past' });
    case 'control_highlight_transferred': return action('move', { subject: noun('highlight'), destination: { preposition: 'to', term: moved }, tense: 'past' });
    case 'target_pattern_displaced_one_cell': case 'target_displaced_by_contact': case 'crate_displaced_by_contact':
      return action('push', { subject: moved, object, tense: 'past', ...(reason === 'target_pattern_displaced_one_cell' ? { manner: 'one cell' as const } : {}) });
    case 'crate_followed_retreating_actor': return action('follow', { subject: object, object: moved, tense: 'past' });
    case 'crate_formed_crossing_foothold': return action('form', { subject: object, object: noun('foothold', { article: 'a' }), tense: 'past' });
    case 'aligned_actor_reached_goal': return arrival(moved, destination);
  }
}

function experimentContext(evidence: Evidence | undefined, plan: NativeResolution | null, checkResult: NativeOutcome) {
  const context = plan?.reasoningContext;
  const effect = evidence?.experiment?.effect ?? checkResult.experimentReturn?.effect;
  const holder = context?.holder === 'reflector' || checkResult.controlHoldingClaim ? reflector : object;
  const goal = context?.goal ?? (effect === 'check_holding' ? 'gain_access' : effect === 'check_separation' ? 'separate_from_loss_risk' : undefined);
  const purpose = goal === 'gain_access' ? check(action('keep', { subject: holder, object: passage, state: 'open', tense: 'can' }))
    : goal === 'separate_from_loss_risk' ? check(action('change', { subject: noun('pattern', { modifier: 'repeated', plural: true }), tense: 'can' }))
    : action('reach', { object: noun('destination', { modifier: 'marked', plural: true }) });
  const why = goal === 'gain_access' ? action('share', { subject: pair(mark, passage), object: such('the same color') })
    : goal === 'separate_from_loss_risk' ? action('end', { subject: noun('game'), object: noun('trial', { modifier: 'earlier' }), tense: 'past' })
    : goal === 'occupy_destinations' && evidence?.experiment?.verifiedAccess
      ? remained('open') : undefined;
  const landing = context?.destination ? site(context.destination[0] + 1, context.destination[1] + 1) : expectedPosition;
  const movingActor = noun('actor', { ink: context?.actorInk });
  const planned = effect === 'select_actor' ? action('select', { object: movingActor })
    : context?.transfer ? check(compareLanding)
    : effect === 'move_reflector' ? action('move', { object: reflector })
    : effect === 'check_holding' ? check(action('keep', { subject: holder, object: passage, state: 'open' }))
    : action('reach', { object: landing });
  return { goal: purpose, why, planned, landing, movingActor, holder, effect };
}

export function projectResolutionReasoning(receipt: DirectionalReturn, plan: NativeResolution | null, won: boolean): ResolutionReasoning | undefined {
  const observed = receipt.nativeCheck, scope = family(observed?.family ?? plan?.family);
  const evidenceRef = observed?.observationRef;
  if (!scope || !observed || !evidenceRef?.startsWith(`${receipt.sessionId}:epoch:`)) return;
  const reason = observed.reason ?? '';
  const evidence = plan?.resolutionEvidence;
  if (observed.experimentReturn) {
    const { goal, why, planned, effect, movingActor, landing, holder } = experimentContext(evidence, plan, observed);
    const result = observed.experimentReturn;
    const finding = won ? complete : result.reason === 'changed_premise'
      ? action('lose', { subject: noun('transfer', { modifier: 'planned' }), object: preview, tense: 'past' })
      : result.verdict === 'refuted' ? unconfirmed(expectedPosition)
      : result.verdict === 'undecided' ? unconfirmed(noun('pattern', { modifier: 'expected' }))
      : effect === 'select_actor' ? action('select', { subject: noun('highlight'), object: movingActor, tense: 'past' })
      : effect === 'check_holding' ? relate('and', action('hold', { subject: holder, object: mark, tense: 'past' }),
        observed.controlHoldingClaim ? remained('open') : action('appear', { subject: passage, state: 'open', tense: 'past' }))
      : effect === 'check_separation' && plan?.reasoningContext?.subjectCount === 0
        ? action('disappear', { subject: noun('pattern', { modifier: 'repeated', plural: true }), tense: 'past' })
      : effect === 'check_transfer' ? checkedLanding
      : effect === 'move_reflector' ? action('move', { subject: reflector, tense: 'past' })
      : effect === 'move_load' ? action('move', { subject: object, tense: 'past' })
      : effect === 'check_destinations' ? arrival(noun('actor', { modifier: 'both' }), noun('destination', { modifier: 'marked', plural: true }))
      : arrival(movingActor, landing);
    return { goal, why, expected: planned, finding, decision: result.stop ? result.verdict === 'supported' ? 'end' : 'revise' : 'continue', evidenceRef };
  }
  if (scope === 'contact') {
    const discovery = plan?.explorationTrial ?? receipt.explorationTrial;
    const movingActor = discovery?.pressure?.ink !== undefined ? noun('actor', { ink: discovery.pressure.ink })
      : receipt.clickPosition ? noun('sprite', { modifier: 'matching' }) : actor;
    const step = discovery?.steps[receipt.explorationStep ?? plan?.nextIndex ?? 0];
    const position = step ? site(step.position[0], step.position[1], 'pixel') : expectedPosition;
    const goal = contactGoal(plan, reason);
    const why = plan?.frameContact ? action('carry', { subject: noun('sprite', { modifier: 'adjacent' }), object: noun('highlight', { modifier: 'brightest' }) })
      : discovery?.pressure?.role && discovery.pressure.roleRefs.length ? action(discovery.pressure.role, { subject: movingActor, object, tense: 'can' })
      : discovery?.basis === 'similar_sprite' ? action('share', { subject: noun('sprite', { plural: true }), object: noun('spriteShape', { modifier: 'matching' }) }) : undefined;
    const contact = reason === 'actor_pattern_at_target_cell' ? receipt.contactDiscoveries?.findings[0]?.meaning : undefined;
    const finding = won ? complete : contact?.kind === 'occupation' ? contactFindingClauses(contact).observed : pressureFinding(reason, discovery?.pressure?.plates ?? 0)
      ?? contactFinding(reason, movingActor, position);
    if (finding) return { goal, why, finding, evidenceRef };
    return;
  }
  if (scope === 'passage') {
    const point = plan?.reasoningContext?.destination;
    const landing = point ? site(point[0], point[1], 'pixel') : expectedPosition;
    const crossing = plan?.reasoningContext?.crossing || reason === 'paired_landing_and_remote_markers_observed';
    const moving = noun('sprite');
    const goal = won ? action('reach', { object: noun('exit') })
      : crossing ? check(action('reach', { subject: moving, object: noun('landing', { modifier: 'paired' }), tense: 'can' }))
      : action('approach', { object: noun('passage', { modifier: 'paired' }) });
    const reached = arrival(moving, landing);
    const finding = won ? complete : reason === 'expected_transfer_or_indicators_unconfirmed' ? unconfirmed(noun('transfer', { modifier: 'paired' }))
      : reason === 'passage_connections_rewritten_at_landing'
        ? relate('and', reached, action('change', { subject: noun('connection', { plural: true }), tense: 'past' }))
        : reason === 'paired_landing_and_remote_markers_observed'
      ? relate('and', reached, action('change', { subject: noun('indicator', { plural: true }), tense: 'past' }))
      : observed.matched === true ? reached : missed(moving, landing);
    return { goal, finding, evidenceRef };
  }
  const context = plan?.reasoningContext;
  const movingActor = noun('actor', { ink: context?.actorInk });
  const landing = context?.destination ? site(context.destination[0] + 1, context.destination[1] + 1) : expectedPosition;
  const access = plan?.resourceAccess;
  const actorStrategies = ['calibrate_actor_action', 'test_observed_object_interaction', 'test_complete_destination_arrangement',
    'reserve_a_resource_for_reachable_access', 'build_the_reserved_crossing', 'test_the_reserved_crossing'];
  if (!access && !context?.transfer && !actorStrategies.includes(context?.strategy ?? '')) return;
  const goal = access?.phase === 'reserve' ? action('reserve', { object })
    : access?.phase === 'commit' ? action('form', { object: noun('foothold', { article: 'a' }) })
    : access?.phase === 'cross' ? check(action('cross', { subject: movingActor, object: noun('crossing', { modifier: 'planned' }), tense: 'can' }))
    : context?.strategy === 'calibrate_actor_action' ? action('test', { object: noun('command') })
    : context?.strategy === 'test_observed_object_interaction' ? check(action('move', { subject: movingActor, object, tense: 'can' }))
    : context?.transfer ? check(compareLanding)
    : action('reach', { object: destination });
  const why = access?.phase === 'reserve' || access?.phase === 'commit'
    ? relate('to', action('use', { object }), action('reach', { object: noun('region', { modifier: access.region === 'upper-right' ? 'upper-right' : 'marked' }) }))
    : context?.transfer && context.destination ? action('mark', { subject: preview, object: landing }) : undefined;
  const finding = won ? complete : receipt.gameOver ? action('end', { subject: noun('game'), object: trial, tense: 'past' })
    : reason === 'reserved_support_formed' ? action('form', { subject: object, object: noun('foothold', { article: 'a' }), tense: 'past' })
    : reason === 'reserved_access_reached' ? action('cross', { subject: movingActor, object: noun('foothold', { modifier: 'reserved' }), tense: 'past' })
    : observed.matched === true && context?.transfer ? checkedLanding
    : observed.matched === true && receipt.command === 6 ? action('move', { subject: noun('highlight'), destination: { preposition: 'to', term: movingActor }, tense: 'past' })
    : observed.actorMotion ? action('move', { subject: noun('actor', { ink: observed.actorMotion.ink }), tense: 'past',
      origin: site(observed.actorMotion.from[0] + 1, observed.actorMotion.from[1] + 1),
      destination: { preposition: 'to', term: site(observed.actorMotion.to[0] + 1, observed.actorMotion.to[1] + 1) } })
    : observed.matched === true && context?.destination ? arrival(movingActor, landing)
    : observed.matched === true ? action('change', { subject: board, tense: 'past' })
    : unconfirmed(noun('effect', { modifier: 'expected' }));
  return { goal, why, ...(context?.destination ? { expected: action('reach', { object: landing }) } : {}), finding, evidenceRef };
}
