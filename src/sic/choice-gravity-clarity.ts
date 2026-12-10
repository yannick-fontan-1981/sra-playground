import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { GravityChoiceFacts } from './choice-route-rationales.ts';
import type { DescentChoiceFacts } from './choice-progress-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

const cell = ([column, row]: NativePoint) => site(column + 1, row + 1);
const pixel = ([column, row]: NativePoint) => site(column + 1, row + 1, 'pixel');
export interface GravityClarityFacts extends GravityChoiceFacts {
  inversionEvidence?: readonly string[];
  spreadingEvidence?: readonly string[];
  sites: {
    selected: NativePoint; landing: NativePoint | null; support: NativePoint | null;
    supportPresentBefore: boolean;
    danger: NativePoint | null; visibleExit: NativePoint | null;
    higherOpening: NativePoint | null; newSupports: readonly NativePoint[];
    previousDirection: number; knownExit: boolean;
  };
}


/** Project sites from the already selected first step and its retained edit.
 * No path, score or alternative is chosen by this explanation helper. */
export function gravityChoiceSites(f: {
  width: number; tiles: readonly string[]; target: number; landing: number; direction: number;
  edit?: string; changes?: readonly (readonly [number, string])[]; frontier: boolean;
  higherOpening?: number; visibleExit: number | null; danger?: number | null;
  previousDirection: number; knownExit: boolean; terrain?: Readonly<Record<string, string>>; rowOrigin?: number;
}): GravityClarityFacts['sites'] {
  const point = (index: number): NativePoint => [(index % f.width + f.width) % f.width, Math.floor(index / f.width)];
  const read = (index: number) => f.tiles[index] ?? f.terrain?.[
    [(index % f.width + f.width) % f.width, (f.rowOrigin ?? 0) + Math.floor(index / f.width)].join(',')];
  const projected = (index: number) => {
    const change = f.changes?.find(([at]) => at === index);
    if (change) return change[1];
    if (index !== f.target || !f.edit) return read(index);
    return f.edit === 'on' || f.edit === 'solidify' ? 'ceiling_solid'
      : f.edit === 'off' || f.edit === 'open' ? 'ceiling_open' : 'air';
  };
  const next = f.landing + f.direction * f.width;
  const isSolid = (tile: string | undefined) => ['wall', 'removable', 'inverter', 'ceiling_solid', 'propagating', 'on'].includes(tile ?? '');
  const solid = isSolid(projected(next));
  const within = (index: number) => index >= 0 && index < f.tiles.length;
  return {
    selected: point(f.target), landing: !f.frontier && within(f.landing) ? point(f.landing) : null,
    support: !f.frontier && solid && within(next) ? point(next) : null,
    supportPresentBefore: !f.frontier && solid && within(next) && isSolid(read(next)),
    danger: f.danger === null || f.danger === undefined ? null : point(f.danger),
    visibleExit: f.visibleExit === null ? null : point(f.visibleExit),
    higherOpening: f.higherOpening === undefined ? null : point(f.higherOpening),
    newSupports: (f.changes ?? []).filter(([index, tile]) => tile === 'propagating' && read(index) !== tile).map(([index]) => point(index)),
    previousDirection: f.previousDirection, knownExit: f.knownExit,
  };
}

/** Describes the retained landing and edit, without rerunning any route search. */
export function gravityClarityRationale(f: GravityClarityFacts, evidence: readonly string[]) {
  const s = f.sites, tile = noun('tile', { location: cell(s.selected) });
  const piece = noun('piece'), motion = noun('movement', { modifier: f.direction < 0 ? 'upward' : 'downward' });
  const stop = s.landing ? noun('stop', { modifier: 'projected', location: cell(s.landing) }) : noun('stop', { modifier: 'unknown' });
  const clauses: Clause[] = [], checks: Clause[] = [];
  const priorWitness = (refs: readonly string[] | undefined) =>
    !!refs?.length && refs.every(ref => ref !== evidence[0] && evidence.includes(ref));
  if (f.edit === 'invert') {
    clauses.push(action('require', { subject: noun('route', { modifier: 'selected' }), object: motion }));
    if (!f.unknownEdit && priorWitness(f.inversionEvidence)) clauses.push(action('show', {
      subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.inversionEvidence![0] }), tense: 'past',
      content: action('reverse', { subject: noun('tile', { article: 'a' }),
        object: noun('direction', { of: noun('movement') }) }) }));
    clauses.push(action('reverse', { subject: tile, object: noun('direction', { of: noun('movement') }),
      tense: f.unknownEdit ? 'may' : 'can' }));
    if (f.unknownEdit) clauses.push(action('test', { object: tile,
      purpose: action('identify', { object: noun('effect', { modifier: 'unknown' }) }) }));
    if (s.landing && f.landing === f.at) checks.push(check(action('open', { subject: tile })));
    else checks.push(check(action('move', { subject: piece, destination: {
      preposition: 'toward', term: noun('row', { modifier: f.direction < 0 ? 'upper' : 'lower', plural: true }) } })));
  } else if (f.edit === 'on' || f.edit === 'solidify') {
    clauses.push(action('require', { subject: noun('route', { modifier: 'selected' }),
      object: noun('support', { location: cell(s.selected) }) }),
      action('test', { object: tile, purpose: action('prepare', { object: noun('stop', { modifier: 'protected' }) }) }));
    if (s.danger) clauses.push(action('prevent', { subject: noun('support', { location: cell(s.selected) }),
      object: noun('contact', { of: noun('hazard', { location: cell(s.danger) }) }), tense: 'may' }));
    checks.push(check(action('become', { subject: tile, object: noun('support', { modifier: 'solid' }) })));
  } else if (f.edit === 'spread') {
    if (!f.unknownEdit && f.spreading && priorWitness(f.spreadingEvidence)) clauses.push(action('show', {
      subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.spreadingEvidence![0] }), tense: 'past',
      content: action('extend', { subject: noun('tile', { modifier: 'matching' }),
        destination: { preposition: 'into', term: noun('cell', { modifier: 'adjacent', plural: true }) } }) }));
    if (!clauses.length && s.newSupports.length) clauses.push(action('extend', { subject: noun('change', { modifier: 'projected' }),
      destination: { preposition: 'into', term: noun('cell', { modifier: 'adjacent', plural: true }) }, tense: 'may' }));
    // Keep the exact list in Check. In Why distinguish the immediate
    // brake from preparing other supports without changing the current stop.
    clauses.push(action('clear', { object: tile, purpose: s.newSupports.length
      ? action('prepare', { object: s.newSupports.length === 1
        ? noun('support', {modifier:'projected', location:cell(s.newSupports[0]!)})
        : count('support', s.newSupports.length, undefined, 'adjacent') })
      : action('open', { object: noun('passage', { location: cell(s.selected) }) }) }));
    checks.push(check(action('open', { subject: tile })));
    if (s.newSupports.length) checks.push(check(action('appear', { subject: noun('support', {
      ...(s.newSupports.length > 1 ? { plural: true as const } : {}), location: termList(...s.newSupports.map(cell)) }) })));
  } else if (f.edit) {
    clauses.push(action('block', { subject: tile, object: noun('route', { modifier: f.direction < 0 ? 'upward' : 'downward' }) }),
      action('open', { object: tile, purpose: action('prepare', { object: noun('route', { modifier: f.direction < 0 ? 'upward' : 'downward' }) }) }));
    checks.push(check(action('open', { subject: tile })));
  } else if (f.frontier) {
    clauses.push(action('have', { subject: noun('column', { location: cell(s.selected) }), object: noun('passage', { modifier: 'clear' }) }),
      action('enter', { object: noun('column', { location: cell(s.selected) }), purpose: action('reveal', {
        object: noun('terrain'), destination: { preposition: 'beyond', term: noun('view', { modifier: 'current' }) } }) }));
  } else if (s.visibleExit && f.landing === f.exit) {
    clauses.push(action('align', { subject: stop, destination: { preposition: 'with',
      term: noun('exit', { modifier: 'visible', location: cell(s.visibleExit) }) } }));
  } else if (s.support && s.landing && !f.frontier && s.supportPresentBefore &&
      (!f.routeBasis || ['reachableStop','protected'].includes(f.routeBasis.kind))) {
    clauses.push(action('move', { destination: { preposition: 'to', term: cell(s.selected) },
      purpose: action('reach', { object: noun('stop', { article: 'a', modifier: 'protected' }) }) }));
  } else {
    clauses.push(action('reach', { subject: noun('move', { modifier: 'selected' }), object: stop, tense: 'may' }));
  }

  if (s.support && !f.frontier) {
    const spread = f.edit === 'spread', existing = s.supportPresentBefore;
    const newBrake = s.newSupports.some(([x,y]) => x === s.support![0] && y === s.support![1]);
    const localMove = !f.edit && (!f.routeBasis || ['reachableStop','protected'].includes(f.routeBasis.kind));
    const brake = noun('support', { modifier: spread && newBrake ? 'new'
      : (spread || localMove) && existing ? 'visible' : 'projected', location: cell(s.support) });
    clauses.push(spread && existing && f.at === f.landing && s.landing
      ? action('hold', { subject: brake, object: piece, location: cell(s.landing), tense: 'should' })
      : action('stop', { subject: brake, object: (spread || localMove) ? motion : piece,
        ...(s.landing ? { location: cell(s.landing) } : {}), tense: 'may' }));
    // A projected neighbor may itself be the stop. Ask about it only once.
    if (!s.newSupports.some(([x,y]) => x === s.support![0] && y === s.support![1]))
      checks.push(check(s.supportPresentBefore
      ? action('remain', { subject: noun('support', { location: cell(s.support) }), state: 'visible' })
      : action('appear', { subject: noun('support', { location: cell(s.support) }) })));
  }
  const basis = f.routeBasis;
  if (basis?.kind === 'higher_outlet') {
    if (!s.higherOpening) return undefined;
    clauses.push(action('reach', { subject: noun('route', { modifier: 'projected' }),
      object: noun('opening', { modifier: 'higher', location: cell(s.higherOpening) }),
      ...(basis.moves === undefined ? {} : { extent: count('command', basis.moves) }) }));
    if (!s.knownExit) clauses.push(action('be', { subject: noun('position', { of: noun('exit') }), state: 'unknown' }));
  } else if (basis?.kind === 'openExitCorridor' && s.visibleExit) {
    clauses.push(action('block', { subject: tile, object: noun('route'),
      destination: { preposition: 'to', term: noun('exit', { modifier: 'visible', location: cell(s.visibleExit) }) } }));
    checks.push(check(action('open', { subject: tile })));
  } else if (basis?.kind === 'approach' && basis.moves !== undefined && s.knownExit && (basis.rows ?? 0) > 0) {
    clauses.push(action('require', { subject: noun('route', { modifier: 'projected' }), object: count('command', basis.moves),
      purpose: action('approach', { object: noun('exit', { modifier: s.visibleExit ? 'visible' : 'remembered',
        ...(s.visibleExit ? { location: cell(s.visibleExit) } : {}) }),
        destination: { preposition: 'by', term: count('row', basis.rows!) } }) }));
  } else if (basis?.moves !== undefined) {
    const goal = basis.kind === 'exit' && s.knownExit ? noun('exit', { modifier: s.visibleExit ? 'visible' : 'remembered',
      ...(s.visibleExit ? { location: cell(s.visibleExit) } : {}) })
      : basis.kind === 'frontier' ? noun('border', { of: noun('terrain', { modifier: 'known' }) })
        : basis.kind === 'protected' ? noun('stop', { modifier: 'protected' }) : noun('stop', { modifier: 'intermediate' });
    clauses.push(action('reach', { subject: noun('route', { modifier: 'projected' }), object: goal, extent: count('command', basis.moves) }));

  }
  if (f.frontier || !s.landing) {
    if (f.edit !== 'invert') checks.push(check(action('move', { subject: piece, destination: {
      preposition: 'toward', term: noun('row', { modifier: f.direction < 0 ? 'upper' : 'lower', plural: true }) } })));
    checks.push(action('compare', { object: noun('position', { of: piece }), destination: {
      preposition: 'with', term: noun('terrain', { modifier: 'returned' }) } }),
    action('identify', { object: noun('stop', { modifier: 'observed' }) }));
  } else checks.push(check(f.edit === 'invert' && f.landing === f.at
    ? action('remain', { subject: piece, location: cell(s.landing) })
    : action('reach', { subject: piece, object: cell(s.landing) })));
  return choiceRationale('gravity_clarity.' + (f.edit ?? 'move') + '.' + (basis?.kind ?? 'local'),
    sentences(...clauses), { ...f }, evidence, { expected: sentences(...checks) });
}

export interface DescentClarityFacts extends DescentChoiceFacts {
  candidates: readonly (DescentChoiceFacts['candidates'][number] & {
    basis: DescentChoiceFacts['scoreBasis']; endpoint: NativePoint;
  })[];
}
export function descentClarityRationale(f: DescentClarityFacts, evidence: readonly string[]) {
  const tile = noun('tile', { location: pixel(f.target) });
  const edit = f.input === 'ACTION6', above = f.target[1] < f.origin[1];
  const endpoint = noun(f.endpointTile === 'target' ? 'mark' : f.endpointTile === 'block' ? 'block' : 'opening',
    { modifier: 'visible', location: pixel(f.endpoint) });
  const clauses: Clause[] = [], checks: Clause[] = [];
  if (edit) {
    clauses.push(action('block', { subject: tile, object: noun(above ? 'column' : 'corridor', { modifier: 'required' }) }),
      action('open', { subject: noun('removal'), object: noun(above ? 'passage' : 'cell', { location: pixel(f.target) }),
        tense: f.removalKnown ? 'can' : 'may' }));
    checks.push(check(action('open', { subject: tile })));
    if (above) checks.push(check(action('cross', { subject: noun('piece'), object: noun('opening', { location: pixel(f.target) }) })));
  } else {
    clauses.push(action('connect', { subject: noun('corridor', { modifier: 'visible' }), object: noun('piece'),
      destination: { preposition: 'to', term: endpoint } }),
      action('approach', { subject: input(Number(f.input.replace('ACTION', ''))), object: endpoint,
        tense: f.movementKnown ? 'can' : 'may',
        purpose: action(f.endpointTile === 'block' ? 'test' : f.endpointTile === 'target' ? 'reach' : 'reveal',
          { object: f.endpointTile === 'block' ? noun('removal', { of: endpoint })
            : noun(f.endpointTile === 'target' ? 'mark' : 'terrain', { modifier: f.endpointTile === 'target' ? 'visible' : 'new' }) }) }));
    if (!f.drop) checks.push(check(action('reach', { subject: noun('piece'), object: pixel(f.target) })));
  }
  if (f.index === 0) {
    const basis = f.scoreBasis;
    if (basis.kind === 'opening') {
      clauses.push(action('have', { subject: noun('column', { modifier: 'projected', location: pixel(f.endpoint) }),
        object: count('cell', basis.depth, undefined, 'clear') }));
      if (basis.marker) clauses.push(action('have', { subject: noun('column', { modifier: 'projected' }),
        object: noun('mark', { modifier: 'visible' }) }));
    }
    const other = f.candidates.find(candidate => !candidate.rejected
      && (candidate.endpoint[0] !== f.endpoint[0] || candidate.endpoint[1] !== f.endpoint[1]));
    if (other && f.score === other.score) {
      const selectedOption = noun('option', { modifier: 'selected', location: pixel(f.endpoint) });
      const otherOption = noun('option', { modifier: 'other', location: pixel(other.endpoint) });
      if (f.commands < other.commands) clauses.push(relate('because',
        action('rank', { subject: selectedOption, state: 'first', destination: { preposition: 'before', term: otherOption } }),
        compareTerms(count('command', f.commands), 'is less than', count('command', other.commands))));
      else if (f.commands === other.commands) clauses.push(action('require', { subject: pair(selectedOption, otherOption), object: count('command', f.commands) }),
        action('follow', { subject: noun('route', { modifier: 'tied', plural: true }), object: noun('order', { of: noun('search') }) }));
    } else if (other && basis.kind === 'opening' && other.basis.kind === 'opening' && basis.marker === other.basis.marker) {
      clauses.push(action('have', { subject: noun('column', { modifier: 'other', location: pixel(other.endpoint) }),
        object: count('cell', other.basis.depth, undefined, 'clear') }));
      if (basis.depth > other.basis.depth) clauses.push(compareTerms(count('cell', basis.depth, undefined, 'clear'), 'exceeds',
        count('cell', other.basis.depth, undefined, 'clear')));
      else if (basis.depth === other.basis.depth) clauses.push(compareTerms(count('cell', basis.depth, undefined, 'clear'), 'equals',
        count('cell', other.basis.depth, undefined, 'clear')));
    } else if (other && basis.kind === 'marker') {
      clauses.push(action('reach', { subject: noun('route', { modifier: 'selected' }), object: noun('mark', { modifier: 'visible' }) }));
    }
  }
  if (f.drop && !edit) checks.push(check(action('enter', { subject: noun('piece'),
    object: noun('column', { modifier: 'projected', location: pixel(f.target) }) })));
  if (f.drop) checks.push(action('identify', { object: noun('stop', { of: noun('piece') }),
    destination: { preposition: 'in', term: noun('view', { modifier: 'returned' }) } }),
  action('compare', { object: noun('terrain', { modifier: 'returned' }), destination: {
    preposition: 'with', term: noun('terrain', { modifier: 'earlier' }) } }));
  return choiceRationale('descent_clarity.' + (edit ? 'remove' : 'move') + '.' + f.scoreBasis.kind,
    sentences(...clauses), { ...f }, evidence, { expected: sentences(...checks) });
}
