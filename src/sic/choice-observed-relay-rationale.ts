import type { NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { RelayRoute, RelayScene, RelayWitness } from './relay-configuration.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, sentences, site, termList, type Clause } from './reasoning-english.ts';

export interface ObservedRelayChoiceFacts {
  readonly strategy: 'identify_relay_control' | 'find_observed_relay_phase' | 'align_relay_with_receiver' | 'launch_configured_relay_route';
  readonly command: NativeCommand;
  readonly slot: number | null;
  readonly linked: boolean;
  readonly selected: number | null;
  readonly phase: string | null;
  readonly direction: number | null;
  readonly currentDirection: number | null;
  readonly chosenTurns: number | null;
  readonly otherTurns: number | null;
  readonly controls: RelayScene['controls'];
  readonly goal: RelayScene['goal'];
  readonly route: RelayRoute;
  readonly bindings: Readonly<Record<number, string>>;
  readonly directions: Readonly<Record<number, number>>;
  readonly bindingRefs: Readonly<Record<number, string>>;
  readonly directionRefs: Readonly<Record<number, string>>;
  readonly calibration: Pick<RelayWitness, 'origin' | 'count' | 'forward' | 'reverse' | 'launch' | 'angles'>;
  readonly phaseDirections: Readonly<Record<string, number | null>>;
}

const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const relay = (point: NativePoint) => noun('relay', { location: at(point) });
const receiver = (point: NativePoint) => noun('receiver', { location: at(point) });
const mod = (value: number, count: number) => ((value % count) + count) % count;

/** A route leg is not a controller slot. Keep the measured slot-to-relay link,
 * the first unfinished route leg and the immediate turn as separate witnesses. */
export function observedRelayDetailRationale(facts: ObservedRelayChoiceFacts, evidence: readonly string[]) {
  const { route, calibration } = facts;
  if (calibration.count < 2 || !Number.isInteger(calibration.count)) return;
  const slots = route.legs.map(leg => {
    const slot = Object.keys(facts.bindings).find(index => facts.bindings[Number(index)] === leg.body.ref);
    return slot === undefined ? null : Number(slot);
  });
  const aligned = route.legs.map((leg, index) => slots[index] !== null && facts.directions[slots[index]!] === leg.direction);
  const nextIndex = aligned.indexOf(false), leg = route.legs[nextIndex];
  const source = noun('source', { location: at(route.source.point) }), goal = receiver(facts.goal.point);
  const routeTerm = noun('route', { modifier: 'planned' });
  const shortest = noun('route', { modifier: 'shortest', with: noun('orientation', { modifier: 'measured', plural: true }) });
  const commandId = Number(facts.command.action_ref.replace('ACTION', ''));
  if (!Number.isSafeInteger(commandId)) return;
  const point = facts.command.action_ref === 'ACTION6' && typeof facts.command.data?.x === 'number' && typeof facts.command.data?.y === 'number'
    ? [facts.command.data.x, facts.command.data.y] as NativePoint : undefined;
  const command = input(commandId, point);
  const clauses: Clause[] = [], checks: Clause[] = [];
  const chain = [route.source.point, ...route.legs.map(item => item.body.point), facts.goal.point];
  if (facts.strategy === 'launch_configured_relay_route') {
    if (nextIndex !== -1 || facts.slot !== null || facts.command.action_ref !== calibration.launch) return;
    clauses.push(route.legs.length
      ? action('match', { subject: count('orientation', route.legs.length, route.legs.length, 'recorded'), object: shortest })
      : action('point', { subject: source, destination: { preposition: 'toward', term: goal } }));
    clauses.push(action('follow', { subject: routeTerm,
      object: noun('sequence', { of: termList(...route.legs.map(item => relay(item.body.point)), goal) }), origin: source }),
    action('test', { subject: command, object: routeTerm, tense: 'can' }));
    checks.push(action('follow', { object: noun('signal'), origin: source, along: routeTerm }),
      check(action('reach', { subject: noun('signal'), object: goal })),
      check(action('change', { subject: goal, object: noun('appearance', { article: 'its' }) })),
      check(action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) })));
  } else {
    const slot = facts.slot, control = slot === null ? undefined : facts.controls[slot];
    if (!leg || slot === null || !control) return;
    const controlTerm = noun('control', { location: at(control.point) }), nextRelay = relay(leg.body.point);
    const nextReceiver = leg.receiver.ref === facts.goal.ref ? goal : relay(leg.receiver.point);
    const receiverOffset = leg.receiver.point.map((value, axis) => {
      const difference = value - leg.body.point[axis]!;
      return Math.abs(difference) <= 1 ? 0 : Math.sign(difference);
    });
    // Qualitative directions retain the useful above/below/left/right cue.
    // Normalized signs never present a pixel offset as a number of board cells.
    const locatedReceiver = noun(leg.receiver.ref === facts.goal.ref ? 'receiver' : 'relay', {
      location: at(leg.receiver.point), relativeTo: { anchor: noun('relay', { article: 'this' }),
        dx: receiverOffset[0]!, dy: receiverOffset[1]!, unit: 'cell' } });
    const previousSlot = facts.selected;
    const previousLegIndex = previousSlot === null ? -1 : route.legs.findIndex(item => item.body.ref === facts.bindings[previousSlot]);
    const previousLeg = route.legs[previousLegIndex];
    const previousControl = previousSlot === null ? undefined : facts.controls[previousSlot];
    const previousBindingRef = previousSlot === null ? undefined : facts.bindingRefs[previousSlot];
    const bound = facts.bindings[slot] !== undefined;
    if (bound && facts.bindings[slot] !== leg.body.ref) return;
    clauses.push(action('require', { subject: shortest, object: count('relay', route.legs.length),
      purpose: action('reach', { object: goal }) }));
    if (nextIndex) clauses.push(action('match', { subject: noun('orientation', { plural: true,
      of: noun('relay', { modifier: 'earlier', plural: true }) }), object: routeTerm }));
    clauses.push(action('redirect', { subject: nextRelay, object: noun('signal'), tense: 'must',
      destination: { preposition: 'to', term: locatedReceiver } }));
    if (facts.strategy === 'identify_relay_control') {
      if (facts.command.action_ref !== 'ACTION6' || !point || point.some((value, index) => value !== control.point[index])) return;
      if (facts.linked) clauses.push(action('connect', { subject: noun('line', { modifier: 'visible' }), object: controlTerm,
        destination: { preposition: 'to', term: nextRelay } }));
      else if (bound) clauses.push(action('identify', { subject: noun('selection', { modifier: 'earlier' }), object: pair(controlTerm, nextRelay), tense: 'past' }));
      else {
        // The previous mapping experiment may have identified a later relay.
        // Name that acquired link before trying the next unmapped controller.
        if (previousLeg && previousControl && previousLegIndex > nextIndex && previousBindingRef
          && evidence.includes(previousBindingRef)) {
          clauses.push(action('identify', { subject: noun('selection', { modifier: 'earlier', evidenceActionRef: previousBindingRef }),
            object: pair(noun('control', { location: at(previousControl.point) }), relay(previousLeg.body.point)), tense: 'past' }),
          action('belong', { subject: relay(previousLeg.body.point), object: noun('stage', { modifier: 'later', of: routeTerm }) }));
        }
        const firstUnmapped = facts.controls.findIndex((_item, index) => !facts.bindings[index]);
        if (slot !== firstUnmapped) return;
        clauses.push(action('remain', { subject: noun('connection', { of: controlTerm }), state: 'unknown' }),
          action('rank', { subject: controlTerm, state: 'first',
            destination: { preposition: 'among', term: noun('control', { modifier: 'unmapped', plural: true }) } }));
      }
      clauses.push(action('identify', { subject: command, object: noun('relay', { modifier: 'selected' }), tense: 'can',
        purpose: action('prepare', { object: noun('rotation', { of: nextRelay }) }) }));
      // The native guard accepts two reciprocal decoration changes when the
      // selected recipient changes. One recipient does not mean one changed body.
      checks.push(previousLeg && previousSlot !== slot
        ? check(action('move', { subject: noun('selection'), origin: relay(previousLeg.body.point),
          destination: { preposition: 'to', term: bound ? nextRelay : noun('relay', { article: 'a', modifier: 'different' }) } }))
        : check(action('change', { subject: bound ? nextRelay : count('relay', 1), object: noun('appearance', { article: 'its' }) })),
        action('identify', { object: noun('relay', { modifier: 'selected' }),
          instrument: noun('appearance', { modifier: 'changed' }) }));
      if (bound) checks.push(check(action('match', { subject: noun('selection', { modifier: 'returned' }), object: nextRelay })));
    } else if (facts.strategy === 'find_observed_relay_phase') {
      if (!bound || facts.selected !== slot || facts.command.action_ref !== calibration.reverse || facts.direction !== null) return;
      // A phase can exist in retained memory without being admissible for the
      // current relay. State the branch's unknown heading, not a global absence.
      clauses.push(action('remain', { subject: noun('orientation', { modifier: 'current', of: nextRelay }), state: 'unknown' }),
      action('reveal', { subject: command, object: noun('orientation', { modifier: 'known', of: nextRelay }), tense: 'may' }));
      checks.push(check(action('change', { subject: controlTerm, object: noun('appearance', { article: 'its' }) })),
        check(action('match', { subject: noun('appearance', { modifier: 'returned', of: controlTerm }), object: noun('orientation', { modifier: 'measured' }) })),
        action('remain', { subject: noun('orientation', { of: nextRelay }), state: 'unknown', tense: 'may' }));
    } else {
      const current = facts.currentDirection, turns = facts.chosenTurns, other = facts.otherTurns;
      const forward = facts.command.action_ref === calibration.forward;
      if (!bound || facts.selected !== slot || current === null || turns === null || other === null
        || turns < 1 || other < turns || turns + other !== calibration.count
        || ![calibration.forward, calibration.reverse].includes(facts.command.action_ref)
        || facts.direction !== mod(current + (forward ? 1 : -1), calibration.count)) return;
      const alternative = input(Number((forward ? calibration.reverse : calibration.forward).replace('ACTION', '')));
      clauses.push(action('require', { subject: command, object: count('turn', turns),
        purpose: action('align', { object: nextRelay, destination: { preposition: 'with', term: nextReceiver } }) }),
      action('require', { subject: alternative, object: count('turn', other),
        purpose: action('align', { object: nextRelay, destination: { preposition: 'with', term: nextReceiver } }) }),
      compareTerms(count('turn', turns), turns === other ? 'equals' : 'is less than', count('turn', other)));
      if (turns === other) clauses.push(action('rank', { subject: noun('search'),
        object: command, state: 'first', destination: { preposition: 'among', term: count('direction', 2, undefined, 'tied') } }));
      clauses.push(action('advance', { subject: noun('press', { article: 'this' }), object: noun('orientation', { of: nextRelay }),
        extent: count('turn', 1), tense: 'should' }));
      checks.push(check(action('match', { subject: noun('orientation', { modifier: 'returned', of: nextRelay }),
        object: noun('orientation', { modifier: 'projected' }) })),
      turns === 1 ? check(action('point', { subject: nextRelay, destination: { preposition: 'toward', term: nextReceiver } }))
        : action('remain', { subject: count('turn', turns - 1, undefined, 'additional'), tense: 'should',
          purpose: action('align', { object: nextRelay, destination: { preposition: 'with', term: nextReceiver } }) }));
    }
  }
  return choiceRationale('relay_detail.' + facts.strategy, sentences(...clauses), { ...facts,
    routeControlSlots: slots, alignedLegs: aligned, nextLegIndex: nextIndex, routePoints: chain }, evidence, {
    goal: action(facts.strategy === 'launch_configured_relay_route' ? 'test' : 'prepare', { object: routeTerm, instrument: command }),
    expected: sentences(...checks),
  });
}
