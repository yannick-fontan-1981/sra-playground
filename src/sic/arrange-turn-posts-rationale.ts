import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

/** Captured by the search branch which selected the layout. */
export interface TurnPostLayoutProof {
  beforeRef: string;
  route: readonly { index: number; point: NativePoint; from: NativePoint; incoming: number; to: NativePoint; outgoing: number }[];
  comparedLayouts: number;
  placementCost: number;
  searchComplete: boolean;
}
export interface TurnPostLaunchModel {
  completed: number;
  pitch: number;
  actorMask: readonly NativePoint[];
  ref: string;
}

/** Explanation mirror of the existing producer's reuse guard, never a control gate. */
export function turnPostReuseFacts(known: TurnPostLaunchModel | null,
  current: { pitch: number; actorMask: readonly NativePoint[] }, completed: number): TurnPostLaunchModel | null {
  if (!known || known.completed !== completed || known.pitch !== current.pitch
    || known.actorMask.length !== current.actorMask.length
    || !known.actorMask.every(([x, y]) => current.actorMask.some(([a, b]) => a === x && b === y))) return null;
  return { completed: known.completed, pitch: known.pitch, actorMask: known.actorMask.map(([x, y]) => [x, y]), ref: known.ref };
}

export interface TurnPostChoiceFacts {
  pitch: number;
  actorMask: readonly NativePoint[];
  completedLevels: number;
  reusedLaunch?: TurnPostLaunchModel | null;
  kind: 'observe' | 'select' | 'place' | 'launch';
  command: number;
  point: NativePoint | null;
  start: NativePoint;
  heading: number;
  marker: number;
  exit: NativeBox;
  exitHeading: number;
  observedLaunch: boolean;
  selected: number | null;
  index: number | null;
  posts: readonly { color: number; quarters: number; point: NativePoint }[];
  layout: readonly NativePoint[] | null;
  proof: TurnPostLayoutProof | null;
  misplaced: readonly number[];
}
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const heading = (value: number) => noun('heading', {
  modifier: (['rightward', 'downward', 'leftward', 'upward'] as const)[value]!,
});
const opening = (facts: TurnPostChoiceFacts) => noun('opening', { location: pixel([
  Math.floor((facts.exit[0] + facts.exit[2] + 1) / 2), Math.floor((facts.exit[1] + facts.exit[3] + 1) / 2),
]) });
const moving = (facts: TurnPostChoiceFacts, located = false) => noun('piece', {
  modifier: 'moving', ink: facts.marker, ...(located ? { location: pixel(facts.start) } : {}),
});
const post = (facts: TurnPostChoiceFacts, index = facts.index!, point = facts.posts[index]!.point) => noun('piece', {
  modifier: 'movable', ink: facts.posts[index]!.color, location: pixel(point),
});
const otherPosts = (facts: TurnPostChoiceFacts) => facts.posts.length >= 5
  ? noun('piece', { modifier: 'other', plural: true, of: noun('layout', { modifier: 'planned' }) })
  : termList(...facts.posts.flatMap((_, index) => index === facts.index ? [] : [post(facts, index)]));

function projectedTurn(facts: TurnPostChoiceFacts): Clause {
  const step = facts.proof?.route.find(step => step.index === facts.index);
  const rotation = count('turn', facts.posts[facts.index!]!.quarters, undefined, 'quarter');
  const location = pixel(facts.layout![facts.index!]!);
  if (!step) return action('require', { subject: noun('route', { modifier: 'planned' }), object: rotation, location });
  const route = facts.proof!.route, ordinal = route.findIndex(candidate => candidate.index === facts.index);
  const preceding = route[ordinal - 1];
  return sentences(action('predict', { subject: noun('model'), content: action('redirect', {
    subject: rotation, object: moving(facts), origin: heading(step.incoming),
    destination: { preposition: 'to', term: heading(step.outgoing) }, location,
  }) }),
  preceding ? action('follow', { subject: noun('turn', { article: 'this' }),
    object: noun('turn', { location: pixel(preceding.point) }), along: noun('route', { modifier: 'planned' }) })
    : action('be', { subject: noun('turn', { article: 'this' }), object: noun('turn', {
      modifier: 'first', of: noun('route', { modifier: 'planned' }),
    }) }),
  ...(ordinal === route.length - 1 ? [action('lead', { subject: noun('turn', { article: 'this' }),
    destination: { preposition: 'toward', term: opening(facts) } })] : []));
}

export function turnPostChoiceRationale(facts: TurnPostChoiceFacts, evidence: readonly string[]) {
  const goal = action('redirect', { object: moving(facts), destination: { preposition: 'through', term: opening(facts) } });
  let why: Clause, expected: Clause;
  if (facts.kind === 'observe') {
    why = sentences(action('be', { subject: noun('effect', { of: input(facts.command) }), state: 'unknown',
      location: moving(facts, true) }),
    action('test', { object: input(facts.command), purpose: action('identify', {
      object: noun('movement', { of: moving(facts) }), destination: { preposition: 'toward', term: opening(facts) },
    }) }));
    expected = sentences(check(action('leave', { subject: moving(facts), object: pixel(facts.start) })),
      ...facts.posts.map((_, index) => check(action('redirect', { subject: post(facts, index), object: moving(facts) }))));
  } else if (facts.kind === 'select') {
    why = sentences(...(facts.selected === null ? [action('prepare', { subject: such('SIC'),
      object: count('placement', facts.misplaced.length, facts.misplaced.length > 1 ? facts.misplaced.length : undefined),
      destination: { preposition: 'before', term: noun('launch') } })] : []), projectedTurn(facts),
      relate('so', action('select', { object: post(facts) }),
        action('move', { subject: such('SIC'), object: such('it'), tense: 'can',
          destination: { preposition: 'to', term: pixel(facts.layout![facts.index!]!) } })));
    expected = sentences(check(action('appear', { subject: noun('mark', { modifier: 'selection', plural: true }),
      destination: { preposition: 'around', term: post(facts) } })),
      check(action('stay', { subject: noun('piece', { modifier: 'movable', plural: true }), manner: 'in place' })));
  } else if (facts.kind === 'place') {
    why = sentences(action('identify', { subject: noun('mark', { modifier: 'selection', plural: true }), object: post(facts) }),
      projectedTurn(facts), action('move', { object: noun('piece', { modifier: 'selected', ink: facts.posts[facts.index!]!.color }),
        destination: { preposition: 'to', term: pixel(facts.point!) } }));
    expected = sentences(check(action('appear', { subject: noun('piece', { modifier: 'selected', ink: facts.posts[facts.index!]!.color }),
        destination: { preposition: 'at', term: pixel(facts.point!) } })),
      check(action('stay', { subject: otherPosts(facts), manner: 'in place' })));
  } else {
    why = sentences(action('match', { subject: noun('position', { modifier: 'visible', plural: true, of: noun('piece', { modifier: 'movable', plural: true }) }),
      object: noun('layout', { modifier: 'planned' }) }),
      action('leave', { subject: noun('route', { modifier: 'projected' }), object: noun('room', { article: undefined }),
        destination: { preposition: 'for', term: moving(facts) } }),
      action('predict', { subject: noun('model'), content: action('reach', { subject: moving(facts), object: opening(facts),
        destination: { preposition: 'with', term: heading(facts.exitHeading) }, tense: 'can' }) }),
      action('use', { object: input(facts.command), purpose: action('test', { object: noun('route', { modifier: 'prepared' }) }) }));
    expected = sentences(check(action('follow', { subject: moving(facts), object: noun('turn', { modifier: 'planned', plural: true }) })),
      check(action('enter', { subject: moving(facts), object: opening(facts), destination: { preposition: 'with', term: heading(facts.exitHeading) } })));
  }
  const reuse = turnPostReuseFacts(facts.reusedLaunch ?? null, facts, facts.completedLevels);
  if (reuse && facts.kind !== 'observe') why = sentences(
    action('test', { subject: noun('launch', { modifier: 'successful', location: reference('level', reuse.completed) }),
      object: pair(noun('shape', { modifier: 'same' }), noun('spacing', { modifier: 'same', of: noun('grid') })), tense: 'past' }),
    action('prepare', { subject: such('SIC'), object: noun('turn', { modifier: 'planned', plural: true }), tense: 'can',
      destination: { preposition: 'without', term: noun('test', { modifier: 'new', article: 'a', of: noun('launch') }) } }),
    why);
  return choiceRationale('turn_posts.' + facts.kind, why, { ...facts }, evidence, { goal, expected });
}

export interface TurnPostReturnFacts {
  schema: 'sic.turn-post-return.v1';
  beforeRef: string;
  afterRef: string;
  choice: TurnPostChoiceFacts;
  confirmed: boolean;
  observed: 'selection' | 'placement' | 'returned_translation' | 'origin_changed' | 'opening_entry' | 'launch_arrangement' | 'unverified';
  frameIndex: number | null;
  displacement: NativePoint | null;
  returnedToStart: boolean;
  selectionMarks: number;
  positions: readonly NativePoint[] | null;
  otherPostsUnchanged: boolean | null;
  remainingPlacements: number | null;
  completedLevel: number | null;
}

/** Family-local candidate for the deferred common renderer integration. */
export function composeTurnPostReturn(result: TurnPostReturnFacts): Clause {
  const facts = result.choice, clauses: Clause[] = [];
  const frame = result.frameIndex === null ? undefined : reference('frame', result.frameIndex + 1);
  if (result.observed === 'selection') {
    clauses.push(action('appear', { subject: count('mark', result.selectionMarks, undefined, 'selection'), tense: 'past',
      destination: { preposition: 'around', term: post(facts) } }));
    if (result.otherPostsUnchanged) clauses.push(action('stay', { subject: noun('piece', { modifier: 'movable', plural: true }), manner: 'in place', tense: 'past' }));
    clauses.push(action('move', { subject: such('SIC'), object: noun('piece', {
      modifier: 'selected', ink: facts.posts[facts.index!]!.color,
    }), tense: 'can', destination: { preposition: 'to', term: pixel(facts.layout![facts.index!]!) } }));
  } else if (result.observed === 'placement') {
    clauses.push(action('move', { subject: post(facts), tense: 'past', destination: { preposition: 'to', term: pixel(facts.point!) } }));
    if (result.otherPostsUnchanged) clauses.push(action('stay', { subject: otherPosts(facts), manner: 'in place', tense: 'past' }));
    if (result.remainingPlacements === 0) clauses.push(action('match', { subject: noun('layout', { modifier: 'visible' }), object: noun('layout', { modifier: 'planned' }) }),
      action('test', { subject: such('SIC'), object: noun('launch'), tense: 'can' }));
    else if (result.remainingPlacements !== null) clauses.push(action('require', { subject: noun('plan'),
      object: count('repositioning', result.remainingPlacements, undefined, 'remaining') }));
  } else if (result.observed === 'returned_translation') {
    const at: NativePoint = [facts.start[0] + result.displacement![0], facts.start[1] + result.displacement![1]];
    clauses.push(action('move', { subject: moving(facts), origin: pixel(facts.start), destination: { preposition: 'to', term: pixel(at) },
      tense: 'past', ...(frame ? { location: frame } : {}) }));
    if (result.returnedToStart) clauses.push(action('return', { subject: moving(facts), destination: { preposition: 'to', term: pixel(facts.start) }, tense: 'past' }));
    clauses.push(action('confirm', { subject: noun('animation'), object: noun('movement', { modifier: 'autonomous' }) }),
      action('remain', { subject: noun('effect', { of: noun('turn', { plural: true }) }), state: 'unconfirmed' }));
  } else if (result.observed === 'origin_changed') {
    clauses.push(action('change', { subject: noun('appearance', { of: moving(facts) }), location: pixel(facts.start), tense: 'past',
      ...(frame ? { destination: { preposition: 'on', term: frame } } : {}) }),
      action('remain', { subject: noun('movement', { of: moving(facts) }), state: 'unconfirmed' }));
  } else if (result.observed === 'opening_entry') {
    clauses.push(action('enter', { subject: moving(facts), object: opening(facts), tense: 'past',
      destination: { preposition: 'with', term: heading(facts.exitHeading) }, ...(frame ? { location: frame } : {}) }));
  } else if (result.observed === 'launch_arrangement') {
    clauses.push(action('match', { subject: noun('layout', { modifier: 'visible' }), object: noun('layout', { modifier: 'planned' }), tense: 'past' }),
      action('remain', { subject: noun('entry', { of: opening(facts) }), state: 'unconfirmed' }));
  } else clauses.push(action('verify', { subject: noun('return'), object: noun('effect', { modifier: 'expected' }), negative: true, tense: 'past' }));
  if (result.completedLevel !== null) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', result.completedLevel), tense: 'past' }));
  else if (!result.confirmed && ['select', 'place', 'launch'].includes(facts.kind)) clauses.push(action('require', {
    subject: noun('return'), object: noun('revision', { of: noun('plan') }),
  }));
  return sentences(...clauses);
}

/** The common integration must bind both ends and reject incomplete evidence. */
export function readTurnPostReturn(value: unknown, beforeRef: string, afterRef: string): TurnPostReturnFacts | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const record = value as TurnPostReturnFacts, facts = record.choice;
  const integer = (n: unknown, minimum = 0): n is number => Number.isInteger(n) && Number(n) >= minimum;
  const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(n => integer(n));
  const signedPoint = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger);
  const scope = (ref: string) => /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
  const earlier = scope(beforeRef), later = scope(afterRef);
  if (record.schema !== 'sic.turn-post-return.v1' || record.beforeRef !== beforeRef || record.afterRef !== afterRef
    || !earlier || !later || earlier[1] !== later[1] || Number(later[2]) < Number(earlier[2])
    || Number(later[2]) > Number(earlier[2]) + 1 || Number(later[3]) <= Number(earlier[3])
    || !facts || typeof facts !== 'object' || !['observe', 'select', 'place', 'launch'].includes(facts.kind)
    || !point(facts.start) || !integer(facts.pitch, 1) || !integer(facts.completedLevels)
    || !Array.isArray(facts.actorMask) || !facts.actorMask.length || !facts.actorMask.every(signedPoint)
    || !integer(facts.marker) || !integer(facts.heading) || facts.heading > 3
    || !integer(facts.exitHeading) || facts.exitHeading > 3
    || !Array.isArray(facts.exit) || facts.exit.length !== 4 || !facts.exit.every(n => integer(n))
    || facts.exit[0] > facts.exit[2] || facts.exit[1] > facts.exit[3]
    || !Array.isArray(facts.posts) || facts.posts.length < 2 || facts.posts.length > 6
    || !facts.posts.every(post => post && integer(post.color) && integer(post.quarters, 1) && post.quarters <= 3 && point(post.point))
    || !(facts.layout === null || Array.isArray(facts.layout) && facts.layout.length === facts.posts.length && facts.layout.every(point))
    || typeof record.confirmed !== 'boolean' || typeof record.returnedToStart !== 'boolean'
    || !(record.frameIndex === null || integer(record.frameIndex))
    || !(record.completedLevel === null || integer(record.completedLevel, 1))
    || !(record.displacement === null || signedPoint(record.displacement))
    || !integer(record.selectionMarks) || record.selectionMarks > 4
    || !(record.remainingPlacements === null || integer(record.remainingPlacements) && record.remainingPlacements <= facts.posts.length)
    || !(record.otherPostsUnchanged === null || typeof record.otherPostsUnchanged === 'boolean')
    || !(record.positions === null || Array.isArray(record.positions) && record.positions.length === facts.posts.length && record.positions.every(point))
    || !['selection', 'placement', 'returned_translation', 'origin_changed', 'opening_entry', 'launch_arrangement', 'unverified'].includes(record.observed)) return;
  const manipulating = facts.kind === 'select' || facts.kind === 'place';
  if (manipulating && (!integer(facts.index) || facts.index >= facts.posts.length || !facts.layout || !point(facts.point))) return;
  if (record.observed === 'selection' && (facts.kind !== 'select' || !record.confirmed || record.selectionMarks < 3)) return;
  if (record.observed === 'placement' && (facts.kind !== 'place' || !record.confirmed || !record.positions
    || !record.positions[facts.index!]!.every((n, axis) => n === facts.point![axis]))) return;
  if (record.observed === 'returned_translation' && (facts.kind !== 'observe' || !record.confirmed || !record.returnedToStart
    || record.frameIndex === null || !record.displacement || record.displacement.every(n => n === 0)
    || !point([facts.start[0] + record.displacement[0], facts.start[1] + record.displacement[1]]))) return;
  if (record.observed === 'origin_changed' && (facts.kind !== 'observe' || record.frameIndex === null || record.displacement !== null)) return;
  if (record.observed === 'opening_entry' && (facts.kind !== 'launch' || !record.confirmed
    || record.frameIndex === null || record.completedLevel === null)) return;
  if (record.observed === 'launch_arrangement' && (facts.kind !== 'launch' || record.frameIndex !== null || !facts.layout)) return;
  if (record.completedLevel !== null && (!record.confirmed || record.completedLevel !== facts.completedLevels + 1)) return;
  if (record.observed === 'selection' && !facts.point!.every((n, axis) => n === facts.posts[facts.index!]!.point[axis])) return;
  if (record.observed === 'placement' && !facts.point!.every((n, axis) => n === facts.layout![facts.index!]![axis])) return;
  if (record.otherPostsUnchanged === true && (!record.positions || !record.positions.every((p, i) =>
    facts.kind === 'place' && i === facts.index || p.every((n, axis) => n === facts.posts[i]!.point[axis])))) return;
  if (record.remainingPlacements !== null && (!record.positions || !facts.layout
    || record.remainingPlacements !== record.positions.filter((p, i) => !p.every((n, axis) => n === facts.layout![i]![axis])).length)) return;
  return record;
}
