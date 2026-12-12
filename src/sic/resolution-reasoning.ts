import { measuredObservation } from './measured-observation.ts';
import { framedTrial } from './clarity-continuity-return.ts';
import { interactionFinding } from './clarity-interactions.ts';
import { routeObservation } from './route-observation.ts';
import { observedDetailConfirmation } from './observed-detail-confirmations.ts';
import { probeFinding } from './probe-findings.ts';
import { observedPair, observedRelayPose } from './observed-relay-pose.ts';
import { transportPhysicalReturn } from './transport-physical-return.ts';
import { indicatorFinding } from './indicator-finding.ts';
import { observedReception } from './reception-obligations.ts';
import { displayPhysicalReturn } from './display-physical-return.ts';
import { patternFinding } from './pattern-finding.ts';
import { enhancedPhysicalResult as physicalResult } from './physical-results.ts';
import { measureChoiceReturn, type ObservedBoards } from './measure-choice-return.ts';
import { completionReading } from './completion-reading.ts';
import { travelReading } from './travel-reading.ts';
import { measuredFinding } from './measured-finding.ts';
import { observedCarryContact } from './carry-contact-return.ts';
import { observedSharedArrivalReturn } from './shared-arrival-return.ts';
import { observedInputPatternReturn } from './input-pattern-return.ts';
import { observedMaterialReturn } from './material-return.ts';
import { observedMarkedReturn } from './marked-collection-return.ts';
import { observedPoleAdjustment, readPoleTurnReturn, composePoleTurnReturn } from './pole-turn-return.ts';
import { fieldRepairReturn } from './field-repair-return.ts';
import { observedCodeReturn } from './code-route-return.ts';
import { composeCrossingReturn, readCrossingReturn } from './crossing-return.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { ContactFinding } from './contact-discoveries.ts';
import { measureContactMotion, type ContactMotion } from './contact-motion.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { NativeResolution } from './native-resolution.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
import { choiceCommandGoal, choiceReasonClause } from './choice-rationale.ts';
import { readObservedRouteReturn, observedRouteReturnClause } from './choice-observed-route-rationale.ts';
import { fieldChangeClause, fieldChangesClauses, type FieldChoiceFacts } from './choice-field-rationale.ts';
import { followsBinaryEffect, type FieldChange } from './binary-field-effects.ts';
import { composeCompartmentReturn, readCompartmentReturn } from './compartment-return.ts';
import { preparedPhysicalReturn } from './prepared-physical-return.ts';
import { composePreparedReturn, readPreparedReturn } from './prepared-return.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { composeInputReturn, distinguishesTint, readInputReturn } from './input-return.ts';

type Evidence = NonNullable<NativeResolution['resolutionEvidence']>;
type NativeOutcome = NonNullable<NativeResolution['outcome']>;
type Scope = 'contact' | 'actor' | 'passage';

export interface ResolutionReasoning {
  readonly goal: Clause;
  readonly why?: Clause;
  readonly expected?: Clause;
  readonly finding?: Clause;
  readonly observation?: Clause;
  readonly physicalEvidence?: NonNullable<ReturnType<typeof measureChoiceReturn>>['facts'];
  /** A complete measured account already includes the relevant physical and official return. */
  readonly findingCoversObservation?: true;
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
const pixelSite = (point: readonly [number, number, ...number[]]) => site(point[0] + 1, point[1] + 1, 'pixel');
export const completedLevel = (level: number) => action('complete', { subject: such('SIC'), object: reference('level', level), tense: 'past' });

function address(clause: Clause, command: Term): Clause {
  if (clause.kind === 'sentences') return { ...clause, clauses: clause.clauses.map(part => address(part, command)) };
  if (clause.kind === 'comparison') return clause;
  if (clause.kind === 'test') return { ...clause, prediction: address(clause.prediction, command) };
  if (clause.kind === 'link') return { ...clause, lead: address(clause.lead, command) };
  return { ...clause, instrument: command };
}

/** The planner's command is the method of the test, not a timestamp attached to a claim. */
function plannedBy(clause: Clause, receipt: DirectionalReturn) {
  return address(clause, input(receipt.command, receipt.clickPosition));
}

export function observedBoardClause(receipt: DirectionalReturn, won: boolean): Clause | undefined {
  if (won) return completedLevel(receipt.fromLevel);
  const command = input(receipt.command, receipt.clickPosition);
  if (receipt.gameOver || receipt.restart) return action(receipt.gameOver ? 'end' : 'restore', {
    subject: noun('game'), object: receipt.gameOver ? reference('level', receipt.fromLevel) : noun('board'), tense: 'past',
    destination: { preposition: 'after', term: command },
  });
  const motion = receipt.nativeCheck?.actorMotion;
  if (motion) return action('move', { subject: noun('actor', { ink: motion.ink }), tense: 'past',
    origin: site(motion.from[0] + 1, motion.from[1] + 1),
    destination: { preposition: 'to', term: site(motion.to[0] + 1, motion.to[1] + 1) } });
  if (receipt.translation) return action('move', { subject: noun('pattern', { article: 'a' }), tense: 'past',
    origin: pixelSite(receipt.translation.from), destination: { preposition: 'to', term: pixelSite(receipt.translation.to) } });
  const transient = receipt.publicResponse?.transient;
  if (transient) return action('change', { subject: count('pixel', transient.changes.totalPixels), tense: 'past',
    destination: { preposition: 'on', term: reference('frame', transient.frame) } });
  const pixels = receipt.changes?.totalPixels;
  if (pixels === undefined) return;
  return pixels > 0 ? action('change', { subject: count('pixel', pixels), tense: 'past' })
    : action('change', { subject: noun('board'), negative: true, tense: 'past', destination: { preposition: 'after', term: command } });
}

function observedObjectMotion(receipt: DirectionalReturn, plan: NativeResolution | null, kind: ContactMotion['kind'],
  board: { readonly before: NativeRows; readonly after: NativeRows } | undefined): ContactMotion | undefined {
  if (receipt.manipulation?.kind === kind) return receipt.manipulation;
  if (!board) return;
  const trial = receipt.explorationTrial ?? plan?.explorationTrial;
  const step = receipt.explorationStep ?? plan?.nextIndex;
  if (trial && step != null) {
    const previous = step === 0 ? trial.start : trial.steps[step - 1]?.position;
    const next = trial.steps[step]?.position;
    if (previous && next) return measureContactMotion(board.before, board.after, previous, next, kind,
      trial.object, trial.objectDestination) ?? undefined;
  }
  const opening = plan?.frameContact;
  if (opening && kind === 'push') {
    return measureContactMotion(board.before, board.after, opening.actor, opening.target, kind) ?? undefined;
  }
}

function contactOutcome(receipt: DirectionalReturn, plan: NativeResolution | null, reason: string, moved: Term, position: Term,
  target?: Term, board?: { readonly before: NativeRows; readonly after: NativeRows }): Clause | undefined {
  const kind = reason === 'crate_followed_retreating_actor' ? 'pull'
    : ['target_pattern_displaced_one_cell', 'target_displaced_by_contact', 'crate_displaced_by_contact'].includes(reason) ? 'push' : undefined;
  if (kind) {
    const motion = observedObjectMotion(receipt, plan, kind, board);
    if (motion) return action(kind, { subject: moved, object, tense: 'past',
      origin: pixelSite(motion.from), destination: { preposition: 'to', term: pixelSite(motion.to) } });
    // The contact check verified the interaction. The planned object site locates its participant.
    const trial = receipt.explorationTrial ?? plan?.explorationTrial;
    const source = trial?.object ?? (trial?.kind === 'test_mark' ? trial.target : plan?.frameContact?.target);
    if (source) return action(kind, { subject: moved, object, tense: 'past', origin: pixelSite(source) });
  }
  const finding = contactFinding(reason, moved, position);
  if (!finding || finding.kind !== 'action') return finding;
  if (reason === 'control_highlight_transferred' && receipt.clickPosition) {
    return { ...finding, location: pixelSite(receipt.clickPosition) };
  }
  if (reason === 'crate_formed_crossing_foothold' && target) return { ...finding, location: target };
  if (reason === 'aligned_actor_reached_goal') return { ...finding, instrument: input(receipt.command, receipt.clickPosition) };
  if (reason === 'actor_pattern_at_target_cell' && target) return { ...finding, location: target };
  return finding;
}
const compareLanding = action('match', { subject: noun('landing'), object: preview });
const checkedLanding = { ...compareLanding, tense: 'past' as const };
const cellSite = (point: readonly [number, number]) => site(point[0] + 1, point[1] + 1);

function routeReason(destination: Term, purpose: Clause, subject = noun('route', { modifier: 'planned' })): Clause {
  return action('lead', { subject, destination: { preposition: 'to', term: destination }, purpose });
}

function selectionReason(plan: NativeResolution | null, receipt: DirectionalReturn): Clause | undefined {
  if (!receipt.clickPosition) return;
  const selected = noun('actor', { ink: plan?.reasoningContext?.actorInk, location: pixelSite(receipt.clickPosition) });
  return action('require', { subject: noun('route', { modifier: 'planned' }), object: selected });
}

function actorChoiceReason(plan: NativeResolution | null, receipt: DirectionalReturn): Clause | undefined {
  const context = plan?.reasoningContext;
  const command = input(receipt.command, receipt.clickPosition);
  const origin = context?.origin && cellSite(context.origin);
  const actor = noun('actor', { ink: context?.actorInk, modifier: 'selected' });
  const { calibration } = context ?? {};
  if (context?.strategy === 'calibrate_actor_action') {
    if (calibration?.reversalFrom) {
      return action('test', { subject: such('SIC'), object: noun('return'), instrument: command,
        destination: { preposition: 'to', term: cellSite(calibration.reversalFrom) } });
    }
    if (calibration?.firstEligible) {
      return action('rank', { subject: command, state: 'first', tense: 'past', location: origin,
        destination: { preposition: 'among', term: noun('command', { modifier: 'unmeasured', plural: true }) } });
    }
    const test = action('test', { subject: such('SIC'), object: noun('response', { of: actor }), instrument: command, location: origin });
    return calibration?.mark === undefined ? test : relate('because', test,
      action('identify', { subject: noun('highlight', { ink: calibration.mark }), object: actor, tense: 'may' }));
  }
  if (receipt.clickPosition) return selectionReason(plan, receipt);
  if (context?.target) return action('approach', { subject: actor, object: noun('object', { modifier: 'visible' }),
    location: cellSite(context.target), tense: 'can', purpose: action('test', { object: noun('contact') }) });
  if (context?.destination) {
    return routeReason(cellSite(context.destination), action('approach', { object: destination }));
  }
}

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
      observed: relate('and', action('move', { subject: noun('object', { ink: meaning.objectInk }), tense: 'past',
        origin: meaning.from && pixelSite(meaning.from),
        destination: meaning.to ? { preposition: 'to', term: pixelSite(meaning.to) } : undefined }),
      action('appear', { subject: noun('pattern', { article: 'a' }), tense: 'past', location: meaning.from && pixelSite(meaning.from) })),
    };
    case 'appearance': {
      const place = meaning.destination && pixelSite(meaning.destination);
      return {
        observed: action('change', { subject: noun('appearance', { of: object }), tense: 'past', location: place }),
        hypothesis: action('form', { subject: object, object: noun('foothold', { article: 'a' }), tense: 'may', location: place }),
      };
    }
    case 'border': return {
      observed: action('border', { subject: count('object', meaning.count, undefined, 'matching'), object: noun('obstacle'), tense: 'past' }),
      hypothesis: check(action('pull', { subject: actor, object: noun('object', { plural: true }), tense: 'can' })),
    };
    case 'destinations': {
      const [first, second] = meaning.sites ?? [];
      const places = first && (second ? pair(pixelSite(first), pixelSite(second)) : pixelSite(first));
      const marks = count('mark', meaning.sites?.length ?? 2, undefined, 'matching');
      return {
        observed: action('show', { subject: board, object: { ...marks, literal: meaning.sites?.length ? undefined : true }, location: places }),
        hypothesis: places ? check(action('occupy', { subject: noun('actor', { plural: true }),
          object: noun('destination', { modifier: 'marked', plural: true }), location: places, tense: 'can' })) : undefined,
      };
    }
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
  if (state === 'unresolved') return { ...unconfirmed(noun('passage', { modifier: 'open' })), destination: condition };
  if (state === 'closed') return { ...(kind === 'contrast' ? action('close', { subject: passage, tense: 'past' }) : remained('closed')),
    destination: condition };
  return action('open', { subject: passage, tense: 'past', destination: condition });
}

function contactGoal(plan: NativeResolution | null, receipt: DirectionalReturn, reason: string): Clause {
  const contact = plan?.frameContact, discovery = plan?.explorationTrial ?? receipt.explorationTrial;
  const pressure = discovery?.pressure;
  if (contact) return check(action('enter', { subject: noun('sprite', { modifier: 'highlighted' }), object: noun('square', { modifier: 'marked', ink: contact.targetColors.length === 1 ? contact.targetColors[0] : undefined }),
    location: pixelSite(contact.target), tense: 'can' }));
  if (pressure?.kind === 'exit') return action('reach', { object: noun('destination', { modifier: 'marked', plural: true }) });
  if (pressure) return check(action('open', { subject: passage, destination: { preposition: 'with', term: noun('plate', { modifier: 'all' }) } }));
  if (discovery?.alignment?.phase === 'probe' || reason === 'aligned_actor_reached_goal') return check(action('reach', { subject: actor, object: destination, tense: 'can' }));
  switch (discovery?.kind) {
    case 'test_push': return check(action('push', { subject: actor, object, tense: 'can' }));
    case 'test_pull': return check(action('pull', { subject: actor, object, tense: 'can' }));
    case 'test_control_transfer': return action('select', { object: noun('actor', { modifier: 'matching' }) });
    case 'test_crossing': return check(action('cross', { subject: actor, object: noun('region'), tense: 'can' }));
    default: {
      const location = discovery && pixelSite(discovery.target);
      const enter = action('enter', { subject: actor, object: markedSquare, tense: 'can', location });
      const displace = action('move', { subject: actor, object: noun('sprite', { modifier: 'visible' }), tense: 'can', location });
      return check(discovery?.kind === 'test_mark' ? relate('or', enter, displace) : enter);
    }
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
  const markSite = context?.experimentMark && cellSite(context.experimentMark), gateSite = context?.experimentPassage && cellSite(context.experimentPassage);
  const matchControl = markSite && gateSite ? action('share', {
    subject: pair(noun('mark', { location: markSite }), noun('passage', { location: gateSite })),
    object: such('the same color'),
  }) : undefined;
  const risk = context?.priorSubjectCount === undefined ? undefined : count('pattern', context.priorSubjectCount, undefined, 'repeated');
  const why = goal === 'gain_access' ? matchControl
    : goal === 'separate_from_loss_risk' && risk ? relate('so',
      action('end', { subject: noun('game'), object: noun('trial', { modifier: 'earlier' }), tense: 'past' }),
      action('test', { subject: such('SIC'), object: noun('route'), purpose: action('avoid', { object: risk }) }))
    : goal === 'occupy_destinations' && context?.destination && evidence?.experiment?.verifiedAccess
      ? relate('because', routeReason(cellSite(context.destination), action('reach', { object: destination })), remained('open')) : undefined;
  const landing = context?.destination ? site(context.destination[0] + 1, context.destination[1] + 1) : expectedPosition;
  const movingActor = noun('actor', { ink: context?.actorInk });
  const planned = effect === 'select_actor' ? action('select', { object: movingActor })
    : context?.transfer ? check(compareLanding)
    : effect === 'move_reflector' ? action('move', { object: reflector })
    : effect === 'check_holding' ? check(action('keep', { subject: holder, object: passage, state: 'open' }))
    : action('reach', { object: landing });
  return { goal: purpose, why, planned, landing, movingActor, holder, effect };
}

function contextFinding(plan: NativeResolution | null, outcome: NativeOutcome) {
  const point = plan?.reasoningContext?.destination;
  return point && outcome.experimentReturn?.effect === 'move_actor'
    ? arrival(noun('actor', { ink: plan?.reasoningContext?.actorInk }), site(point[0] + 1, point[1] + 1)) : undefined;
}

function observedFieldReturn(plan: NativeResolution | null, receipt: DirectionalReturn, won: boolean,
  boards?: { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] }): Clause | undefined {
  const choice = plan?.resolutionEvidence?.choice;
  if (!boards || !choice?.criterion.startsWith('field.')) return;
  const facts = choice.facts as unknown as FieldChoiceFacts;
  const box = (value: unknown): value is readonly [number, number, number, number] => Array.isArray(value)
    && value.length === 4 && value.every(Number.isSafeInteger);
  if (!box(facts.fieldBox) || !box(facts.box)) return;
  const fieldBox = facts.fieldBox;
  const changes: FieldChange[] = [];
  if (facts.binary) {
    for (const change of facts.binary.changes) {
      if (!box(change.box) || !Number.isSafeInteger(change.from) || !Number.isSafeInteger(change.to)) return;
      changes.push({ box: [...change.box], from: change.from, to: change.to });
    }
  } else {
    const [l, t, r, b] = facts.box, to = won ? facts.expected : boards.after[t]?.[l];
    if (to === undefined || to === null || !Number.isSafeInteger(to)
      || !won && !boards.after.slice(t, b + 1).every(row => row.slice(l, r + 1).every(value => value === to))) return;
    changes.push({ box: [...facts.box], from: facts.actual, to });
  }
  if (!changes.length) return;
  const carriersExist = changes.every(({ box: [l, t, r, b], from }) =>
    boards.before.slice(t, b + 1).some(row => row.slice(l, r + 1).includes(from)));
  // Official completion does not prove a physical prediction. Only the actual
  // returned animation may supply that comparison; the next level's board may
  // not be substituted for the winning frame.
  const completion = won && carriersExist && changes.every(change => change.from !== change.to)
    ? observedCompletionFrame(boards.frames ?? [], fieldBox, frame =>
      followsBinaryEffect(fieldBox, changes, boards.before, frame)) : undefined;
  if (won && !completion) return;
  const matched = carriersExist && (completion || followsBinaryEffect(facts.fieldBox, changes, boards.before, boards.after));
  if (!matched) return action('match', { subject: noun('return', { of: input(receipt.command, receipt.clickPosition) }),
    object: noun('footprint', { modifier: 'predicted' }), negative: true, tense: 'past' });
  const physical = facts.binary ? fieldChangesClauses(facts, changes, 'past') : changes.map(change => fieldChangeClause(change, 'past'));
  if (completion) physical[0] = action('show', { subject: reference('frame', completion.frameIndex + 1), content: physical[0] });
  return sentences(...physical,
    action('stay', { subject: noun('rest', { of: noun('field') }), state: 'unchanged', tense: 'past' }),
    ...(completion ? [completedLevel(receipt.fromLevel)] : []));
}

export function projectResolutionReasoning(receipt: DirectionalReturn, plan: NativeResolution | null, won: boolean,
  boards?: ObservedBoards & { readonly entry?: NativeRows }): ResolutionReasoning | undefined {
  const legacy = projectLegacyResolutionReasoning(receipt, plan, won, boards);
  const choice = plan?.resolutionEvidence?.choice;
  if (!choice) return legacy;
  const compartment = choice.criterion.startsWith('compartment.') && readCompartmentReturn(receipt.nativeCheck?.observationFacts,
    choice.capturedAt.observationRef, receipt.nativeCheck?.observationRef ?? '');
  const prepared = choice.criterion.startsWith('prepared.') && readPreparedReturn(receipt.nativeCheck?.observationFacts,
    choice.capturedAt.observationRef, receipt.nativeCheck?.observationRef ?? '');
  const routeReturn = choice.criterion.startsWith('route_intervention.') && readObservedRouteReturn(receipt.nativeCheck?.observationFacts,
    choice.capturedAt.observationRef, receipt.nativeCheck?.observationRef);
  const routeFinding = routeReturn ? observedRouteReturnClause(routeReturn) : undefined;
  const inputReturn = choice.criterion.startsWith('input.') && readInputReturn(receipt.nativeCheck?.observationFacts,
    choice.capturedAt.observationRef, receipt.nativeCheck?.observationRef ?? '');
  const inputFinding = inputReturn ? observedInputPatternReturn(inputReturn, choice, receipt, won, boards)
    ?? composeInputReturn(inputReturn, distinguishesTint(choice.clause))
    : framedTrial(choice, receipt.nativeCheck?.observationFacts, receipt.nativeCheck?.observationRef);
  const markedFinding = observedMarkedReturn(choice, receipt, won);
  const carryFinding = observedCarryContact(choice, receipt, won, boards);
  const arrivalFinding = receipt.nativeCheck?.family === plan?.family
    ? observedSharedArrivalReturn(choice, receipt, won, boards) : undefined;
  const materialFinding = observedMaterialReturn(choice, receipt, won, boards);
  const codeFinding = observedCodeReturn(choice, receipt, won, boards);
  const crossing = choice.criterion.startsWith('crossings.') && receipt.nativeCheck?.family === plan?.family
    && readCrossingReturn(receipt.nativeCheck?.observationFacts, choice.capturedAt.observationRef, receipt.nativeCheck?.observationRef ?? '');
  const crossingFinding = crossing && (won
    ? crossing.completion?.level === receipt.fromLevel && !!boards?.frames?.[crossing.completion.frameIndex]
    : !crossing.completion) ? composeCrossingReturn(crossing) : undefined;
  const pole = choice.criterion.startsWith('poles.') && receipt.nativeCheck?.family === plan?.family
    && receipt.nativeCheck?.matched === true && readPoleTurnReturn(receipt.nativeCheck.observationFacts,
      choice.capturedAt.observationRef, receipt.nativeCheck.observationRef ?? '');
  const adjustment = !won && choice.criterion.startsWith('poles.') && receipt.nativeCheck?.family === plan?.family
    && receipt.nativeCheck?.matched === true && receipt.nativeCheck.reason === 'expected_orientation_and_motion_confirmed'
    && receipt.sequence === choice.capturedAt.sequence + 1 && receipt.fromLevel === receipt.toLevel && boards?.frames
    && observedPoleAdjustment(receipt.nativeCheck.observationFacts, choice.capturedAt.observationRef,
      receipt.nativeCheck.observationRef ?? '', boards.frames.length, receipt.command === 6);
  const poleFinding = adjustment || (pole && pole.end === boards?.frames?.length && (won
    ? pole.completion?.level === receipt.fromLevel : !pole.completion) ? composePoleTurnReturn(pole) : undefined);
  const fieldFinding = observedFieldReturn(plan, receipt, won, boards) ?? fieldRepairReturn(receipt, choice, won, boards);
  const completion = won && receipt.nativeCheck?.family === plan?.family
    ? completionReading(choice, receipt, completedLevel(receipt.fromLevel), boards) : undefined;
  const physical = plan?.family === receipt.nativeCheck?.family ? measureChoiceReturn(receipt, choice, won, boards) : undefined;
  // A stationary preview is a statement about the settled board. Keep the
  // intervening animation separate from the measured position of the piece.
  const preview = prepared && prepared.schema === 'sic.preview-return.v1' && prepared.status === 'contradicted' &&
    prepared.actual && prepared.actual.every((n,i)=>n===prepared.from[i]) && !won &&
    receipt.publicResponse?.transient && boards?.frames?.length &&
    JSON.stringify(boards.before)===JSON.stringify(boards.after)
    ? receipt.publicResponse.transient : undefined;
  const preparedFinding = prepared && preview ? sentences(
    action('show',{subject:reference('frame',preview.frame),object:noun('change',{article:'a',modifier:'temporary'}),tense:'past'}),
    action('match',{subject:noun('board',{modifier:'settled'}),object:noun('board',{modifier:'initial'}),tense:'past'}),
    composePreparedReturn(prepared)) : prepared ? composePreparedReturn(prepared) : undefined;
  const observation = measuredObservation(receipt, plan, won, boards);
  const guard=receipt.nativeCheck ? {reason:receipt.nativeCheck.reason ?? null,matched:receipt.nativeCheck.matched ?? null} : undefined;
  const detail = (boards && plan?.family === receipt.nativeCheck?.family ? observedPair(choice,receipt,won,boards.frames?.length??0) : undefined) ?? observedDetailConfirmation(choice,guard,won) ?? observedRelayPose(choice,guard,won) ?? observedReception(choice,guard,won)
    ?? (boards && plan?.family === receipt.nativeCheck?.family ? transportPhysicalReturn(receipt,choice,won,boards) : undefined)
    ?? (boards && plan?.family === receipt.nativeCheck?.family ? displayPhysicalReturn(receipt,choice,won,boards) : undefined)
    ?? (boards && !inputFinding && plan?.family === receipt.nativeCheck?.family ? probeFinding(receipt,choice,won,boards) : undefined)
    ?? routeObservation(receipt,plan,won,boards);
  // A repair with a captured click and footprint must use the bound reader.
  // An invalid bound witness must not fall through to the older pattern proof.
  const boundRepair = choice.criterion === 'field-repair.model-consensus-and-independent-rewrite.v1'
    && ('click' in choice.facts || 'size' in choice.facts || 'stepEffectKnown' in choice.facts);
  const pattern = (boards && plan?.family === receipt.nativeCheck?.family ? interactionFinding(receipt, choice, won, boards) : undefined)
    ?? (boundRepair ? undefined : patternFinding(receipt, plan, won, boards)) ?? indicatorFinding(receipt, plan, won, boards);
  const measured = pattern ?? (compartment ? composeCompartmentReturn(compartment)
    : preparedFinding ?? physical?.clause ?? preparedPhysicalReturn(receipt, choice, won, boards)
      ?? travelReading(choice, receipt, won, boards) ?? inputFinding ?? routeFinding ?? markedFinding
      ?? carryFinding ?? materialFinding ?? codeFinding ?? arrivalFinding ?? crossingFinding ?? poleFinding ?? fieldFinding
      ?? detail ?? completion ?? measuredFinding(receipt, plan, won, boards)
      ?? (boards && plan?.family === receipt.nativeCheck?.family ? physicalResult(receipt, choice, won, boards) : undefined));
  const finding = measured ?? legacy?.finding ?? observedBoardClause(receipt, won);
  return {
    goal: choice.goal ?? legacy?.goal ?? choiceCommandGoal(receipt.command, receipt.clickPosition),
    why: choiceReasonClause(choice), expected: choice.expected ?? legacy?.expected,
    ...(observation ? {observation} : {}),
    ...(physical && finding === physical.clause ? { physicalEvidence: physical.facts } : {}),
    finding, evidenceRef: receipt.nativeCheck?.observationRef ?? choice.capturedAt.observationRef,
    ...(measured ? { findingCoversObservation: true as const } : {}),
    ...(legacy?.decision ? { decision: legacy.decision } : {}),
  };
}

function projectLegacyResolutionReasoning(receipt: DirectionalReturn, plan: NativeResolution | null, won: boolean,
  boards?: { readonly before: NativeRows; readonly after: NativeRows }): ResolutionReasoning | undefined {
  const observed = receipt.nativeCheck, scope = family(observed?.family ?? plan?.family);
  const evidenceRef = observed?.observationRef;
  if (!observed || !evidenceRef?.startsWith(`${receipt.sessionId}:epoch:`)) return;
  if (!scope) {
    const finding = observedBoardClause(receipt, won);
    const view = plan?.viewStrategy ?? receipt.decision?.viewStrategy;
    const information = plan?.informationStrategy ?? receipt.decision?.informationStrategy;
    const command = input(receipt.command, receipt.clickPosition);
    const predictedArea = view?.expectedPixels;
    const alternatives = information?.distinctOutcomes;
    if (finding && predictedArea != null) return {
      goal: check(action('reveal', { subject: command, object: count('pixel', predictedArea, undefined, 'new'), tense: 'can' })),
      finding: observed.viewOutcome?.newPixels != null && !won ? action('reveal', { subject: command,
        object: count('pixel', observed.viewOutcome.newPixels, undefined, 'new'), tense: 'past' }) : finding,
      evidenceRef,
    };
    if (finding && alternatives != null) return {
      goal: action('distinguish', { object: count('prediction', alternatives), instrument: command }),
      finding,
      evidenceRef,
    };
    return;
  }
  const reason = observed.reason ?? '';
  const evidence = plan?.resolutionEvidence;
  const complete = completedLevel(receipt.fromLevel);
  if (observed.experimentReturn) {
    const { goal, why, planned, effect, movingActor, landing, holder } = experimentContext(evidence, plan, observed);
    const result = observed.experimentReturn;
    const comparison = contextFinding(plan, observed);
    const finding = won ? complete : result.reason === 'changed_premise'
      ? action('lose', { subject: noun('transfer', { modifier: 'planned' }), object: preview, tense: 'past' })
      : result.verdict === 'refuted' && comparison ? { ...comparison, negative: true as const }
      : result.verdict === 'refuted' ? unconfirmed(expectedPosition)
      : result.verdict === 'undecided' ? unconfirmed(noun('pattern', { modifier: 'expected' }))
      : effect === 'select_actor' ? action('select', { subject: noun('highlight'), object: movingActor, tense: 'past' })
      : effect === 'check_holding' ? relate('and', action('hold', { subject: holder, object: mark, tense: 'past' }),
        observed.controlHoldingClaim ? remained('open') : action('appear', { subject: passage, state: 'open', tense: 'past' }))
      : effect === 'check_separation' && plan?.reasoningContext?.subjectCount === 0
        ? action('disappear', { subject: noun('pattern', { modifier: 'repeated', plural: true }), tense: 'past' })
      : effect === 'check_transfer' ? checkedLanding
      : effect === 'move_reflector' ? action('move', { subject: reflector, tense: 'past', location: plan?.reasoningContext?.destination && landing })
      : effect === 'move_load' ? action('move', { subject: object, tense: 'past', location: plan?.reasoningContext?.destination && landing })
      : effect === 'check_destinations' ? arrival(noun('actor', { modifier: 'both' }), noun('destination', { modifier: 'marked', plural: true }))
      : arrival(movingActor, landing);
    const selection = effect === 'select_actor' ? selectionReason(plan, receipt) : undefined;
    const motivation = selection && why ? relate('and', why, selection) : why ?? selection
      ?? (plan?.reasoningContext?.destination && evidence?.experiment?.phase === 'preparation'
      ? routeReason(cellSite(plan.reasoningContext.destination), action('prepare', { object: noun('test') })) : actorChoiceReason(plan, receipt));
    return { goal: plannedBy(goal, receipt), why: motivation, expected: plannedBy(planned, receipt), finding, decision: result.stop ? result.verdict === 'supported' ? 'end' : 'revise' : 'continue', evidenceRef };
  }
  if (scope === 'contact') {
    const discovery = plan?.explorationTrial ?? receipt.explorationTrial;
    const actorInk = receipt.manipulation?.actor.color ?? discovery?.pressure?.ink ?? observed.actorMotion?.ink;
    const movingActor = actorInk !== undefined ? noun('actor', { ink: actorInk })
      : receipt.clickPosition ? noun('sprite', { modifier: 'matching' }) : actor;
    const step = discovery?.steps[receipt.explorationStep ?? plan?.nextIndex ?? 0];
    const position = step ? site(step.position[0], step.position[1], 'pixel') : expectedPosition;
    const goal = plannedBy(contactGoal(plan, receipt, reason), receipt);
    const target = plan?.frameContact?.target ?? discovery?.target;
    const place = target && pixelSite(target);
    const why = plan?.frameContact ? action('carry', { subject: noun('sprite', { modifier: 'adjacent' }), object: noun('highlight', { modifier: 'brightest', ink: plan.frameContact.highlight }), location: pixelSite(plan.frameContact.actor) })
      : discovery?.pressure?.role && discovery.pressure.roleRefs.length ? action(discovery.pressure.role, {
        subject: noun('actor', { ink: discovery.pressure.ink }), object, tense: 'can' })
      : discovery?.basis === 'similar_sprite' ? action('match', { subject: noun('sprite', { modifier: 'visible' }), object: noun('spriteShape', { modifier: 'expected' }), location: place })
      : discovery?.alignment?.preview ? action('mark', { subject: preview, object: pixelSite(discovery.alignment.preview) })
      : discovery ? routeReason(pixelSite(discovery.target),
        action('test', { object: noun(discovery.kind === 'test_crossing' ? 'crossing' : 'contact') })) : undefined;
    const contact = reason === 'actor_pattern_at_target_cell' ? receipt.contactDiscoveries?.findings[0]?.meaning : undefined;
    const finding = won ? complete : contact?.kind === 'occupation' ? contactFindingClauses(contact).observed : pressureFinding(reason, discovery?.pressure?.plates ?? 0)
      ?? contactOutcome(receipt, plan, reason, movingActor, position, reason === 'crate_formed_crossing_foothold'
        ? discovery?.objectDestination && pixelSite(discovery.objectDestination) : place, boards);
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
    return { goal: plannedBy(goal, receipt), finding, evidenceRef };
  }
  const context = plan?.reasoningContext;
  const movingActor = noun('actor', { ink: context?.actorInk });
  const landing = context?.destination ? site(context.destination[0] + 1, context.destination[1] + 1) : expectedPosition;
  const access = plan?.resourceAccess;
  const actorStrategies = ['calibrate_actor_action', 'test_observed_object_interaction', 'test_complete_destination_arrangement',
    'reserve_a_resource_for_reachable_access', 'build_the_reserved_crossing', 'test_the_reserved_crossing'];
  if (!access && !context?.transfer && !actorStrategies.includes(context?.strategy ?? '')) return;
  // A route command is the instrument for the selected approach step.
  // It cannot stand in for a later contact command in the plan heading.
  const choice = evidence?.choice;
  const probe = choice?.criterion === 'actors.test_reachable_object_response' ? choice.facts : undefined;
  const to = probe?.to;
  const approach = probe?.contact && probe.index === choice?.capturedAt.stepIndex
    && probe.command === 'ACTION' + receipt.command && typeof probe.index === 'number'
    && typeof probe.planned === 'number' && probe.index + 1 < probe.planned
    && Array.isArray(to) && to.length === 2 && to.every(n => Number.isSafeInteger(n) && n >= 0)
    ? site(to[0] + 1, to[1] + 1) : undefined;
  const goal = receipt.clickPosition ? action('select', { object: movingActor })
    : access?.phase === 'reserve' ? action('reserve', { object, location: pixelSite(access.source) })
    : access?.phase === 'commit' ? action('form', { object: noun('foothold', { article: 'a' }) })
    : access?.phase === 'cross' ? check(action('cross', { subject: movingActor, object: noun('crossing', { modifier: 'planned' }), tense: 'can' }))
    : context?.strategy === 'calibrate_actor_action' ? action('test', { object: noun('command') })
    : context?.strategy === 'test_observed_object_interaction' && approach ? action('reach', { object: approach })
    : context?.strategy === 'test_observed_object_interaction' ? check(action('move', { subject: movingActor, object, tense: 'can' }))
    : context?.transfer ? check(compareLanding)
    : action('reach', { object: destination });
  const why = access ? action('connect', { subject: noun('foothold', { location: pixelSite(access.footing),
    modifier: access.phase === 'cross' ? 'verified' : 'projected' }), object: noun('route'),
    destination: { preposition: 'to', term: noun('region', {
      modifier: access.region === 'upper-right' ? 'upper-right' : 'marked', location: pixelSite(access.landing),
    }) }, tense: access.phase === 'cross' ? 'present' : 'can' })
    : context?.transfer && context.destination ? action('mark', { subject: preview, object: landing })
    : actorChoiceReason(plan, receipt);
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
  return { goal: plannedBy(goal, receipt), why, ...(context?.destination ? { expected: action('reach', { object: landing }) } : {}), finding, evidenceRef };
}
