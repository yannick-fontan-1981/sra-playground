import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, reference, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type ReplayProjection = {
  peers: readonly { at: NativePoint; holding: boolean; contributesNow?: boolean }[];
  due: readonly { pixel: NativePoint; before: number; after: number }[];
  preparedLanding?: { pixel: NativePoint; before: number; after: number };
};
export interface ReplayChoiceFacts {
  targetDecision?: import('./recording-targets.ts').TargetDecision;
  kind: 'recorded' | 'legacy'; intention: 'commit' | 'move' | 'probe' | 'replay'; input: string;
  pendingPulse?: { tick: number; ref: string } | null; changed: number; pendingFirst?: NativePoint;
  pulseProbe?: boolean; shiftBlock?: NativePoint;
  crossing?: { entry?: NativePoint; position?: NativePoint }; crossingTick?: number; crossingDelay?: number;
  pulse?: { tick: number; ref: string }; entering?: boolean; linkedContact?: NativePoint; linkedFrames?: readonly NativePoint[];
  support?: { index: number; tick: number; atStep: number; timedShift: boolean; ref?: string; contact?: NativePoint; landing?: NativePoint };
  contactChoice?: { reachable: number; moves: number; alternative?: number; considered?: number };
  remaining: number; current: NativePoint; expected: NativePoint | null; destination: NativePoint; route: unknown; history: unknown;
  restored?: boolean; reversible?: boolean; replaying?: boolean; completed?: boolean; untested?: readonly string[];
  projection?: ReplayProjection; node?: { position: NativePoint; peer_support: readonly NativePoint[] } | null;
  controls?: Readonly<Record<string, NativePoint>>; candidates?: unknown; retained?: boolean;
  replayTick?: number; recordedCount?: number; start?: NativePoint; proposed?: NativePoint; receiver?: NativePoint;
  lastTransfer?: { entrance: NativePoint; arrival: NativePoint; ref: string };
  firstMove?: { tested: readonly string[]; first?: string; moves?: number };
  legacyPeer?: NativePoint; legacyOpening?: NativePoint;
}
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const equal = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const all = (clauses: readonly Clause[]) => clauses.slice(1).reduce((a, b) => relate('and', a, b), clauses[0]!);

/** Uses the selected route, timed contribution projection and retained returns.
 * No text or result from the command being explained enters this producer. */
export function replayChoiceRationale(facts: ReplayChoiceFacts, evidence: readonly string[]) {
  const controlled = noun('piece', { modifier: 'controlled' });
  const at = (head: 'contact' | 'frame' | 'obstruction' | 'destination', point?: NativePoint, modifier?: 'marked' | 'remote') =>
    noun(head, { ...(modifier ? { modifier } : {}), ...(point ? { location: pixel(point) } : {}) });
  const contact = at('contact', facts.node?.position ?? facts.destination);
  const remote = at('obstruction', facts.node?.peer_support[0], 'remote');
  const destination = facts.kind === 'recorded' && !facts.node || facts.replaying
    ? at('destination', facts.destination, 'marked') : contact;
  const landing = facts.expected ? action('reach', { subject: controlled, object: pixel(facts.expected) }) : undefined;
  const approach = facts.expected && !equal(facts.expected, facts.destination);
  const route = action('require', { subject: noun('route'), object: count('move', facts.remaining),
    purpose: action('reach', { object: destination }) });
  const clauses: Clause[] = [];
  const checks: Clause[] = [];
  let criterion: string;

  if (facts.intention === 'commit') {
    criterion = facts.pendingPulse ? 'replay.record_timed_signal' : 'replay.record_sustained_contact';
    clauses.push(facts.pendingPulse
      ? action('produce', { subject: contact, object: noun('signal'), tense: 'past', location: reference('step', facts.pendingPulse.tick) })
      : action('change', { subject: contact, object: count('pixel', facts.changed, undefined, 'remote'), tense: 'past' }),
      action('preserve', { subject: noun('recording'), object: noun(facts.pendingPulse ? 'timing' : 'contact'),
        purpose: action('supply', { object: noun('access', { of: noun('piece', { modifier: 'next' }) }) }) }));
    if (!facts.pendingPulse && facts.pendingFirst) clauses.push(action('include', {
      subject: noun('region', { modifier: 'changed' }), object: pixel(facts.pendingFirst) }));
    if (!facts.pendingPulse) clauses.push(relate('while',
      action('hold', { subject: noun('piece', { modifier: 'recorded' }), object: contact, tense: 'can' }),
      action('move', { subject: controlled, destination: { preposition: 'toward', term: at('destination', facts.receiver, 'marked') } })));
    if (landing) checks.push(landing);
    if (facts.recordedCount !== undefined) checks.push(action('show', { subject: noun('board'), object: count('route', facts.recordedCount + 1, undefined, 'recorded') }));
  } else if (facts.intention === 'replay') {
    criterion = 'replay.test_remaining_control_after_reversible_effect';
    clauses.push(action('open', { subject: contact, object: remote, tense: 'past' }),
      action('restore', { subject: noun('departure'), object: remote, tense: 'past' }),
      action('repeat', { subject: noun('return'), object: noun('opening'), tense: 'past' }),
      check(action('repeat', { subject: command(facts.input), object: noun('route', { modifier: 'earlier' }), tense: 'may' })));
    if (facts.start) checks.push(action('return', { subject: controlled, destination: { preposition: 'to', term: pixel(facts.start) } }));
    checks.push(action('follow', { subject: noun('piece', { modifier: 'second' }), object: noun('route', { modifier: 'earlier' }) }));
  } else if (facts.intention === 'probe') {
    criterion = 'replay.measure_first_untried_control';
    clauses.push(action('require', { subject: noun('test', { modifier: 'next' }), object: noun('movement', {
      of: noun('piece', { modifier: 'controlled', location: pixel(facts.current) }) }),
      destination: { preposition: 'to', term: pixel(facts.proposed ?? facts.destination) } }),
    action('rank', { subject: command(facts.input), state: 'first',
      destination: { preposition: 'among', term: count('command', facts.untested?.length ?? 0, undefined, 'untested') },
      location: pixel(facts.current), purpose: action('measure', { object: noun('movement') }) }));
    checks.push(action('move', { subject: controlled, manner: 'one cell' }));
    if (facts.changed && !facts.restored && facts.node && equal(facts.current, facts.node.position)) checks.push(relate('if',
      action('restore', { subject: remote, object: noun('appearance', { modifier: 'earlier' }) }),
      action('leave', { subject: controlled, object: contact })));
  } else if (facts.crossing?.entry && !facts.pulseProbe && !facts.shiftBlock) {
    criterion = facts.entering ? 'replay.enter_during_signal' : 'replay.prepare_timed_crossing';
    const source = facts.pulse ? noun('animation', { modifier: 'earlier', evidenceActionRef: facts.pulse.ref }) : noun('route', { modifier: 'recorded' });
    clauses.push(action(facts.pulse ? 'show' : 'predict', { subject: source, object: noun('signal', {
      ...(facts.linkedContact ? { location: pixel(facts.linkedContact) } : {}) }), ...(facts.pulse ? { tense: 'past' as const } : {}),
      location: reference('step', facts.crossingTick ?? 0) }),
      action('enter', { object: at('frame', facts.crossing.entry), location: reference('step', facts.crossingTick ?? 0),
        purpose: action('test', { object: noun('arrival', { ...(facts.crossing.position ? { location: pixel(facts.crossing.position) } : {}) }) }) }));
    if (!facts.entering && landing) clauses.push(action('use', { subject: noun('approach'), object: pixel(facts.expected!),
      purpose: action('synchronize', { object: noun('entry'), destination: { preposition: 'with', term: noun('signal') } }) }));
    if (facts.entering) checks.push(action('appear', { subject: noun('signal'),
      ...(facts.linkedFrames?.length ? { destination: { preposition: 'between' as const, term: termList(...facts.linkedFrames.map(point => at('frame', point))) } } : {}) }));
    if (landing) checks.push(landing);
  } else if (facts.pulseProbe || facts.shiftBlock) {
    criterion = facts.pulseProbe ? 'replay.test_visible_signal_connection' : 'replay.test_linked_obstruction_shift';
    const connected = facts.pulseProbe
      ? facts.linkedFrames?.length ? termList(...facts.linkedFrames.map(point => at('frame', point))) : noun('frame', { modifier: 'both', plural: true })
      : at('obstruction', facts.shiftBlock);
    clauses.push(action('connect', { subject: noun('shape', { modifier: 'visible' }), object: pair(contact, connected) }),
      action('reach', { object: contact, purpose: action('test', { object: noun(facts.pulseProbe ? 'signal' : 'displacement', { of: connected }) }) }));
    if (approach && landing) checks.push(landing);
    else checks.push(facts.pulseProbe ? action('show', { subject: noun('animation'), object: noun('signal'), destination: { preposition: 'between', term: connected } })
      : relate('and', action('move', { subject: connected }), action('open', { subject: noun('footprint', { modifier: 'earlier', of: connected }) })));
  } else if (facts.kind === 'legacy' && facts.changed && !facts.replaying) {
    criterion = facts.restored ? 'replay.retest_contact_after_restoration' : 'replay.leave_contact_to_test_persistence';
    clauses.push(facts.restored ? relate('so', action('restore', { subject: noun('departure'), object: remote, tense: 'past' }),
      check(action('repeat', { subject: contact, object: noun('opening'), tense: 'may' })))
      : relate('so', action('change', { subject: contact, object: count('pixel', facts.changed, undefined, 'remote'), tense: 'past' }),
        action('distinguish', { subject: noun('departure'), object: pair(noun('effect', { modifier: 'temporary' }), noun('effect', { modifier: 'permanent' })), tense: 'can' })));
    if (landing) checks.push(landing);
    checks.push(action(facts.restored ? 'open' : 'restore', { subject: remote,
      ...(facts.restored ? {} : { object: noun('appearance', { modifier: 'earlier' }) }) }));
  } else {
    const choice = facts.contactChoice;
    criterion = facts.lastTransfer && !facts.node ? 'replay.continue_from_observed_crossing'
      : facts.kind === 'recorded' && !facts.node ? 'replay.reach_destination_with_recorded_contacts'
      : choice?.reachable === 1 ? 'replay.only_reachable_contact'
      : choice?.alternative === choice?.moves && !!choice ? 'replay.first_equally_short_contact'
      : choice?.alternative !== undefined ? 'replay.shorter_contact_route'
      : facts.completed ? 'replay.continue_after_held_contact' : 'replay.approach_linked_contact';
    if (facts.lastTransfer && !facts.node) clauses.push(
      action('show', { subject: noun('animation', { modifier: 'earlier', evidenceActionRef: facts.lastTransfer.ref }), object: noun('signal', { of: noun('crossing') }), tense: 'past' }),
      action('show', { subject: noun('board', { modifier: 'settled' }), object: noun('piece', { location: pixel(facts.lastTransfer.arrival) }),
        destination: { preposition: 'after', term: noun('entry', { location: pixel(facts.lastTransfer.entrance) }) }, tense: 'past' }));
    if (choice?.reachable === 1) clauses.push(action('have', { subject: count('contact', 1, choice.considered ?? choice.reachable), object: noun('route', { modifier: 'available' }) }));
    else if (choice?.alternative !== undefined && facts.remaining === choice.moves) clauses.push(
      compareTerms(count('move', choice.moves), choice.alternative === choice.moves ? 'equals' : 'is less than', count('move', choice.alternative)),
      action('rank', { subject: contact, state: 'first', instrument: noun('order', { of: noun('search') }) }));
    if (facts.replaying || facts.kind === 'recorded' && !facts.node) clauses.push(route);
    else clauses.push(route, action('reach', { object: contact,
      purpose: action('test', { object: noun('change', { of: remote }) }) }));
    if (landing) checks.push(landing);
    if (facts.node && facts.expected && equal(facts.expected, facts.destination) && facts.node.peer_support.length) checks.push(
      action('change', { subject: remote, destination: { preposition: 'after', term: noun('contact') } }));
  }

  if (facts.intention === 'move') {
    const support = facts.support;
    if (support) clauses.push(relate('so',
      action('reveal', { subject: noun(support.timedShift ? 'shift' : 'contact', {
        modifier: 'recorded', ...(!support.timedShift && support.contact ? { location: pixel(support.contact) } : {}) }), object: noun('floor'),
        location: reference('step', support.atStep), tense: 'may' }),
      action('require', { subject: noun('landing', { modifier: 'planned', ...(support.landing ? { location: pixel(support.landing) } : {}) }),
        object: noun('floor'), location: reference('step', support.tick) })));
    const peers = facts.projection?.peers.filter(peer => !facts.expected || !equal(peer.at, facts.expected)) ?? [];
    const peerStates = peers.map(peer => peer.holding
      ? action('hold', { subject: noun('piece', { modifier: 'recorded' }), object: at('contact', peer.at) })
      : action('reach', { subject: noun('piece', { modifier: 'recorded' }), object: pixel(peer.at) }));
    if (facts.legacyPeer) peerStates.push(facts.completed
      ? action('hold', { subject: noun('piece', { modifier: 'recorded' }), object: at('contact', facts.legacyPeer) })
      : action('reach', { subject: noun('piece', { modifier: 'recorded' }), object: pixel(facts.legacyPeer) }));
    if (peerStates.length) {
      clauses.push(action('predict', { subject: noun('recording'), content: all(peerStates),
        ...(facts.replayTick !== undefined ? { location: reference('step', facts.replayTick) } : {}) }));
      checks.push(...peerStates);
    }
    const overlap = facts.projection?.peers.filter(peer => facts.expected && equal(peer.at, facts.expected)).length ?? 0;
    if (overlap) clauses.push(action('predict', { subject: count('route', overlap, undefined, 'recorded'),
      content: action('reach', { subject: noun('piece', { modifier: 'recorded' }), object: pixel(facts.expected!) }),
      ...(facts.replayTick !== undefined ? { location: reference('step', facts.replayTick) } : {}) }));
    const due = facts.projection?.due ?? [];
    if (due.length) checks.push(action('change', { subject: count('pixel', due.length, undefined, 'exposed') }),
      action('include', { subject: noun('region', { modifier: 'changed' }), object: pixel(due[0]!.pixel) }));
    const floor = facts.projection?.preparedLanding?.pixel ?? facts.legacyOpening;
    if (floor && !support) clauses.push(action('require', { subject: noun('landing', { modifier: 'next' }),
      object: noun('floor', { modifier: 'prepared', location: pixel(floor) }) }));
    const vector = facts.controls?.[facts.input];
    if (!peerStates.length && !floor && vector && facts.expected
      && equal([facts.current[0] + vector[0], facts.current[1] + vector[1]], facts.expected)) clauses.push(
      action('move', { subject: noun('movement', { modifier: 'measured', of: command(facts.input) }), object: controlled,
        origin: pixel(facts.current), destination: { preposition: 'to', term: pixel(facts.expected) } }));
    const first = facts.firstMove;
    if (first?.first && first.moves !== undefined) clauses.push(relate(first.moves === facts.remaining ? 'while' : 'and',
      action('begin', { subject: command(facts.input), object: noun('route', { of: count('move', facts.remaining) }) }),
      action('begin', { subject: command(first.first), object: noun('route', { of: count('move', first.moves) }) })),
      ...(first.moves === facts.remaining ? [action('rank', { subject: noun('order', { of: noun('search') }), object: command(facts.input), state: 'first' })] : []));
    else if (first?.tested.length) clauses.push(action('find', { subject: noun('search'), object: noun('route'), negative: true,
      destination: { preposition: 'with', term: noun('move', { modifier: 'first', of: termList(...first.tested.map(command)) }) } }));
  }
  const expected = checks.length ? check(all(checks)) : undefined;
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence, {
    goal: action('reach', { object: destination }),
    ...(expected ? { expected: facts.intention === 'probe'
      ? sentences(expected, action('identify', { object: noun('direction', { of: noun('movement') }) })) : expected } : {}),
  });
}
