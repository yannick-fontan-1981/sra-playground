import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { LinkedSupportLinkPlan } from './linked-support-route.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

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

type Boards = { before: NativeRows; after: NativeRows };
const inside = (room: NativeBox, b: NativeBox) => room[0] <= b[0] && room[1] <= b[1] && room[2] >= b[2] && room[3] >= b[3];
const patch = (rows: NativeRows, [x, y, u, v]: NativeBox) => rows[v]?.[u] === undefined ? [] :
  rows.slice(y, v + 1).map(row => row.slice(x, u + 1));
const retained = (boards: Boards, b: NativeBox) => {
  const pixels = patch(boards.before, b);
  return new Set(pixels.flat()).size > 1 && same(pixels, patch(boards.after, b));
};
const piece = noun('piece', { modifier: 'moving' });
const movement = (from: NativeBox, to: NativeBox) =>
  action('move', { subject: piece, tense: 'past', origin: at(from), destination: { preposition: 'to', term: at(to) } });
const preserved = (kept: NativeBox[]) => action('stay', { subject: noun('plate', {
  ...(kept.length > 1 ? { plural: true as const } : {}), location: termList(...kept.map(at)) }), tense: 'past', state: 'occupied' });

// Settling has a native motion check but no gate measurement. Locate the
// exact sprite once in each view and require the deposited loads in both.
function settling(f: CapturedChoiceRationale['facts'], boards: Boards) {
  const { actor, loads, occupied, rooms, target } = f;
  if (f.kind !== 'settle' || f.held !== false || !box(actor) || !box(target) || !Array.isArray(rooms)
    || !rooms.every(box) || !rooms.some(room => same(room, target))
    || !Array.isArray(loads) || !loads.every(box) || !loads.every(load => retained(boards, load))
    || !Array.isArray(occupied) || !occupied.length || !occupied.every(box)
    || !occupied.every(plate => loads.filter(load => hosts(plate, load)).length === 1)) return;
  const room = rooms.find(b => inside(b, actor));
  if (!room || same(room, target)) return;
  const sprite = patch(boards.before, actor);
  if (new Set(sprite.flat()).size < 2) return;
  const locate = (rows: NativeRows) => {
    const matches: NativeBox[] = [], w = actor[2] - actor[0], h = actor[3] - actor[1];
    for (let y = room[1]; y <= room[3] - h; y++) for (let x = room[0]; x <= room[2] - w; x++) {
      if (sprite.every((line, j) => line.every((ink, i) => rows[y + j]?.[x + i] === ink)))
        matches.push([x, y, x + w, y + h]);
    }
    return matches.length === 1 ? matches[0] : undefined;
  };
  const to = locate(boards.after);
  if (!same(locate(boards.before), actor) || !to || to[1] <= actor[1]) return;
  const free = loads.filter(b => inside(target, b) && !occupied.some(p => hosts(p, b)));
  if (free.length !== 1) return;
  return sentences(movement(actor, to), preserved(occupied),
    action('stay', { subject: noun('load', { modifier: 'free' }), location: at(free[0]!), tense: 'past' }));
}

function crossing(f: CapturedChoiceRationale['facts'], boards: Boards, to: NativeBox, cubes: NativeBox[],
  plates: NativeBox[], held: NativeBox[]) {
  const p = f.plan as LinkedSupportLinkPlan | undefined;
  if (!p || f.kind !== 'walk' || !box(f.actor) || !box(p.actorRoom) || !box(p.destinationRoom)
    || !inside(p.actorRoom, f.actor) || inside(p.actorRoom, to) || !inside(p.destinationRoom, to)
    || p.carried !== false || !box(p.freeLoad) || !inside(p.destinationRoom, p.freeLoad)
    || !cubes.some(b => same(b, p.freeLoad)) || plates.some(plate => hosts(plate, p.freeLoad!))
    || !cubes.every(b => retained(boards, b)) || !held.length || !same(p.occupiedPlates, held)
    || !same(p.emptyPlates, plates.filter(b => !held.includes(b)))
    || !Array.isArray(p.pending) || p.pending.length || !same(p.entry?.box, f.target)
    || !Array.isArray(p.links) || !Array.isArray(p.buttons) || p.entry?.slot === p.exit?.slot) return;
  for (const end of [p.entry, p.exit]) {
    if (!end || !box(end.box) || !same(p.links[end.slot], end.box)) return;
    const ink = p.buttons[end.slot]?.color;
    if (!Number.isSafeInteger(ink) || ![boards.before, boards.after].every(rows =>
      patch(rows, end.box).flat().some(v => v === ink))) return;
  }
  return sentences(movement(f.actor, to), action('reach', { subject: piece, tense: 'past',
    object: noun('compartment', { containing: noun('load', { modifier: 'free', location: at(p.freeLoad) }) }) }),
    preserved(held));
}

// Only the footprint of the moving piece may explain a partial view.
// A hidden cell is neither a visible opening nor a visible obstruction.
function partlyHidden(rows: NativeRows, gate: NativeBox, actor: NativeBox, floor: number) {
  let hidden = 0, visible = 0;
  for (let y = gate[1]; y <= gate[3]; y++) for (let x = gate[0]; x <= gate[2]; x++) {
    const v = rows[y]?.[x];
    if (v === undefined) return false;
    if (v === floor) visible++;
    else if (x >= actor[0] && x <= actor[2] && y >= actor[1] - 1 && y <= actor[3] + 1) hidden++;
    else return false;
  }
  return visible > 0 && hidden > 0;
}

export function observedLinkedSupport(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean,
  boards?: Boards): Clause | undefined {
  const c = receipt.nativeCheck, r = c?.observationFacts, f = choice.facts;
  if (won || !boards || c?.family !== 'sic_link_openings' || c.matched !== true
    || !c.observationRef || !choice.capturedAt.observationRef || c.observationRef === choice.capturedAt.observationRef
    || receipt.fromLevel !== receipt.toLevel || receipt.fromLevel !== choice.capturedAt.level
    || receipt.sequence !== choice.capturedAt.sequence + 1 || receipt.command !== f.command
    || !box(f.actor) || !box(f.target)) return;
  if (!r && choice.criterion === 'openings.settle_before_approach' && c.reason === 'fall_progress_observed'
    && receipt.command === 2) return settling(f, boards);
  if (!r || r.schema !== 'sic.support-return.v1' || !box(r.actor)
    || r.beforeRef !== choice.capturedAt.observationRef || r.afterRef !== c.observationRef
    || !Array.isArray(r.cubes) || !r.cubes.every(box) || !Array.isArray(r.plates) || !r.plates.every(box)
    || typeof r.floor !== 'number' || typeof r.ink !== 'number' || !Number.isSafeInteger(r.floor) || !Number.isSafeInteger(r.ink) || r.floor === r.ink
    || typeof r.open !== 'boolean' || typeof r.carried !== 'boolean') return;
  const plates: NativeBox[] = r.plates, cubes: NativeBox[] = r.cubes;
  const held = plates.filter(p => cubes.some(b => hosts(p, b)));
  if (!plates.length || new Set(plates.map(p => p.join())).size !== plates.length
    || cubes.some(b => plates.filter(p => hosts(p, b)).length > 1)
    || plates.some(p => cubes.filter(b => hosts(p, b)).length > 1)) return;
  if (choice.criterion === 'openings.enter_prepared_link_for_support' && c.reason === 'linked_crossing_observed'
    && !r.carried && (receipt.command === 3 || receipt.command === 4)) return crossing(f, boards, r.actor, cubes, plates, held);
  if (!box(f.passage) || !Array.isArray(f.occupied)) return;
  const prior = f.loads;
  const isExit = choice.criterion === 'openings.leave_occupied_supports_for_exit';
  const open = isExit ? f.passageOpen : f.open;
  const view = gateState(boards.after, f.passage, r.floor, r.ink);
  const hidden = isExit && view === undefined && partlyHidden(boards.after, f.passage, r.actor, r.floor);
  if (typeof open !== 'boolean' || gateState(boards.before, f.passage, r.floor, r.ink) !== open
    || (!hidden && view !== r.open)) return;
  const gate = noun('passage', { location: at(f.passage) });
  const status = open === r.open ? action('stay', { subject: gate, tense: 'past', state: open ? 'open' : 'closed' })
    : action(r.open ? 'open' : 'close', { subject: gate, tense: 'past' });
  const travel = movement(f.actor, r.actor);
  if (isExit) {
    if (c.reason !== 'support_route_progress_observed' || f.kind !== 'supported_exit' || !same(f.plates, plates)
      || f.occupied.length !== plates.length || !f.occupied.every(v => v === true) || !r.open || !open
      || held.length !== plates.length || r.carried || same(f.actor, r.actor)) return;
    return sentences(travel, preserved(held), hidden
      ? relate('so', action('overlap', { subject: piece, object: gate, tense: 'past' }),
        action('be', { subject: noun('opening'), state: 'unconfirmed', tense: 'past' }), 'comma')
      : status);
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
    const aligned = centerX(r.actor) >= f.target[0] && centerX(r.actor) <= f.target[2]
      && (centerX(f.actor) < f.target[0] || centerX(f.actor) > f.target[2]);
    return sentences(travel, aligned
      ? action('align', { subject: noun('load', { modifier: 'held' }), tense: 'past',
        destination: { preposition: 'with', term: plate } })
      : action('carry', { subject: piece, object: load, tense: 'past' }),
      ...(held.length ? [preserved(held)] : []), status);
  }
}
