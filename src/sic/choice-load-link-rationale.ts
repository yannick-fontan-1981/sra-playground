import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

export interface LoadLinkFacts {
  kind: 'select' | 'place' | 'walk' | 'settle' | 'take' | 'drop';
  actor: NativeBox; target: NativeBox; goal: NativeBox; command: number; point?: NativePoint;
  held: boolean; crossed: boolean; footGap: number;
  use?: NativeBox; loads: NativeBox[]; needsLoad: NativeBox[]; occupied: NativeBox[];
  passage?: NativeBox; open?: boolean; firingPlate?: NativeBox;
  landing?: NativeBox; rooms?: NativeBox[];
  chosenIndex: number; selectedIndex: number | null;
  openings: { box: NativeBox; button: NativeBox; point: NativePoint; ink: number;
    active: boolean; present: boolean; symbolPixels: number }[];
}

const box = (b: NativeBox) => b.length === 4 && b.every(n => Number.isSafeInteger(n) && n >= 0) && b[0] <= b[2] && b[1] <= b[3];
const center = ([x, y, r, b]: NativeBox): NativePoint => [Math.floor((x + r) / 2), Math.floor((y + b) / 2)];
const at = (b: NativeBox) => { const [x, y] = center(b); return site(x + 1, y + 1, 'pixel'); };
const same = (a: readonly number[] | undefined, b: readonly number[]) => a?.length === b.length && a.every((n, i) => n === b[i]);
const over = (x: number, b: NativeBox) => x >= b[0] && x <= b[2];

/** Describe the selected branch using its current measurements. A pending
 * symbol is not a crossing, and a held load does not yet occupy a plate. */
export function loadLinkChoiceRationale(f: LoadLinkFacts, evidence: readonly string[]) {
  if (!evidence[0] || !evidence.some(ref => ref && ref !== evidence[0]) || !Number.isSafeInteger(f.footGap) || f.footGap <= 0
    || ![f.actor, f.target, f.goal, ...f.loads, ...f.needsLoad, ...f.occupied, ...(f.rooms ?? [])].every(box)
    || [f.firingPlate, f.passage, f.landing, f.use].some(b => b && !box(b))
    || f.needsLoad.some(b => f.occupied.some(o => same(o, b)))) return;
  const { actor, target, command, kind, point } = f;
  const [x] = center(actor), piece = noun('piece', { modifier: 'moving' }), load = noun('load');
  const holds = action('carry', { subject: piece, object: load });
  const plate = (b: NativeBox) => noun('plate', { location: at(b) });
  const keeps = f.occupied.length ? [check(action('stay', { subject: noun('plate', {
    ...(f.occupied.length > 1 ? { plural: true as const } : {}), location: termList(...f.occupied.map(at)),
  }), state: 'occupied' }))] : [];
  const finish = (key: string, why: Clause[], expected: Clause[]) =>
    choiceRationale('openings.' + key, sentences(...why), { ...f }, evidence, { expected: sentences(...expected, ...keeps) });
  const [entry, other] = f.openings;
  if (f.openings.length && (f.openings.length !== 2 || f.openings.some(o => !box(o.box) || !box(o.button)
    || !Number.isSafeInteger(o.ink) || o.ink < 0 || !Number.isSafeInteger(o.symbolPixels) || o.symbolPixels < 0
    || o.point.length !== 2 || !o.point.every((v, i) => Number.isSafeInteger(v) && v >= o.box[i]! && v <= o.box[i + 2]!))
    || !entry || !other || same(entry.box, other.box) || same(entry.button, other.button) || entry.ink === other.ink)) return;
  if (kind === 'select' || kind === 'place') {
    const o = f.openings[f.chosenIndex];
    if (!o || !entry || !other || command !== 6 || f.openings.findIndex(end => !end.present) !== f.chosenIndex
      || o.symbolPixels || f.openings.filter(end => end.active).length !== 1
      || f.openings.findIndex(end => end.active) !== f.selectedIndex || f.crossed
      || (!f.landing && !f.needsLoad.length)) return;
    const symbol = noun('symbol', { ink: o.ink });
    const control = noun('control', { ink: o.ink, location: at(o.button) });
    const surface = noun('surface', { modifier: 'marked', location: at(o.box) });
    const purpose = f.landing ? action('redirect', { object: noun('fall'), destination: { preposition: 'toward', term: noun('landing', { location: at(f.landing) }) } })
      : f.held ? action('carry', { object: load, destination: { preposition: 'through', term: noun('opening', { modifier: 'paired' }) } })
        : action('bring', { object: load, destination: { preposition: 'to', term: piece } });
    if (kind === 'select') {
      if (o.active || !same(point, center(o.button)) || !same(target, o.button)) return;
      return finish('select_transfer_symbol', [action('lack', { subject: surface, object: symbol }),
        action('select', { object: control, purpose: action('prepare', { object: noun('transfer') }) }),
        action('need', { subject: noun('plan'), object: noun('opening', { modifier: 'both', plural: true }), purpose })],
      [check(action('be', { subject: control, state: 'active' })), check(action('stay', { subject: piece, location: at(actor) }))]);
    }
    if (!o.active || !same(point, o.point) || !same(target, o.box)) return;
    const prediction = [check(action('appear', { subject: symbol, destination: { preposition: 'on', term: surface } })),
      check(action('stay', { subject: piece, location: at(actor) }))];
    if (!f.landing && !f.held && f.openings.some(end => end.present))
      prediction.push(check(action('approach', { subject: load, object: piece })));
    return finish('place_transfer_symbol', [action('be', { subject: control, state: 'active' }),
      action('test', { object: noun('placement', { of: symbol }), destination: { preposition: 'on', term: surface } }),
      action('need', { subject: noun('plan'), object: noun('opening', { modifier: 'both', plural: true }), purpose })], prediction);
  }
  const passage = f.passage && action('be', { subject: noun('passage', { location: at(f.passage) }), state: 'open' });
  const needs = f.needsLoad.some(b => same(b, target));
  const free = f.loads.some(b => same(b, target));
  if (kind === 'take' || kind === 'drop') {
    if (command !== 6 || !f.use || !same(point, center(f.use)) || !f.needsLoad.length) return;
    if (kind === 'take') {
      if (f.held || !free || f.occupied.some(b => over(center(target)[0], b) && target[3] === b[1])) return;
      return finish('take_load_for_support', [
        action('need', { subject: noun('plan'), object: noun('load', { article: 'a' }),
          purpose: action('keep', { object: f.needsLoad.length === 1 ? plate(f.needsLoad[0]!) : noun('plate', { article: 'a' }), state: 'occupied' }) }),
        action('use', { object: noun('control', { location: at(f.use) }), purpose: action('attach', {
          object: noun('load', { modifier: 'nearby', location: at(target) }), destination: { preposition: 'to', term: piece } }) }),
      ], [check(holds), check(action('stay', { subject: piece, location: at(actor) }))]);
    }
    if (!f.held || !needs || !over(x, target)) return;
    const occupation = action('occupy', { subject: load, object: plate(target) });
    return finish('delegate_plate_to_load', [action('release', { object: noun('load', { modifier: 'held' }),
      purpose: relate('when', action('keep', { object: plate(target), state: 'occupied' }), action('leave', { subject: piece })) })],
    [check(occupation), ...(passage && f.needsLoad.length === 1 ? [check(passage)] : [])]);
  }
  const direction = Math.sign(center(target)[0] - x);
  if (point || (kind === 'walk' ? !direction || command !== (direction < 0 ? 3 : 4) : command !== 2)) return;
  const toward = (obj: ReturnType<typeof noun>) => action('approach', { subject: piece, object: obj });
  const use = (purpose: Clause) => action('use', { object: input(command), purpose });
  if (same(target, f.goal) && kind === 'walk') {
    const exit = noun('exit', { modifier: 'marked', location: at(f.goal) });
    const supported = f.landing && f.crossed && actor[3] + f.footGap === f.landing[1] && actor[0] <= f.landing[2] && actor[2] >= f.landing[0];
    if (!supported && (!passage || !f.open || !f.occupied.length || f.needsLoad.length)) return;
    return finish('approach_exit_from_support', [supported
      ? action('support', { subject: noun('landing', { location: at(f.landing!) }), object: piece })
      : action('occupy', { subject: load, object: plate(f.occupied[0]!) }),
      ...(!supported && passage ? [passage] : []), use(action('approach', { object: exit }))],
    [check(toward(exit)), check(action('advance', { subject: noun('contact', { with: exit }), object: noun('level') }))]);
  }
  if (entry && other && !f.crossed && same(entry.box, target)) {
    const opening = noun('opening', { location: at(target) });
    const ready = f.openings.every(o => o.present);
    if (!ready) {
      if (!f.landing || kind !== 'walk') return;
      return finish('align_fall_with_entry', [use(action('align', { object: noun('fall'), destination: { preposition: 'with', term: opening } }))],
        [check(toward(opening))]);
    }
    const peer = noun('opening', { modifier: 'paired', location: at(other.box) });
    return finish('test_transfer_through_pair', [
      action('have', { subject: noun('opening', { modifier: 'both', plural: true }), object: noun('symbol', { article: 'their', plural: true }) }),
      use(action('approach', { object: opening, purpose: action('test', { object: noun('transfer'), destination: { preposition: 'through', term: peer } }) })),
    ], [check(relate('or', toward(opening), action('transfer', { subject: piece, destination: { preposition: 'through', term: peer } }))),
      ...(f.held ? [check(holds)] : [])]);
  }
  if (f.firingPlate && same(target, f.firingPlate) && kind === 'walk' && f.held && !f.crossed) {
    return finish('approach_plate_for_placement', [use(action('approach', { object: plate(target) })),
      action('expose', { subject: plate(target), object: noun('surface', { modifier: 'marked' }), tense: 'may' })],
    [check(toward(plate(target))), check(holds)]);
  }
  if (kind === 'settle') {
    const room = f.rooms?.find(b => over(x, b) && actor[3] <= b[3]);
    const floor = room ? room[3] + 1 : f.landing?.[1] ?? target[1] + 1;
    if (actor[3] + f.footGap >= floor || (!needs && !free && !same(f.landing, target) && !f.rooms?.some(b => same(b, target)))) return;
    const destination = needs ? plate(target) : free ? noun('load', { location: at(target) })
      : same(f.landing, target) ? noun('landing', { location: at(target) }) : noun('compartment', { location: at(target) });
    return finish('settle_before_approach', [use(action('continue', { object: noun('fall') })),
      action('be', { subject: noun('target', { modifier: 'next' }), object: destination })],
    [check(action('move', { subject: piece, origin: at(actor), destination: { preposition: 'toward', term: noun('floor') } })),
      ...(f.held ? [check(holds)] : [])]);
  }
  if (needs && f.held) return finish('align_load_with_plate', [use(action('align', { object: noun('load', { modifier: 'held' }),
    destination: { preposition: 'with', term: plate(target) }, purpose: action('prepare', { object: noun('release') }) }))],
  [check(toward(plate(target))), check(holds)]);
  if (free && !f.held) {
    const cargo = noun('load', { modifier: 'free', location: at(target) });
    return finish('approach_load_for_pickup', [use(action('approach', { object: cargo, purpose: action('prepare', { object: noun('pickup') }) }))],
      [check(toward(cargo))]);
  }
}
