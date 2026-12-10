import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { GravityChoiceFacts } from './choice-route-rationales.ts';
import type { DescentChoiceFacts } from './choice-progress-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, sentences, site, termList, type Clause } from './reasoning-english.ts';

const cell = ([column, row]: NativePoint) => site(column + 1, row + 1);
const pixel = ([column, row]: NativePoint) => site(column + 1, row + 1, 'pixel');
export interface GravityClarityFacts extends GravityChoiceFacts {
  sites: {
    selected: NativePoint; landing: NativePoint | null; support: NativePoint | null;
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
  const solid = ['wall', 'removable', 'inverter', 'ceiling_solid', 'propagating', 'on'].includes(projected(next) ?? '');
  const within = (index: number) => index >= 0 && index < f.tiles.length;
  return {
    selected: point(f.target), landing: !f.frontier && within(f.landing) ? point(f.landing) : null,
    support: !f.frontier && solid && within(next) ? point(next) : null,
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
  if (f.edit === 'invert') {
    clauses.push(action('require', { subject: noun('route', { modifier: 'selected' }), object: motion }),
      f.unknownEdit ? action('test', { object: tile, purpose: action('identify', { object: noun('effect', { of: noun('inversion') }) }) })
        : action('reverse', { subject: tile, object: noun('direction', { of: noun('movement') }), tense: 'can' }));
    checks.push(check(action('move', { subject: piece, destination: {
      preposition: 'toward', term: noun('row', { modifier: f.direction < 0 ? 'upper' : 'lower', plural: true }) } })));
  } else if (f.edit === 'on' || f.edit === 'solidify') {
    clauses.push(action('require', { subject: noun('route', { modifier: 'selected' }),
      object: noun('support', { location: cell(s.selected) }) }),
      action('test', { object: tile, purpose: action('prepare', { object: noun('stop', { modifier: 'protected' }) }) }));
    if (s.danger) clauses.push(action('prevent', { subject: noun('support', { location: cell(s.selected) }),
      object: noun('contact', { of: noun('hazard', { location: cell(s.danger) }) }), tense: 'may' }));
    checks.push(check(action('become', { subject: tile, object: noun('support', { modifier: 'solid' }) })));
  } else if (f.edit === 'spread') {
    clauses.push(action('extend', { subject: noun('change', { modifier: 'projected' }),
      destination: { preposition: 'into', term: noun('cell', { modifier: 'adjacent', plural: true }) }, tense: 'may' }),
      action('clear', { object: tile, purpose: action('prepare', { object: noun('support', {
        modifier: 'projected', plural: true, ...(s.newSupports.length ? { location: termList(...s.newSupports.map(cell)) } : {}) }) }) }));
    checks.push(check(action('open', { subject: tile })));
    if (s.newSupports.length) checks.push(check(action('appear', { subject: noun('support', {
      plural: true, location: termList(...s.newSupports.map(cell)) }) })));
  } else if (f.edit) {
    clauses.push(action('block', { subject: tile, object: motion }),
      action('open', { object: tile, purpose: action('prepare', { object: noun('route', { modifier: f.direction < 0 ? 'upward' : 'downward' }) }) }));
    checks.push(check(action('open', { subject: tile })));
  } else if (f.frontier) {
    clauses.push(action('have', { subject: noun('column', { location: cell(s.selected) }), object: noun('passage', { modifier: 'clear' }) }),
      action('enter', { object: noun('column', { location: cell(s.selected) }), purpose: action('reveal', {
        object: noun('terrain', { modifier: 'unknown' }) }) }));
  } else if (s.visibleExit && f.landing === f.exit) {
    clauses.push(action('align', { subject: stop, destination: { preposition: 'with',
      term: noun('exit', { modifier: 'visible', location: cell(s.visibleExit) }) } }));
  } else {
    clauses.push(action('reach', { subject: noun('move', { modifier: 'selected' }), object: stop, tense: 'may' }));
  }

  if (s.support && !f.frontier) {
    clauses.push(action('stop', { subject: noun('support', { modifier: 'projected', location: cell(s.support) }),
      object: piece, ...(s.landing ? { location: cell(s.landing) } : {}), tense: 'may' }));
    checks.push(check(action('remain', { subject: noun('support', { location: cell(s.support) }), state: 'visible' })));
  }
  const basis = f.routeBasis;
  if (basis?.kind === 'higher_outlet') {
    if (!s.higherOpening) return undefined;
    clauses.push(action('reach', { subject: noun('route', { modifier: 'projected' }),
      object: noun('opening', { modifier: 'higher', location: cell(s.higherOpening) }),
      ...(basis.moves === undefined ? {} : { extent: count('command', basis.moves) }) }));
    if (!s.knownExit) clauses.push(action('be', { subject: noun('position', { of: noun('exit') }), state: 'unknown' }));
  } else if (basis?.moves !== undefined) {
    const goal = basis.kind === 'exit' && s.knownExit ? noun('exit', { modifier: s.visibleExit ? 'visible' : 'remembered',
      ...(s.visibleExit ? { location: cell(s.visibleExit) } : {}) })
      : basis.kind === 'frontier' ? noun('border', { of: noun('terrain', { modifier: 'known' }) })
        : basis.kind === 'protected' ? noun('stop', { modifier: 'protected' }) : noun('stop', { modifier: 'next' });
    clauses.push(action('reach', { subject: noun('route', { modifier: 'projected' }), object: goal, extent: count('command', basis.moves) }));
    if (basis.kind === 'approach' && s.knownExit && (basis.rows ?? 0) > 0) clauses.push(action('reduce', {
      subject: noun('route', { modifier: 'projected' }), object: noun('distance', {
        of: noun('exit', { modifier: s.visibleExit ? 'visible' : 'remembered' }) }), extent: count('row', basis.rows!) }));
  }
  if (f.frontier || !s.landing) {
    checks.push(action('compare', { object: noun('position', { of: piece }), destination: {
      preposition: 'with', term: noun('terrain', { modifier: 'returned' }) } }),
    action('identify', { object: noun('stop', { modifier: 'observed' }) }));
  } else checks.push(check(action('reach', { subject: piece, object: cell(s.landing) })));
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
        purpose: action(f.endpointTile === 'block' ? 'test' : f.endpointTile === 'target' ? 'reach' : 'reveal',
          { object: noun(f.endpointTile === 'block' ? 'removal' : f.endpointTile === 'target' ? 'mark' : 'terrain',
            { modifier: f.endpointTile === 'target' ? 'visible' : 'new' }) }) }));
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
      if (f.commands < other.commands) clauses.push(compareTerms(count('command', f.commands), 'is less than', count('command', other.commands)));
      else clauses.push(action('follow', { subject: noun('route', { modifier: 'tied', plural: true }), object: noun('order', { of: noun('search') }) }));
    } else if (other && basis.kind === 'opening' && other.basis.kind === 'opening' && basis.marker === other.basis.marker) {
      if (basis.depth > other.basis.depth) clauses.push(compareTerms(count('cell', basis.depth, undefined, 'clear'), 'exceeds',
        count('cell', other.basis.depth, undefined, 'clear')));
      else if (basis.depth === other.basis.depth) clauses.push(compareTerms(count('cell', basis.depth, undefined, 'clear'), 'equals',
        count('cell', other.basis.depth, undefined, 'clear')));
    } else if (other && basis.kind === 'marker') {
      clauses.push(action('reach', { subject: noun('route', { modifier: 'selected' }), object: noun('mark', { modifier: 'visible' }) }));
    }
  }
  if (f.drop) checks.push(action('identify', { object: noun('stop', { of: noun('piece') }),
    destination: { preposition: 'in', term: noun('view', { modifier: 'returned' }) } }),
  action('compare', { object: noun('terrain', { modifier: 'returned' }), destination: {
    preposition: 'with', term: noun('terrain', { modifier: 'earlier' }) } }));
  return choiceRationale('descent_clarity.' + (edit ? 'remove' : 'move') + '.' + f.scoreBasis.kind,
    sentences(...clauses), { ...f }, evidence, { expected: sentences(...checks) });
}
