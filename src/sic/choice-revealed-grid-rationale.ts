import type { GridChoiceFacts } from './choice-navigation-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Point = readonly [number, number];
export interface GridObstacleGate {
  readonly mode: 'classic' | 'timed'; readonly capturedRef: string; readonly checked: readonly Point[];
  readonly occupied: readonly Point[]; readonly patrol: readonly Point[]; readonly projected: readonly Point[];
  readonly approaching: boolean; readonly neighborRequired: boolean;
  readonly motions: readonly { readonly from: Point; readonly at: Point; readonly beforeRef: string; readonly afterRef: string }[];
}
export interface RevealedGridChoiceFacts extends GridChoiceFacts {
  readonly exit: Point;
  readonly entry: Point;
  readonly targetKnown: boolean;
  readonly entryKnown: boolean;
  readonly stepIndex: number;
  readonly remainingRoute: readonly { readonly target: Point; readonly entry?: Point; readonly known: boolean; readonly cost?: number }[] | null;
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
  readonly readingRef?: string;
  readonly patrols?: readonly Point[];
  readonly obstacleGate?: GridObstacleGate | null;
  readonly avoidedGate?: GridObstacleGate | null;
  readonly waitOpening?: { readonly from: Point; readonly crossing: Point; readonly opened: Point;
    readonly command: string; readonly beforeRef: string; readonly afterRef: string };
  readonly entryRejection?: null | { readonly from: Point; readonly target: Point; readonly command: string;
    readonly beforeRef: string; readonly afterRef: string; readonly mapValue: 'wall' };

}
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const at = (p: Point) => site(p[0] + 1, p[1] + 1);
const px = (p: Point) => site(p[0] + 1, p[1] + 1, 'pixel');
const gap = (a: Point, b: Point) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const cmd = (ref: string) => input(Number(ref.replace('ACTION', '')));

const includes = (cells: readonly Point[], point: Point) => cells.some(cell => same(cell, point));
const equalCells = (a: readonly Point[], b: readonly Point[]) => a.length === b.length && a.every(p => includes(b, p));
const approachingMotion = (gate: GridObstacleGate, motion: GridObstacleGate['motions'][number], target: Point) =>
  target[0] === 2 * motion.at[0] - motion.from[0] && target[1] === 2 * motion.at[1] - motion.from[1]
    && (!gate.neighborRequired || gap(motion.at, target) === 1);
function validGate(gate: GridObstacleGate, f: RevealedGridChoiceFacts, evidence: readonly string[]) {
  if (gate.capturedRef !== f.readingRef || !evidence.includes(gate.capturedRef) || !gate.checked.length
    || !equalCells(gate.occupied, gate.checked.filter(p => includes(f.obstacles, p)))
    || !equalCells(gate.patrol, gate.mode === 'timed' ? gate.checked.filter(p => includes(f.patrols ?? [], p)) : [])
    || !equalCells(gate.projected, gate.mode === 'timed' ? gate.checked.filter(p => includes(f.nextHazards, p)) : [])
    || gate.motions.some(m => !evidence.includes(m.beforeRef) || !evidence.includes(m.afterRef)
      || m.beforeRef === m.afterRef || !includes(f.obstacles, m.at))) return false;
  return gate.mode === 'classic'
    ? gate.approaching === gate.motions.some(m => gate.checked.some(p => approachingMotion(gate, m, p)))
    : !gate.approaching && gate.motions.length === 0;
}

/** Preserve the distinction between a current occupancy, a retained movement
 * and a forecast. A cleared source guard is not a promise of future safety. */
function gateClauses(gate: GridObstacleGate, past: boolean, includeClearance: boolean, unselected = false): Clause[] {
  const clauses: Clause[] = [], tense = past ? 'past' as const : 'present' as const;
  const crossing = (p: Point) => noun('crossing', { modifier: unselected ? 'unselected' : 'next', location: at(p) });
  for (const p of gate.occupied) clauses.push(action('occupy', { subject: noun('obstacle', { modifier: 'observed' }), object: crossing(p), tense }));
  for (const p of gate.patrol) clauses.push(action('occupy', { subject: noun('patrol', { modifier: 'observed' }), object: crossing(p), tense }));
  for (const p of gate.projected) clauses.push(action('threaten', { subject: noun('obstacle', { modifier: 'projected' }), object: crossing(p), tense }));
  if (gate.mode === 'classic') {
    const relevant = gate.motions.filter(m => gate.checked.some(p => same(m.from, p) || gap(m.at, p) <= 1));
    for (const m of relevant) clauses.push(action('show', { subject: noun('return', { of: noun('action', { modifier: 'earlier', evidenceActionRef: m.afterRef }) }), tense: 'past',
      content: action('move', { subject: noun('obstacle', { modifier: 'tracked' }), tense: 'past', origin: at(m.from),
        destination: { preposition: 'to', term: at(m.at) } }) }));
    for (const p of gate.checked) {
      const approaching = gate.motions.some(m => approachingMotion(gate, m, p));
      if (approaching || includeClearance) clauses.push(action('project', { subject: noun('motion', { modifier: 'retained' }),
        object: noun('obstacle'), destination: { preposition: 'onto', term: crossing(p) }, ...(approaching ? {} : { negative: true as const }), tense }));
    }
  }
  if (includeClearance) for (const p of gate.checked) {
    if (!includes(gate.occupied, p)) clauses.push(action('occupy', { subject: noun('obstacle', { article: 'no', modifier: 'observed' }), object: crossing(p), tense }));
    if (gate.mode === 'timed' && !includes(gate.patrol, p)) clauses.push(action('occupy', { subject: noun('patrol', { article: 'no', modifier: 'observed' }), object: crossing(p), tense }));
    if (gate.mode === 'timed' && !includes(gate.projected, p)) clauses.push(action('include', { subject: noun('forecast', { modifier: 'retained' }), object: crossing(p), negative: true, tense }));
  }
  return clauses;
}

/** Explain only the selected family decision. A remaining route is the suffix
 * after earlier committed steps, not the original path's stale unknown count. */
export function revealedGridChoiceRationale(f: RevealedGridChoiceFacts, evidence: readonly string[]) {
  if (!['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'].includes(f.command)
    || !Number.isSafeInteger(f.charges) || f.charges < 0 || f.remainingUnknown < 0
    || f.remainingRoute && f.remainingUnknown !== f.remainingRoute.filter(step => !step.known).length
    || f.kind === 'move' && !f.uncertain && !f.targetKnown
    || f.kind === 'pulse' && f.charges === 0 || f.hold && !evidence.includes(f.hold.proof)) return;
  if (f.obstacleGate && !validGate(f.obstacleGate, f, evidence) || f.avoidedGate && !validGate(f.avoidedGate, f, evidence)) return;
  const opening = f.waitOpening;
  if (opening && (f.kind !== 'move' || f.branch !== 'timed_route' || f.stepIndex !== 0 || f.waits < 1
    || f.avoided || f.blocked || f.uncertain || f.predictedDanger || !same(opening.from, f.from)
    || !same(opening.opened, f.entry) || !same(f.entry, f.target) || same(opening.crossing, f.entry)
    || !includes(f.obstacles, opening.crossing) || includes(f.obstacles, f.entry)
    || includes(f.patrols ?? [], f.entry) || includes(f.nextHazards, f.entry)
    || !f.remainingRoute?.length || !same(f.remainingRoute[0]!.target, f.target)
    || opening.command !== 'ACTION5' || opening.afterRef !== f.readingRef || opening.beforeRef === opening.afterRef
    || !evidence.includes(opening.beforeRef) || !evidence.includes(opening.afterRef))) return;
  const rejected = f.entryRejection;
  if (rejected && (f.kind !== 'move' || f.stepIndex !== 0 || rejected.afterRef !== f.readingRef
    || !evidence.includes(rejected.beforeRef) || !evidence.includes(rejected.afterRef) || rejected.beforeRef === rejected.afterRef
    || rejected.mapValue !== 'wall' || !same(rejected.from, f.from) || same(rejected.target, f.entry)
    || !['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'].includes(rejected.command))) return;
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
    const next = f.remainingRoute?.[0];
    const pulseEntry = f.branch === 'reveal_unmapped_route' && next ? noun('cell', { location: at(next.entry ?? next.target) }) : entrance;
    if (f.blocked) clauses.push(action('block', { subject: noun('passage', { modifier: 'closed', location: at(f.entry) }),
      object: noun('crossing', { modifier: 'next' }) }));
    else if (f.marker) clauses.push(action('lack', { subject: noun('landing', { of: noun('mark', { modifier: 'directional', location: at(f.marker) }) }),
      object: noun('measurement', { article: 'a' }) }));
    else if (!f.entryKnown) clauses.push(action('remain', { subject: noun('entry', { of: entrance }), state: 'unconfirmed',
      destination: { preposition: 'on', term: noun('route', { modifier: 'selected' }) } }));
    else clauses.push(action('lack', { subject: noun('layout', { modifier: 'nearby', of: piece }),
      object: noun('scan', { article: 'a', modifier: 'recorded' }) }));
    if (f.branch === 'reveal_unmapped_route' && f.pulseContext?.unknownNextFive) clauses.push(action('include', {
      subject: noun('cell', { modifier: 'next', plural: true, of: noun('route') }), object: count('cell', f.pulseContext.unknownNextFive, undefined, 'unverified') }));
    clauses.push(action('have', { subject: reserve, object: count('pulse', f.charges) }),
      action(f.blocked ? 'open' : 'reveal', { subject: command, tense: 'can',
        object: f.blocked ? noun('passage', { modifier: 'closed', location: at(f.entry) }) : noun('layout', { modifier: 'nearby', of: noun('piece', { location: at(f.from) }) }),
        purpose: f.branch === 'reveal_unmapped_route' && !next ? action('find', { object: noun('route', { article: 'a' }) })
          : action('prepare', { object: noun('entry', { of: pulseEntry }),
            ...(!f.blocked ? { purpose: action('approach', { object: destination }) } : {}) }) }));
    checks.push(check(action(f.blocked ? 'open' : 'reveal', { subject: command,
      object: f.blocked ? noun('passage', { location: at(f.entry) }) : noun('cell', { modifier: 'nearby', plural: true, of: noun('piece', { location: at(f.from) }) }) })),
      action('count', { object: noun('pulse', { modifier: 'remaining', plural: true }), destination: { preposition: 'in', term: reserve } }));
  } else if (f.kind === 'wait') {
    if (f.stepIndex === 0) {
      if (f.blocked) clauses.push(action('block', { subject: noun('passage', { modifier: 'closed', location: at(f.entry) }), object: noun('crossing', { modifier: 'next' }) }));
      if (f.obstacleGate) clauses.push(...gateClauses(f.obstacleGate, false, false));
      else if (!f.blocked) clauses.push(action('threaten', { subject: noun('obstacle', { modifier: f.predictedDanger ? 'projected' : 'moving' }),
        object: noun('crossing', { modifier: 'next', location: at(f.target) }) }));
    }
    if (f.holdingWall) clauses.push(action('point', { subject: noun('direction', { of: command }),
      destination: { preposition: 'toward', term: noun('wall', { modifier: 'known', location: at(f.holdingWall) }) } }),
      action('preserve', { subject: command, tense: 'should', object: pair(noun('position', { of: piece, location: at(f.from) }), reserve),
        purpose: action('compare', { object: noun('position', { modifier: 'next', of: noun('obstacle', { modifier: 'moving' }) }) }) }));
    else clauses.push(action('test', { subject: command, object: noun('position', { modifier: 'next', of: noun('obstacle', { modifier: 'moving' }) }),
      purpose: action('prepare', { object: noun('crossing', { location: at(f.target) }) }) }));
    if (!f.holdingWall) clauses.push(action('have', { subject: reserve, object: count('pulse', f.charges) }));
    if (f.branch === 'wait_predicted_hazard') clauses.push(action('include', { subject: noun('forecast', { modifier: 'retained' }),
      object: noun('position', { modifier: 'current', location: at(f.from) }), negative: true }));
    if (f.hold) clauses.push(action('preserve', { subject: command, object: noun('position', { of: piece }), tense: 'past' }),
      action('use', { subject: noun('timing', { modifier: 'retained' }), object: count('turn', f.hold.period),
        destination: { preposition: 'between', term: noun('movement', { plural: true, of: noun('obstacle') }) } }),
      action('require', { subject: noun('pause', { modifier: 'planned' }), object: count('command', f.remainingHold ?? f.hold.count, undefined, 'remaining') }));
    checks.push(check(action('remain', { subject: piece, location: at(f.from) })),
      action('compare', { object: noun('position', { of: noun('obstacle', { modifier: 'moving', plural: true }), plural: true }),
        destination: { preposition: 'with', term: noun('position', { article: 'their', modifier: 'earlier', plural: true }) } }),
      ...(f.holdingWall ? [check(action('have', { subject: reserve, object: count('pulse', f.charges) }))]
        : [action('count', { object: noun('pulse', { modifier: 'remaining', plural: true }), destination: { preposition: 'in', term: reserve } })]));
  } else {
    if (opening) clauses.push(
      relate('but', action('remain', { subject: noun('crossing', { modifier: 'earlier', location: at(opening.crossing) }), state: 'occupied' }),
        action('open', { subject: noun('passage', { location: at(opening.opened) }), tense: 'past',
          destination: { preposition: 'after', term: cmd(opening.command) } }), 'comma'),
      action('begin', { subject: noun('route', { with: noun('cost', { modifier: 'lowest' }) }),
        destination: { preposition: 'with', term: command } }));
    if (rejected) clauses.push(action('show', { subject: noun('return', { of: noun('action', { modifier: 'earlier', evidenceActionRef: rejected.afterRef }) }), tense: 'past',
      content: action('enter', { subject: piece, object: noun('cell', { location: at(rejected.target) }), tense: 'past', negative: true, instrument: cmd(rejected.command) }) }),
      action('exclude', { subject: noun('map', { modifier: 'recorded' }), object: noun('entry', { location: at(rejected.target) }),
        destination: { preposition: 'from', term: noun('route', { modifier: 'selected' }) } }));
    if (f.avoided) {
      if (f.avoided.blocked) clauses.push(action('block', { subject: noun('passage', { modifier: 'closed', location: at(f.avoided.target) }),
        object: noun('route', { modifier: 'earlier' }), ...(f.stepIndex ? { tense: 'past' as const } : {}) }));
      if (f.avoidedGate) clauses.push(...gateClauses(f.avoidedGate, f.stepIndex > 0, false, true));
      clauses.push(action('avoid', { subject: noun('move', { modifier: 'initial', of: noun('route', { modifier: 'selected' }) }),
        object: noun(f.avoided.blocked ? 'passage' : 'cell', { modifier: f.avoided.blocked ? 'closed' : 'unselected', location: at(f.avoided.target) }),
        ...(f.stepIndex ? { tense: 'past' as const } : {}) }));
    } else if (f.waits > 0 && f.stepIndex === 0 && f.obstacleGate) clauses.push(...gateClauses(f.obstacleGate, false, true));
    if (f.branch === 'safe_refuge') clauses.push(action('threaten', { subject: noun('obstacle', { modifier: 'projected' }), object: noun('route', { modifier: 'earlier' }) }),
      action('avoid', { subject: noun('cell', { modifier: 'free', location: at(f.target) }), object: noun('hazard', { modifier: 'projected', plural: true }) }),
      action('minimize', { subject: noun('selection'), object: pair(noun('risk', { modifier: 'recorded' }), noun('distance', { of: noun('crossing') })) }));
    if (f.marker) {
      const marker = noun('mark', { modifier: 'directional', location: at(f.marker) });
      if (f.knownLanding) clauses.push(action('deliver', { subject: marker, object: piece, destination: { preposition: 'to', term: at(f.knownLanding) }, tense: 'past' }),
        action('use', { subject: noun('route', { modifier: 'selected' }), object: noun('landing', { location: at(f.knownLanding) }), purpose: action('approach', { object: destination }) }));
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
          : check(relate('or', action('remain', { subject: piece, location: at(f.marker) }),
            action('continue', { subject: piece, destination: { preposition: 'in', term: noun('direction', { modifier: 'indicated' }) } }))));
    } else {
      if (f.uncertain) clauses.push(action('remain', { subject: noun('entry', { of: entrance }), state: 'unconfirmed' }),
        action('test', { subject: command, object: noun('entry', { of: entrance }), purpose: action('approach', { object: destination }) }));
      else clauses.push(action('be', { subject: target, object: noun('opening', { article: 'a', modifier: 'measured' }) }),
        gap(f.target, f.destination) < gap(f.from, f.destination)
          ? action('bring', { subject: command, object: piece, destination: { preposition: 'toward', term: destination } })
          : action('use', { subject: noun('route', { modifier: 'selected' }), object: noun('opening', { article: 'this' }),
            destination: { preposition: 'as', term: noun('detour', { article: 'a' }) }, purpose: action('approach', { object: destination }) }));
      if (f.remainingRoute?.length) {
        clauses.push(action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('move', f.remainingRoute.length) }));
        if (f.remainingUnknown) clauses.push(action('contain', { subject: noun('route', { modifier: 'remaining' }), object: count('cell', f.remainingUnknown, undefined, 'unverified') }));
        if (f.uncertain) clauses.push(action('minimize', { subject: noun('route', { modifier: 'selected' }),
          object: noun('cost', { of: pair(noun('movement'), pair(noun('knowledge', { modifier: 'missing' }), noun('risk', { modifier: 'recorded' }))) }) }));
      }
      if (f.branch === 'weighted_safe_route' && f.waits === 0 && f.obstacleGate) clauses.push(...gateClauses(f.obstacleGate, false, true));
      checks.push(check(action('reach', { subject: piece, object: target })),
        f.uncertain ? check(action('be', { subject: entrance, state: 'open' }))
          : f.remainingRoute?.length === 1 && same(f.target, f.destination) && !same(f.destination, f.exit)
            ? check(action('remain', { subject: destination, state: 'open' }))
          : sentences(check(action('remain', { subject: noun('cell', { modifier: 'following', plural: true, of: noun('route') }), state: 'open' })),
            action('compare', { object: noun('cell', { modifier: 'following', plural: true, of: noun('route') }), destination: { preposition: 'with', term: noun('map', { modifier: 'recorded' }) } })));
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
