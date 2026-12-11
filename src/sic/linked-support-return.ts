import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, sentences, site, termList, type Clause } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const box = (a: unknown): a is NativeBox => Array.isArray(a) && a.length === 4
  && a.every(n => Number.isSafeInteger(n) && n >= 0) && a[0] <= a[2] && a[1] <= a[3];
const at = ([x,y,u,v]: NativeBox) => site(1 + Math.floor((x + u) / 2), 1 + Math.floor((y + v) / 2), 'pixel');
const centerX = (b: NativeBox) => (b[0] + b[2]) / 2;
const hosts = (plate: NativeBox, cube: NativeBox) => centerX(cube) >= plate[0] && centerX(cube) <= plate[2]
  && cube[3] >= plate[1] && cube[3] <= plate[3];

// A walking piece can occlude the doorway. A support guard may tolerate
// that occlusion, but a claim about the passage needs a clear view.
function gateState(rows: NativeRows, gate: NativeBox, floor: number, ink: number) {
  let blocked = false, clear = true;
  for (let y = gate[1]; y <= gate[3]; y++) for (let x = gate[0]; x <= gate[2]; x++) {
    const v = rows[y]?.[x];
    if (v === undefined) return;
    if (v === ink) blocked = true;
    if (v !== floor) clear = false;
  }
  return blocked ? false : clear ? true : undefined;
}

export function observedLinkedSupport(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean,
  boards?: { before: NativeRows; after: NativeRows }): Clause | undefined {
  const c = receipt.nativeCheck, r = c?.observationFacts, f = choice.facts;
  if (won || !boards || !r || r.schema !== 'sic.support-return.v1' || c?.family !== 'sic_link_openings' || c.matched !== true
    || !c.observationRef || r.beforeRef !== choice.capturedAt.observationRef || r.afterRef !== c.observationRef
    || receipt.fromLevel !== receipt.toLevel || receipt.fromLevel !== choice.capturedAt.level
    || receipt.sequence !== choice.capturedAt.sequence + 1 || receipt.command !== f.command
    || !box(f.actor) || !box(r.actor) || !box(f.passage) || !box(f.target)
    || !Array.isArray(r.cubes) || !r.cubes.every(box) || !Array.isArray(r.plates) || !r.plates.every(box)
    || typeof r.floor !== 'number' || typeof r.ink !== 'number' || !Number.isSafeInteger(r.floor) || !Number.isSafeInteger(r.ink) || r.floor === r.ink
    || typeof r.open !== 'boolean' || typeof r.carried !== 'boolean' || !Array.isArray(f.occupied)) return;
  const plates: NativeBox[] = r.plates, cubes: NativeBox[] = r.cubes;
  const held = plates.filter(p => cubes.some(b => hosts(p, b)));
  if (!plates.length || new Set(plates.map(p => p.join())).size !== plates.length
    || cubes.some(b => plates.filter(p => hosts(p, b)).length > 1)
    || plates.some(p => cubes.filter(b => hosts(p, b)).length > 1)) return;
  const prior = f.loads;
  const isExit = choice.criterion === 'openings.leave_occupied_supports_for_exit';
  const open = isExit ? f.passageOpen : f.open;
  if (typeof open !== 'boolean' || gateState(boards.before, f.passage, r.floor, r.ink) !== open
    || gateState(boards.after, f.passage, r.floor, r.ink) !== r.open) return;
  const gate = noun('passage', { location: at(f.passage) });
  const status = open === r.open ? action('stay', { subject: gate, tense: 'past', state: open ? 'open' : 'closed' })
    : action(r.open ? 'open' : 'close', { subject: gate, tense: 'past' });
  const piece = noun('piece', { modifier: 'moving' });
  const travel = action('move', { subject: piece, tense: 'past', origin: at(f.actor), destination: { preposition: 'to', term: at(r.actor) } });
  const preserved = (kept: NativeBox[]) => action('stay', { subject: noun('plate', {
    ...(kept.length > 1 ? { plural: true as const } : {}), location: termList(...kept.map(at)) }), tense: 'past', state: 'occupied' });
  if (isExit) {
    if (c.reason !== 'support_route_progress_observed' || f.kind !== 'supported_exit' || !same(f.plates, plates)
      || f.occupied.length !== plates.length || !f.occupied.every(v => v === true) || !r.open || !open
      || held.length !== plates.length || r.carried || same(f.actor, r.actor)) return;
    return sentences(travel, preserved(held), status);
  }
  if (!Array.isArray(f.needsLoad) || !f.needsLoad.every(box) || !f.occupied.every(box)
    || !f.needsLoad.some(p => same(p, f.target)) || !f.held || !Array.isArray(prior) || !prior.every(box)
    || !same(plates.filter(p => !prior.some((b: NativeBox) => hosts(p, b))), f.needsLoad)
    || !same(plates.filter(p => prior.some((b: NativeBox) => hosts(p, b))), f.occupied)
    || !prior.every(b => cubes.some(cube => same(b, cube)))) return;
  const load = noun('load'), plate = noun('plate', { location: at(f.target) });
  if (choice.criterion === 'openings.delegate_plate_to_load' && f.kind === 'drop' && !r.carried
    && receipt.command === 6 && !!receipt.clickPosition && same(f.point, receipt.clickPosition)
    && cubes.length === prior.length + 1 && held.length === f.occupied.length + 1 && held.some(p => same(p, f.target))
    && c.reason === (held.length === plates.length ? 'loads_hold_exit_passage_open' : 'load_holds_required_support')
    && (held.length < plates.length || r.open)) {
    return sentences(action('occupy', { subject: load, object: plate, tense: 'past' }),
      ...(f.occupied.length ? [preserved(f.occupied)] : []),
      action('be', { subject: count('plate', held.length, plates.length, 'required'), tense: 'past', state: 'occupied' }), status);
  }
  if (choice.criterion === 'openings.align_load_with_plate' && f.kind === 'walk' && r.carried
    && c.reason === 'support_route_progress_observed' && cubes.length === prior.length && !same(f.actor, r.actor)) {
    return sentences(travel, action('carry', { subject: piece, object: load, tense: 'past' }),
      ...(held.length ? [preserved(held)] : []), status);
  }
}
