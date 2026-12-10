import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { calibratedPeriodicContact, createPeriodicContactProjection, periodicContactBox,
  type PeriodicContactMove, type PeriodicContactRoute, type PeriodicPose } from './periodic-contact-route.ts';
import { periodicBodyGeometry } from './periodic-payload-motion.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { ContactDetourChoiceFacts } from './choice-contact-detour-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, sentences, site } from './reasoning-english.ts';

type Switch = { step: number; selected: number; at: NativePoint; click: NativePoint };
type FrontContact = { step: number; command: string; subject: number; stance: NativePoint; from: NativePoint; to: NativePoint };
type RelayConsumer = {
  kind: 'front_contact'; subject: number; from: NativePoint; to: NativePoint; stance: NativePoint;
  approachCommands: number; contactCommands: number; source: number; switches: Switch[];
  contact: FrontContact; reuse: FrontContact;
  extension: { step: number; sourceAt: NativePoint; payload: number; ink: number; from: NativePoint; to: NativePoint;
    goal: NativePoint; phaseBefore: number; phaseAfter: number; period: number; reach: number };
} | {
  kind: 'fit_detour'; subject: number; from: NativePoint; to: NativePoint; target: NativePoint;
  distanceBefore: number; distanceAfter: number; consumerStep: number; remainingCommands: number;
  blocked: { at: NativePoint; terrain: 'separator' | 'obstacle' }[]; passage: NativePoint;
  preservedPayloads: { index: number; ink: number; at: NativePoint; goal: NativePoint }[];
};
export type PeriodicRelayDependency = RelayConsumer & {
  current: { stationaryCarriers: { index: number; at: NativePoint }[];
    stationaryPayloads: { index: number; ink: number; at: NativePoint; placed: boolean }[] };
};
export type PeriodicRelayChoiceFacts = ContactDetourChoiceFacts & { relayDependency?: PeriodicRelayDependency };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const poseKey = (pose: PeriodicPose) => [pose.actor, pose.selected, pose.carriers, pose.payloads, pose.sources, pose.phases];
const plain = (move: PeriodicContactMove) => move.direction[0] !== 'ACTION6' && move.contact === null
  && move.carrierContact === undefined && move.payloadContact === undefined && move.automatic.length === 0;
const distance = ([x, y]: NativePoint, [u, v]: NativePoint) => Math.abs(x - u) + Math.abs(y - v);
const point = (route: PeriodicContactRoute, cell: number): NativePoint => {
  const [x, y] = periodicContactBox(route, cell); return [x, y];
};

/** Check the retained prefix with the planner's full body/phase model. Selection
 * is a public click at the chosen body's center and consumes no rhythm tick.
 * No search, alternate route or single-piece detour guard is involved. */
function verifiedPrefix(route: PeriodicContactRoute, path: readonly PeriodicContactMove[], end: number): Switch[] | undefined {
  const project = createPeriodicContactProjection(route, true), switches: Switch[] = [];
  let before = route.pose;
  for (let index = 0; index <= end; index++) {
    const expected = path[index];
    if (!expected) return;
    let actual: PeriodicContactMove | null;
    if (expected.direction[0] === 'ACTION6') {
      const selected = expected.pose.selected, actor = selected === undefined ? undefined : before.carriers?.[selected];
      if (selected === undefined || actor === undefined || selected === before.selected || !route.carriers?.[selected]
        || expected.direction[1] !== 0 || expected.direction[2] !== 0) return;
      const box = periodicContactBox(route, actor, route.carriers[selected]!.size);
      const click: NativePoint = [Math.floor((box[0] + box[2]) / 2), Math.floor((box[1] + box[3]) / 2)];
      const hits = before.carriers!.flatMap((at, member) => {
        const [l, t, r, b] = periodicContactBox(route, at, route.carriers![member]!.size);
        return click[0] >= l && click[0] <= r && click[1] >= t && click[1] <= b ? [member] : [];
      });
      if (hits.length !== 1 || hits[0] !== selected) return;
      actual = { direction: expected.direction, pose: { ...before, selected, actor }, contact: null, automatic: [] };
      switches.push({ step: index, selected, at: point(route, actor), click });
    } else {
      if (!route.observedControls[expected.direction[0]]) return;
      actual = project(before, expected.direction);
    }
    if (!actual || !same(poseKey(actual.pose), poseKey(expected.pose))
      || actual.contact !== expected.contact || actual.carrierContact !== expected.carrierContact
      || actual.payloadContact !== expected.payloadContact || !same(actual.automatic, expected.automatic)) return;
    before = actual.pose;
  }
  return switches;
}

/** A contact made by the approached piece after an intervening control switch.
 * The moved front must have a second retained contact and a later measured
 * extension that actually moves one payload. Route membership alone is empty. */
function futureFrontContact(route: PeriodicContactRoute, path: readonly PeriodicContactMove[], index: number): RelayConsumer | undefined {
  const before = path[index - 1]?.pose ?? route.pose, move = path[index]!, subject = before.selected!;
  const switchAt = path.findIndex((step, later) => later > index && step.pose.selected !== subject);
  if (switchAt < 0 || path.slice(index, switchAt).some(step => !plain(step))) return;
  const parked = path[switchAt - 1]!.pose.carriers![subject]!;
  const contactAt = path.findIndex((step, later) => later > switchAt && step.pose.selected === subject && step.contact !== null);
  if (contactAt < 0) return;
  const contact = path[contactAt]!, prior = path[contactAt - 1]!.pose, source = contact.contact!;
  if (prior.actor !== parked || prior.sources[source] === contact.pose.sources[source]) return;
  const stance = point(route, parked), from = point(route, before.actor), to = point(route, move.pose.actor);
  if (distance(to, stance) >= distance(from, stance)) return;
  const reuseAt = path.findIndex((step, later) => later > contactAt && step.contact === source);
  if (reuseAt < 0) return;
  const reuse = path[reuseAt]!, reuseBefore = path[reuseAt - 1]!.pose;
  if (reuseBefore.selected === subject || reuseBefore.sources[source] !== contact.pose.sources[source]
    || reuseBefore.sources[source] === reuse.pose.sources[source]
    || path.slice(contactAt, reuseAt).some(step => step.pose.sources[source] !== contact.pose.sources[source])) return;
  const extensionAt = path.findIndex((step, later) => later > reuseAt && step.automatic.includes(source));
  if (extensionAt < 0 || path.slice(reuseAt, extensionAt + 1).some(step => step.pose.sources[source] !== reuse.pose.sources[source])) return;
  const extension = path[extensionAt]!, extensionBefore = path[extensionAt - 1]!.pose;
  if (extension.automatic.length !== 1 || extension.payloadContact !== undefined) return;
  const changed = (extension.pose.payloads ?? []).flatMap((at, payload) => at !== extensionBefore.payloads?.[payload] ? [payload] : []);
  if (changed.length !== 1) return;
  const payload = changed[0]!, rhythm = route.rhythms[source], target = route.payloads?.[payload]?.goal;
  if (target === undefined || !rhythm?.period || !rhythm.reach || extension.pose.phases[source] !== 0
    || distance(point(route, extension.pose.payloads![payload]!), point(route, target))
      >= distance(point(route, extensionBefore.payloads![payload]!), point(route, target))) return;
  const switches = verifiedPrefix(route, path, extensionAt);
  if (!switches || !switches.some(step => step.step > switchAt && step.step < contactAt && step.selected === subject)) return;
  const event = (at: number): FrontContact => {
    const step = path[at]!, previous = path[at - 1]!.pose;
    return { step: at, command: step.direction[0], subject: previous.selected!, stance: point(route, previous.actor),
      from: point(route, previous.sources[source]!), to: point(route, step.pose.sources[source]!) };
  };
  return { kind: 'front_contact', subject, from, to, stance, approachCommands: switchAt - index,
    contactCommands: contactAt - index + 1, source, switches: switches.filter(step => step.step >= index),
    contact: event(contactAt), reuse: event(reuseAt), extension: { step: extensionAt,
      sourceAt: point(route, extensionBefore.sources[source]!), payload, ink: route.payloads![payload]!.ink,
      from: point(route, extensionBefore.payloads![payload]!),
      to: point(route, extension.pose.payloads![payload]!), goal: point(route, target),
      phaseBefore: extensionBefore.phases[source]!, phaseAfter: extension.pose.phases[source]!, period: rhythm.period, reach: rhythm.reach } };
}

/** A multi-body fitting leg with a real matching-opening consumer. A complete
 * terrain cut blocks every monotone approach; the retained leg crosses that cut
 * through a free passage outside the direct rectangle and preserves other bodies. */
function fittingDetour(route: PeriodicContactRoute, path: readonly PeriodicContactMove[], index: number): RelayConsumer | undefined {
  const before = path[index - 1]?.pose ?? route.pose, move = path[index]!, subject = before.selected!;
  const goal = route.carriers![subject]!.goal, from = point(route, before.actor), to = point(route, move.pose.actor), target = point(route, goal);
  const distanceBefore = distance(from, target), distanceAfter = distance(to, target);
  if (distanceAfter <= distanceBefore) return;
  let consumerStep = -1;
  for (let later = index; later < path.length; later++) {
    const step = path[later]!;
    if (!plain(step) || step.pose.selected !== subject || !same(step.pose.sources, before.sources)
      || !same(step.pose.payloads, before.payloads)
      || !step.pose.carriers?.every((at, member) => member === subject || at === before.carriers![member])) return;
    if (step.pose.actor === goal) { consumerStep = later; break; }
  }
  if (consumerStep < 0) return;
  const geometry = periodicBodyGeometry(route), [width] = route.size;
  const xy = (at: number) => [at % width, Math.floor(at / width)];
  const start = xy(before.actor), finish = xy(goal), terrain = geometry.terrain[subject]!;
  for (const axis of [0, 1]) {
    const cross = 1 - axis, low = Math.min(start[cross]!, finish[cross]!), high = Math.max(start[cross]!, finish[cross]!);
    for (let cut = Math.min(start[axis]!, finish[axis]!) + 1; cut < Math.max(start[axis]!, finish[axis]!); cut++) {
      const anchors = Array.from({ length: high - low + 1 }, (_, offset) => axis === 0 ? (low + offset) * width + cut : cut * width + low + offset);
      if (anchors.some(at => terrain[at] === 0)) continue;
      const crossing = path.slice(index, consumerStep + 1).find(step => xy(step.pose.actor)[axis] === cut);
      if (!crossing || terrain[crossing.pose.actor] !== 0
        || xy(crossing.pose.actor)[cross]! >= low && xy(crossing.pose.actor)[cross]! <= high) continue;
      const blockedCells = [...new Set(anchors.flatMap(at => geometry.footprints[subject]![at]!
        .filter(cell => route.field[cell] === 1 || route.field[cell] === 2)))];
      if (!blockedCells.length || !verifiedPrefix(route, path, consumerStep)) return;
      return { kind: 'fit_detour', subject, from, to, target, distanceBefore, distanceAfter, consumerStep,
        remainingCommands: consumerStep - index + 1, blocked: blockedCells.map(cell => ({ at: point(route, cell),
          terrain: route.field[cell] === 1 ? 'separator' : 'obstacle' })), passage: point(route, crossing.pose.actor),
        preservedPayloads: (route.payloads ?? []).flatMap((payload, member) => before.payloads?.[member] === payload.goal
          ? [{ index: member, ink: payload.ink, at: point(route, payload.goal), goal: point(route, payload.goal) }] : []) };
    }
  }
}

export function periodicRelayDependency(route: PeriodicContactRoute, path: readonly PeriodicContactMove[], index: number): PeriodicRelayDependency | undefined {
  const before = path[index - 1]?.pose ?? route.pose, move = path[index];
  if (!route.carriers?.length || !calibratedPeriodicContact(route) || !move || !plain(move)
    || before.selected === undefined || before.selected !== move.pose.selected || before.actor === move.pose.actor
    || !before.carriers || before.carriers[before.selected] !== before.actor) return;
  const consumer = futureFrontContact(route, path, index) ?? fittingDetour(route, path, index);
  if (!consumer) return;
  return { ...consumer, current: {
    stationaryCarriers: before.carriers.flatMap((at, member) => member !== before.selected && at === move.pose.carriers?.[member]
      ? [{ index: member, at: point(route, at) }] : []),
    stationaryPayloads: (route.payloads ?? []).flatMap((payload, member) => before.payloads?.[member] === move.pose.payloads?.[member]
      && before.payloads?.[member] !== undefined ? [{ index: member, ink: payload.ink,
        at: point(route, before.payloads[member]!), placed: before.payloads[member] === payload.goal }] : []),
  } };
}

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
/** Lot-owned English for the certified consumer, using the existing grammar. */
export function periodicRelayChoiceRationale(facts: PeriodicRelayChoiceFacts, evidence: readonly string[]) {
  const proof = facts.relayDependency;
  if (!proof || facts.kind !== 'periodic' || !facts.timed || facts.selecting || facts.contact || facts.automatic) return;
  const piece = noun('piece', { modifier: 'controlled' });
  const movement = action('move', { subject: noun('approach', { modifier: 'projected' }), object: piece,
    origin: pixel(proof.from), destination: { preposition: 'to', term: pixel(proof.to) } });
  const clause = proof.kind === 'front_contact' ? sentences(
    movement,
    action('reach', { subject: noun('approach'), object: noun('position', { of: noun('contact'), location: pixel(proof.stance) }),
      destination: { preposition: 'after', term: count('command', proof.approachCommands) }, tense: 'can' }),
    action('select', { subject: noun('route'), object: noun('piece', { modifier: 'other', location: pixel(proof.switches[0]!.at) }),
      destination: { preposition: 'after', term: noun('approach') } }),
    action('return', { subject: noun('selection', { modifier: 'later' }), object: noun('control', { article: undefined }),
      destination: { preposition: 'to', term: noun('piece', { location: pixel(proof.stance) }) } }),
    action('move', { subject: commandTerm(proof.contact.command), object: noun('front', { modifier: 'moving' }),
      origin: pixel(proof.contact.from), destination: { preposition: 'to', term: pixel(proof.contact.to) }, tense: 'can' }),
    action('move', { subject: noun('contact', { modifier: 'later', location: pixel(proof.reuse.stance) }),
      object: noun('front', { modifier: 'same' }), origin: pixel(proof.reuse.from), destination: { preposition: 'to', term: pixel(proof.reuse.to) }, tense: 'can' }),
    action('carry', { subject: noun('extension', { modifier: 'measured', of: noun('front', { location: pixel(proof.extension.sourceAt) }) }),
      object: noun('piece', { ink: proof.extension.ink }), origin: pixel(proof.extension.from),
      destination: { preposition: 'to', term: pixel(proof.extension.to) }, tense: 'can',
      purpose: action(same(proof.extension.to, proof.extension.goal) ? 'reach' : 'approach', {
        object: noun('opening', { modifier: 'matching', location: pixel(proof.extension.goal) }) }) }),
  ) : sentences(
    ...proof.blocked.map(block => action('block', { subject: noun(block.terrain, { location: pixel(block.at) }),
      object: noun('approach', { modifier: 'direct' }), destination: { preposition: 'to', term: noun('opening', { modifier: 'matching', location: pixel(proof.target) }) } })),
    movement,
    action('use', { subject: noun('route', { modifier: 'retained' }), object: noun('passage', { location: pixel(proof.passage) }),
      purpose: action('reach', { object: noun('opening', { modifier: 'matching', location: pixel(proof.target) }),
        destination: { preposition: 'after', term: count('command', proof.remainingCommands) } }) }),
    ...proof.preservedPayloads.map(payload => action('stay', { subject: noun('piece', { ink: payload.ink, location: pixel(payload.at) }),
      destination: { preposition: 'in', term: noun('opening', { modifier: 'matching' }) } })),
  );
  const expected = sentences(
    check(action('move', { subject: piece, origin: pixel(proof.from), destination: { preposition: 'to', term: pixel(proof.to) } }), 'that'),
    ...proof.current.stationaryCarriers.map(carrier => check(action('stay', { subject: noun('piece', { modifier: 'other' }),
      destination: { preposition: 'at', term: pixel(carrier.at) } }), 'that')),
    ...proof.current.stationaryPayloads.map(payload => check(action('stay', { subject: noun('piece', { ink: payload.ink }),
      destination: payload.placed ? { preposition: 'in', term: noun('opening', { modifier: 'matching', location: pixel(payload.at) }) }
        : { preposition: 'at', term: pixel(payload.at) } }), 'that')),
  );
  return choiceRationale('contacts.' + (proof.kind === 'front_contact' ? 'approach_future_front_contact' : 'detour_to_carrier_opening'),
    clause, { ...facts }, evidence, { expected });
}
