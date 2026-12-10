import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

const n = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const c = (head: Parameters<typeof count>[0], value: number, modifier?: Parameters<typeof count>[3]) => count(head, value, undefined, modifier);
const and = (...clauses: Clause[]) => clauses.reduce((a, b) => relate('and', a, b));
const pixel = (point: readonly number[]) => site(point[0]! + 1, point[1]! + 1, 'pixel');
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));

export interface SeatedAccessFacts {
  seated: boolean; entersFrame: boolean; probe: boolean; roomIntent: string | null;
  knownRooms: number; reserve: number | null; routeLength: number; refusals: readonly string[];
  contactEvidence: string | null; darkProbe: boolean; target: readonly number[];
  command?: string; origin?: NativePoint; landing?: NativePoint; frame?: NativePoint; contactTarget?: NativePoint;
  contact?: boolean; entry?: NativePoint | null; entryEvidence?: string | null;
  floorOrigin?: 'survey' | 'move' | null; floorEvidence?: string | null;
  openings?: readonly { point: NativePoint; moves: number; evidence: string | null }[];
  freeCapacity?: number | null;
}

export function seatedAccessChoice(facts: SeatedAccessFacts, evidence: readonly string[]) {
  if (!facts.command || !facts.origin || !facts.landing) return legacySeatedAccessChoice(facts, evidence);
  const direction = command(facts.command);
  const piece = noun('piece', { modifier: 'controlled', location: pixel(facts.origin) });
  const landing = noun('tile', { modifier: facts.darkProbe ? 'unmeasured' : 'next', location: pixel(facts.landing) });
  const frame = noun('frame', { modifier: 'matching', ...(facts.frame ? { location: pixel(facts.frame) } : {}) });
  const target = noun(facts.roomIntent === 'survey' || facts.roomIntent === 'release' ? 'light'
    : facts.roomIntent === 'refill' ? 'refill' : facts.roomIntent === 'exit' ? 'exit' : 'control', { location: pixel(facts.target) });
  const why: Clause[] = [];
  let expected: Clause;
  if (facts.seated) {
    why.push(action('advance', { subject: noun('contact', { modifier: 'earlier', with: frame }), object: n('level'), tense: 'past', negative: true }),
      action('test', { subject: direction, object: noun(facts.entersFrame ? 'entry' : 'departure', { of: piece }),
        destination: { preposition: facts.entersFrame ? 'into' : 'from', term: frame } }));
    expected = sentences(check(action(facts.entersFrame ? 'enter' : 'leave', { subject: piece, object: frame })),
      facts.entersFrame ? check(action('complete', { subject: n('level') }))
        : check(action('reach', { subject: piece, object: landing })));
  } else if (facts.roomIntent) {
    if (facts.darkProbe) why.push(action('test', { subject: direction, object: noun('floor', { modifier: 'unmeasured', location: pixel(facts.landing) }),
      purpose: action('prepare', { object: noun('approach', { of: target }) }) }));
    else why.push(action(facts.contact ? 'test' : 'approach', { subject: direction, object: target }));
    const purpose: Record<string, Clause> = {
      survey: action('reveal', { subject: target, object: noun('room', { modifier: 'unmapped' }), tense: 'may' }),
      release: relate('so', action('record', { subject: n('map'), object: pair(n('floor'), n('wall', 'visible')), tense: 'past' }),
        action('free', { subject: noun('release', { of: noun('light') }), object: noun('slot', { of: noun('light') }),
          purpose: action('reveal', { object: noun('room', { modifier: 'next' }) }), tense: 'may' })),
      refill: action('restore', { subject: target, object: noun('reserve', { of: n('move', 'remaining') }), tense: 'may' }),
      open: relate('so', action('need', { subject: noun('route'), object: noun('connection', { modifier: 'closed', of: noun('room', { plural: true }) }) }),
        action('open', { subject: target, object: noun('passage'), purpose: action('preserve', { object: noun('capacity', { of: noun('light') }) }), tense: 'may' })),
      exit: action('test', { subject: noun('contact', { of: target }), object: noun('completion', { modifier: 'official' }), tense: 'can' }),
    };
    if (purpose[facts.roomIntent]) why.push(purpose[facts.roomIntent]!);
    if (!facts.contact) why.push(action('require', { subject: noun('approach', { modifier: 'projected', of: target }), object: c('command', facts.routeLength) }));
    if (facts.entry) why.push(action('enable', { subject: noun('opening', { modifier: 'earlier', location: pixel(facts.entry) }), object: noun('search', { modifier: 'current' }), tense: 'past' }));
    for (const opening of facts.openings?.slice(0, 2) ?? []) why.push(action('reach', { subject: noun('route'),
      object: noun('passage', { modifier: 'open', location: pixel(opening.point) }), destination: { preposition: 'after', term: count('move', opening.moves) } }));
    if (facts.floorOrigin && !facts.darkProbe && !facts.contact) why.push(action('record', {
      subject: noun(facts.floorOrigin === 'survey' ? 'observation' : 'move', { modifier: 'earlier' }), object: noun('floor', { location: pixel(facts.landing) }), tense: 'past' }));
    if (facts.reserve !== null) why.push(action('show', { subject: noun('gauge'), object: c('move', facts.reserve, 'available') }));
    if (facts.darkProbe) why.push(action('rank', { subject: noun('search'), object: noun('step', { modifier: 'farthest' }), state: 'first', destination: { preposition: 'among', term: noun('route', { modifier: 'tied', plural: true }) },
      origin: noun('position', { modifier: 'initial' }) }));
    if (facts.darkProbe) expected = check(relate('or', action('reach', { subject: piece, object: landing }), action('stay', { subject: piece, manner: 'in place' })));
    else if (facts.contact || facts.roomIntent === 'refill' && facts.landing.every((value, i) => value === facts.target[i])) {
      if (facts.roomIntent === 'survey') expected = sentences(check(action('appear', { subject: noun('room', { modifier: 'remote' }) })),
        check(action('use', { subject: target, object: noun('slot', { of: noun('light') }) })));
      else if (facts.roomIntent === 'release') expected = check(action('free', { subject: target, object: noun('slot', { of: noun('light') }) }));
      else if (facts.roomIntent === 'open') expected = sentences(check(action('open', { subject: noun('passage') })),
        check(action('stay', { subject: noun('count', { of: noun('slot', { modifier: 'free', of: noun('light'), plural: true }) }), state: 'unchanged' })));
      else if (facts.roomIntent === 'refill') expected = sentences(check(action('disappear', { subject: target })), check(action('increase', { subject: noun('reserve') })));
      else expected = sentences(check(action('reach', { subject: piece, object: landing })), check(action('complete', { subject: noun('level') })));
    } else expected = check(action('reach', { subject: piece, object: landing }));
  } else {
    if (facts.probe) why.push(action('match', { subject: pair(noun('width', { of: piece }), noun('color', { of: piece })),
      object: pair(noun('width', { of: frame }), noun('color', { of: frame })) }),
      action('test', { subject: direction, object: noun('move', { of: piece }), purpose: action('approach', { object: frame }) }));
    else why.push(action('reach', { subject: noun('route', { modifier: 'shortest' }),
      object: noun('contact', { with: frame, ...(facts.contactTarget ? { location: pixel(facts.contactTarget) } : {}) }),
      destination: { preposition: 'through', term: noun('floor', { modifier: 'visible' }) }, extent: c('move', facts.routeLength), tense: 'may' }),
      action('follow', { subject: direction, object: noun('route', { article: 'this' }) }));
    expected = check(action('reach', { subject: piece, object: landing }));
    if (!facts.probe && facts.routeLength === 1) expected = sentences(expected, check(action('touch', { subject: piece, object: frame })));
  }
  if (facts.refusals.length) why.push(action('move', { subject: termList(...facts.refusals.map(command)), object: piece, tense: 'past', negative: true }),
    action('exclude', { subject: noun('route', { modifier: 'selected' }), object: c('connection', facts.refusals.length, 'refused') }));
  const refs = [...evidence, ...(facts.entryEvidence ? [facts.entryEvidence] : []), ...(facts.floorEvidence ? [facts.floorEvidence] : []),
    ...(facts.openings?.flatMap(opening => opening.evidence ? [opening.evidence] : []) ?? [])];
  return choiceRationale('seated-contact.contact-return-and-access-prerequisites.v1', sentences(...why), { ...facts }, refs, { expected });
}

function legacySeatedAccessChoice(facts: {
  seated: boolean; entersFrame: boolean; probe: boolean; roomIntent: string | null;
  knownRooms: number; reserve: number | null; routeLength: number; refusals: readonly string[];
  contactEvidence: string | null; darkProbe: boolean; target: readonly number[];
}, evidence: readonly string[]) {
  let cause: Clause;
  if (facts.seated) cause = relate('so', action('advance', { subject: n('contact', 'earlier'), object: n('level'), tense: 'past', negative: true }),
    check(action(facts.entersFrame ? 'enter' : 'leave', { subject: n('piece'), object: n('frame', 'matching') })));
  else if (facts.darkProbe) cause = relate('because', check(action('enter', { subject: n('piece'), object: n('cell', 'unmeasured') })),
    action('require', { subject: n('route', 'projected'), object: n('floor', 'unmeasured'),
      purpose: action('reach', { object: n(facts.roomIntent === 'refill' ? 'refill' : facts.roomIntent === 'exit' ? 'exit' : 'control', 'selected') }) }));
  else if (facts.roomIntent === 'release') cause = relate('so', action('record', { subject: n('observation', 'earlier'), object: c('region', facts.knownRooms), tense: 'past' }),
    action('free', { subject: n('release'), object: n('capacity'), tense: 'may', purpose: action('reveal', { object: n('region', 'next') }) }));
  else if (facts.roomIntent === 'survey') cause = relate('so', action('need', { subject: n('route'), object: noun('layout', { of: n('region', 'unmeasured') }) }),
    action('reveal', { subject: n('control', 'selected'), object: n('region', 'remote'), tense: 'may' }));
  else if (facts.roomIntent === 'refill') cause = relate('because', action('restore', { subject: n('object', 'selected'), object: n('budget'), tense: 'may' }),
    action('require', { subject: n('route', 'remaining'), object: n('budget'), extent: c('command', facts.routeLength) }));
  else if (facts.roomIntent === 'open') cause = relate('so', action('require', { subject: n('route'), object: n('connection', 'closed') }),
    action('open', { subject: n('control', 'selected'), object: n('passage'), tense: 'may', purpose: action('preserve', { object: n('capacity') }) }));
  else if (facts.probe) cause = relate('so', action('match', { subject: pair(noun('width', { of: n('piece') }), noun('color', { of: n('piece') })),
    object: pair(noun('width', { of: n('frame') }), noun('color', { of: n('frame') })) }),
    check(action('move', { subject: n('control', 'selected'), object: n('piece'), extent: c('cell', 1) })));
  else cause = action('reach', { subject: n('route', 'shortest'), object: n('contact', 'planned'),
    destination: { preposition: 'through', term: n('floor', 'observed') }, extent: c('command', facts.routeLength) });
  return choiceRationale('seated-contact.contact-return-and-access-prerequisites.v1',
    and(cause, ...(facts.refusals.length ? [action('exclude', { subject: n('route', 'selected'), object: c('connection', facts.refusals.length),
      instrument: n('return', 'earlier') })] : []), ...(facts.darkProbe ? [action('rank', { subject: n('search'), object: n('step', 'farthest'),
      state: 'first', destination: { preposition: 'among', term: n('route', 'same') } })] : [])), facts, evidence);
}

