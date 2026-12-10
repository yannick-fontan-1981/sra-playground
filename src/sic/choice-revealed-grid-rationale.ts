import type { GridChoiceFacts } from './choice-navigation-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Point = readonly [number, number];
export interface RevealedGridChoiceFacts extends GridChoiceFacts {
  readonly exit: Point;
  readonly entry: Point;
  readonly targetKnown: boolean;
  readonly entryKnown: boolean;
  readonly stepIndex: number;
  readonly remainingRoute: readonly { readonly target: Point; readonly known: boolean; readonly cost?: number }[] | null;
  readonly remainingUnknown: number;
  readonly reserveSites: readonly Point[];
  readonly markerDirection: Point | null;
  readonly holdingWall: Point | null;
  readonly obstacles: readonly Point[];
  readonly nextHazards: readonly Point[];
  readonly destinationClosed: boolean;
  readonly pulseContext: null | { readonly crossed: number; readonly nearbyScans: number; readonly unknownNextFive: number;
    readonly atRecordedRisk: boolean; readonly currentThreatened: boolean };
  readonly remainingHold: number | null;
}
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const at = (p: Point) => site(p[0] + 1, p[1] + 1);
const px = (p: Point) => site(p[0] + 1, p[1] + 1, 'pixel');
const gap = (a: Point, b: Point) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const cmd = (ref: string) => input(Number(ref.replace('ACTION', '')));

/** Explain only the selected family decision. A remaining route is the suffix
 * after earlier committed steps, not the original path's stale unknown count. */
export function revealedGridChoiceRationale(f: RevealedGridChoiceFacts, evidence: readonly string[]) {
  if (!['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'].includes(f.command)
    || !Number.isSafeInteger(f.charges) || f.charges < 0 || f.remainingUnknown < 0
    || f.remainingRoute && f.remainingUnknown !== f.remainingRoute.filter(step => !step.known).length
    || f.kind === 'move' && !f.uncertain && !f.targetKnown
    || f.kind === 'pulse' && f.charges === 0 || f.hold && !evidence.includes(f.hold.proof)) return;
  const command = cmd(f.command), piece = noun('piece', { modifier: 'controlled' });
  const destination = noun(same(f.destination, f.exit) ? 'exit' : 'passage', { modifier: 'marked', location: at(f.destination) });
  const entrance = noun('cell', { location: at(f.entry) });
  const target = noun('cell', { location: at(f.target) });
  const reserve = noun('reserve', { of: noun('pulse', { plural: true }),
    ...(f.reserveSites[0] ? { location: px(f.reserveSites[0]) } : {}) });
  const clauses: Clause[] = [], checks: Clause[] = [];
  const exitNext = f.kind === 'move' && same(f.target, f.exit) && !f.uncertain && f.targetKnown;
  let criterion = 'grid_detail.' + f.branch;
  if (exitNext) {
    criterion = 'grid_detail.reach_next_measured_exit';
    clauses.push(action('be', { subject: destination, object: noun('tile', { modifier: 'next', of: noun('route', { modifier: 'measured' }) }) }),
      action('reach', { subject: command, object: destination, tense: 'can', origin: at(f.from) }));
    checks.push(check(action('occupy', { subject: piece, object: destination })),
      check(action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) })));
  } else if (f.kind === 'pulse') {
    if (f.blocked) clauses.push(action('block', { subject: noun('passage', { modifier: 'closed', location: at(f.entry) }),
      object: noun('approach', { of: destination }) }));
    else if (f.marker) clauses.push(action('lack', { subject: noun('landing', { of: noun('mark', { modifier: 'directional', location: at(f.marker) }) }),
      object: noun('measurement') }));
    else if (!f.entryKnown) clauses.push(action('remain', { subject: noun('entry', { of: entrance }), state: 'unconfirmed',
      destination: { preposition: 'on', term: noun('route', { of: destination }) } }));
    else clauses.push(action('lack', { subject: noun('layout', { modifier: 'nearby', of: piece }),
      object: noun('scan', { article: 'a', modifier: 'recorded' }) }));
    clauses.push(action('have', { subject: reserve, object: count('pulse', f.charges) }),
      action(f.blocked ? 'open' : 'reveal', { subject: command, tense: 'can',
        object: f.blocked ? noun('passage', { modifier: 'closed', location: at(f.entry) }) : noun('layout', { modifier: 'nearby', of: noun('piece', { location: at(f.from) }) }),
        purpose: action('prepare', { object: noun('entry', { of: entrance }) }) }));
    checks.push(check(action(f.blocked ? 'open' : 'reveal', { subject: command,
      object: f.blocked ? noun('passage', { location: at(f.entry) }) : noun('cell', { modifier: 'nearby', plural: true, of: noun('piece', { location: at(f.from) }) }) })),
      action('count', { object: noun('pulse', { modifier: 'remaining', plural: true }), destination: { preposition: 'in', term: reserve } }));
  } else if (f.kind === 'wait') {
    clauses.push(f.blocked ? action('block', { subject: noun('passage', { modifier: 'closed', location: at(f.entry) }), object: noun('crossing', { modifier: 'next' }) })
      : action('threaten', { subject: noun('obstacle', { modifier: f.predictedDanger || f.branch === 'wait_predicted_hazard' ? 'projected' : 'moving' }),
        object: noun('crossing', { modifier: 'next', location: at(f.target) }) }));
    if (f.holdingWall) clauses.push(action('point', { subject: noun('direction', { of: command }),
      destination: { preposition: 'toward', term: noun('wall', { modifier: 'known', location: at(f.holdingWall) }) } }),
      action('preserve', { subject: command, tense: 'should', object: pair(noun('position', { of: piece, location: at(f.from) }), reserve),
        purpose: action('compare', { object: noun('position', { modifier: 'next', of: noun('obstacle', { modifier: 'moving' }) }) }) }));
    else clauses.push(action('test', { subject: command, object: noun('position', { modifier: 'next', of: noun('obstacle', { modifier: 'moving' }) }),
      purpose: action('prepare', { object: noun('crossing', { location: at(f.target) }) }) }));
    if (f.charges === 0) clauses.push(action('have', { subject: reserve, object: count('pulse', 0) }));
    if (f.branch === 'wait_predicted_hazard') clauses.push(action('threaten', { subject: noun('obstacle', { modifier: 'projected' }),
      object: noun('position', { modifier: 'current', location: at(f.from) }), negative: true }));
    if (f.hold) clauses.push(action('preserve', { subject: command, object: noun('position', { of: piece }), tense: 'past' }),
      action('have', { subject: noun('motion', { modifier: 'observed', of: noun('obstacle') }), object: noun('period', { of: count('turn', f.hold.period) }) }),
      action('require', { subject: noun('pause', { modifier: 'planned' }), object: count('command', f.remainingHold ?? f.hold.count, undefined, 'remaining') }));
    checks.push(check(action('remain', { subject: piece, location: at(f.from) })),
      action('compare', { object: noun('position', { of: noun('obstacle', { modifier: 'moving', plural: true }), plural: true }),
        destination: { preposition: 'with', term: noun('position', { article: 'their', modifier: 'earlier', plural: true }) } }),
      ...(f.holdingWall ? [check(action('have', { subject: reserve, object: count('pulse', f.charges) }))]
        : [action('count', { object: noun('pulse', { modifier: 'remaining', plural: true }), destination: { preposition: 'in', term: reserve } })]));
  } else {
    if (f.avoided) clauses.push(f.avoided.blocked
      ? action('block', { subject: noun('passage', { modifier: 'closed', location: at(f.avoided.target) }), object: noun('route', { modifier: 'earlier' }), ...(f.stepIndex ? { tense: 'past' as const } : {}) })
      : action('threaten', { subject: noun('obstacle', { modifier: 'projected' }), object: noun('landing', { modifier: 'earlier', location: at(f.avoided.target) }), ...(f.stepIndex ? { tense: 'past' as const } : {}) }),
      action('avoid', { subject: noun('move', { modifier: 'initial', of: noun('route', { modifier: 'selected' }) }),
        object: noun(f.avoided.blocked ? 'passage' : 'hazard', { modifier: f.avoided.blocked ? 'closed' : 'projected', location: at(f.avoided.target) }) }));
    if (f.branch === 'safe_refuge') clauses.push(action('threaten', { subject: noun('obstacle', { modifier: 'projected' }), object: noun('route', { modifier: 'earlier' }) }),
      action('avoid', { subject: noun('cell', { modifier: 'free', location: at(f.target) }), object: noun('hazard', { modifier: 'projected', plural: true }) }),
      action('minimize', { subject: noun('selection'), object: pair(noun('risk', { modifier: 'recorded' }), noun('distance', { of: noun('crossing') })) }));
    if (f.marker) {
      const marker = noun('mark', { modifier: 'directional', location: at(f.marker) });
      if (f.knownLanding) clauses.push(action('deliver', { subject: marker, object: piece, destination: { preposition: 'to', term: at(f.knownLanding) }, tense: 'past' }),
        action('use', { subject: noun('route', { of: destination }), object: noun('landing', { location: at(f.knownLanding) }) }));
      else {
        if (f.markerDirection) {
          const [dx, dy] = f.markerDirection;
          clauses.push(action('point', { subject: marker, destination: { preposition: 'in', term: noun('direction', {
            modifier: dx ? dx < 0 ? 'leftward' : 'rightward' : dy < 0 ? 'upward' : 'downward' }) } }));
        }
        clauses.push(action('test', { subject: command, object: noun('landing', { of: marker }), purpose: action('approach', { object: destination }) }));
      }
      checks.push(check(action('enter', { subject: piece, object: noun('cell', { location: at(f.marker) }) })),
        f.knownLanding ? check(action('reach', { subject: piece, object: noun('landing', { modifier: 'observed', location: at(f.knownLanding) }) }))
          : sentences(check(action('remain', { subject: piece, location: at(f.marker) })),
            check(action('continue', { subject: piece, destination: { preposition: 'in', term: noun('direction', { modifier: 'indicated' }) } }))));
    } else {
      if (f.uncertain) clauses.push(action('remain', { subject: noun('entry', { of: entrance }), state: 'unconfirmed' }),
        action('test', { subject: command, object: noun('entry', { of: entrance }), purpose: action('approach', { object: destination }) }));
      else clauses.push(action('be', { subject: target, object: noun('opening', { article: 'a', modifier: 'measured' }) }),
        action(gap(f.target, f.destination) < gap(f.from, f.destination) ? 'reduce' : 'allow', {
          subject: noun('move', { article: 'this' }),
          object: gap(f.target, f.destination) < gap(f.from, f.destination) ? noun('distance', { of: destination }) : noun('detour', { of: noun('route', { of: destination }) }) }));
      if (f.remainingRoute?.length) {
        clauses.push(action('require', { subject: noun('route', { modifier: 'remaining', of: destination }), object: count('move', f.remainingRoute.length) }));
        if (f.remainingUnknown) clauses.push(action('contain', { subject: noun('route', { modifier: 'remaining' }), object: count('cell', f.remainingUnknown, undefined, 'unverified') }));
        if (f.uncertain) clauses.push(action('minimize', { subject: noun('route', { modifier: 'selected' }),
          object: noun('cost', { of: pair(noun('movement'), pair(noun('knowledge', { modifier: 'missing' }), noun('risk', { modifier: 'recorded' }))) }) }));
      }
      if (f.branch === 'weighted_safe_route') clauses.push(action('threaten', { subject: noun('obstacle', { modifier: 'projected' }),
        object: noun('landing', { modifier: 'next', location: at(f.target) }), negative: true }));
      checks.push(check(action('reach', { subject: piece, object: target })),
        f.uncertain ? check(action('be', { subject: entrance, state: 'open' }))
          : action('compare', { object: noun('cell', { modifier: 'following', plural: true, of: noun('route') }), destination: { preposition: 'with', term: noun('map', { modifier: 'recorded' }) } }));
    }
    if (f.uncertain && f.pulseContext && f.charges > 0) {
      clauses.push(action('have', { subject: reserve, object: count('pulse', f.charges) }));
      if (f.destinationClosed) clauses.push(action('preserve', { subject: noun('move', { article: 'this' }), object: reserve,
        purpose: action('test', { object: noun('passage', { modifier: 'closed', location: at(f.destination) }) }) }));
      else if (f.pulseContext.nearbyScans) clauses.push(action('have', { subject: noun('region', { modifier: 'nearby' }), object: noun('scan', { article: 'a', modifier: 'recorded' }) }));
    }
  }
  const goal: Clause = action(f.kind === 'move' ? 'reach' : f.kind === 'pulse' ? 'reveal' : 'compare', {
    object: f.kind === 'move' ? exitNext ? destination : target : f.kind === 'pulse' ? noun('layout', { modifier: 'nearby' }) : noun('position', { of: noun('obstacle', { modifier: 'moving' }) }),
    instrument: command });
  return choiceRationale(criterion, sentences(...clauses), { ...f, exitNext }, evidence, { goal, expected: sentences(...checks) });
}
