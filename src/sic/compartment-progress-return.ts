import { rasterComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CompartmentGrowthChoiceFacts } from './choice-compartment-growth-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Progress = {
  schema: 'sic.compartment-progress.v1';
  gate: NativePoint; opened: boolean; floor: number;
  turnsBefore: number; turnsAfter: number;
  slot: NativePoint; pending: number; spent: number;
  largest: { box: NativeBox; area: number; color: number };
  closed: NativePoint[];
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const center = ([l,t,r,b]: NativeBox): NativePoint => [Math.floor((l+r)/2), Math.floor((t+b)/2)];

// Compare the largest component of the learned color on each board. Several
// smaller pieces may have that color. A tie cannot support a unique location.
function matches(rows: NativeRows, grower: Progress['largest'], reference: Progress['largest']) {
  const parts = rasterComponents(rows);
  return [grower, reference].every(piece => {
    const candidates = parts.filter(p => p.color === piece.color && p.pixels.length >= piece.area);
    return candidates.length === 1 && candidates[0]!.pixels.length === piece.area
      && same(candidates[0]!.bbox, piece.box);
  });
}

/** The caller checks the two observation references. The door guard alone
 * establishes neither growth nor contact. Recheck the measured areas and
 * each gate on the original approach using the settled board of this click. */
export function compartmentProgress(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  before: NativeRows, after: NativeRows): Clause | undefined {
  const c = receipt.nativeCheck, f = c?.observationFacts as Progress | undefined;
  const q = choice.facts as unknown as CompartmentGrowthChoiceFacts;
  if (!c || c.family !== 'sic_verify_compartment_growth' || c.matched !== true
    || c.reason !== 'door_changed_and_turn_spent' || f?.schema !== 'sic.compartment-progress.v1'
    || !['stage_growth', 'advance_growth', 'prepare_route'].includes(q.phase)
    || choice.criterion !== 'growth_compartment.' + q.phase
    || !same(f.gate, q.gate) || !same(q.gate, receipt.clickPosition) || f.opened !== q.opens
    || !Number.isSafeInteger(f.turnsBefore) || f.turnsBefore !== q.turns
    || f.turnsAfter !== f.turnsBefore - 1 || f.turnsAfter < 0 || f.pending === f.spent
    || ![f.floor, f.pending, f.spent].every(Number.isSafeInteger)
    || q.tracked.color !== f.largest.color || q.reference.color === f.largest.color
    || q.tracked.area > f.largest.area || q.connectedBefore || q.connectedAfter
    || !q.route.length || !q.boundary || q.route.some(g => typeof g.open !== 'boolean')
    || new Set(q.route.map(g => g.point.join(','))).size !== q.route.length) return;
  const pixel = (rows: NativeRows, [x,y]: NativePoint) => rows[y]?.[x];
  const open = (rows: NativeRows, p: NativePoint) => pixel(rows, p) === f.floor;
  const wait = q.phase === 'advance_growth';
  if (pixel(before, f.slot) !== f.pending || pixel(after, f.slot) !== f.spent
    || open(before, f.gate) === q.opens || open(after, f.gate) !== q.opens
    || ![f.gate, ...q.route.map(g => g.point)].every(p =>
      Number.isSafeInteger(pixel(before, p)) && Number.isSafeInteger(pixel(after, p)))
    || q.route.some(g => open(before, g.point) !== g.open
      || open(after, g.point) !== (same(g.point, q.gate) ? q.opens : g.open))
    || q.opens === wait || q.route.some(g => same(g.point, q.gate)) === wait
    || (wait && !(q.preservesAccess && q.preservesApproach && q.reachableBefore > 0))
    || !same(f.closed, q.route.filter(g => !open(after, g.point)).map(g => g.point))
    || !f.closed.some(p => same(p, q.boundary))
    || !matches(before, q.tracked, q.reference) || !matches(after, f.largest, q.reference)) return;
  const largest = noun('piece', { modifier: 'largest', ink: f.largest.color, location: at(center(f.largest.box)) });
  const prior = q.tracked.area, now = f.largest.area;
  const measure = now === prior
    ? action('remain', { subject: largest, tense: 'past', location: count('pixel', now) })
    : action('increase', { subject: largest, tense: 'past', origin: count('pixel', prior),
      destination: { preposition: 'to', term: count('pixel', now) } });
  const route = f.closed.length === 1
    ? action('remain', { subject: noun('passage', { location: at(q.boundary) }), state: 'closed' })
    : action('have', { subject: noun('route', { modifier: 'planned' }), object: count('passage', f.closed.length, undefined, 'closed') });
  const reference = noun('piece', { modifier: 'reference', ink: q.reference.color });
  const comparison = now === q.reference.area
    ? action('match', { subject: such('it'), object: reference,
      destination: { preposition: 'in', term: noun('size', { article: undefined }) } })
    : undefined;
  return sentences(action(f.opened ? 'open' : 'close', { subject: noun('passage', { location: at(f.gate) }), tense: 'past' }),
    measure, comparison ? relate('but', comparison, route, 'comma') : route,
    action('change', { subject: noun('reserve'), tense: 'past', origin: count('turn', f.turnsBefore),
      destination: { preposition: 'to', term: count('turn', f.turnsAfter) } }));
}
