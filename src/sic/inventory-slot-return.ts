import type { NativeRows as Rows, NativeBox as Box, NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { InventoryAccessFacts } from './choice-inventory-access-rationale.ts';
import { action, count, noun, reference, sentences, site, type Clause } from './reasoning-english.ts';

type Output = { facts: object; clause: Clause };
type Slots = {
  stage: string; source: number; slot: number; sourceBox: Box; slotBox: Box;
  contents: (string | number | null)[]; targets: (string | number)[];
  available: boolean[]; active: number | null;
  expectedContents: (string | number | null)[]; expectedAvailable: boolean[]; expectedActive: number | null;
};
const valid = (p: unknown, n: number) => Array.isArray(p) && p.length === n && p.every(Number.isSafeInteger);
const point = (p: unknown): p is Point => valid(p, 2);
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const center = ([l, t, r, b]: Box): Point => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const pixel = ([x, y]: Point) => site(x + 1, y + 1, 'pixel');
const cell = ([row, column]: Point) => site(column + 1, row + 1);
const inside = ([l, t, r, b]: Box, x: number, y: number) => x >= l && x <= r && y >= t && y <= b;
const pad = ([l, t, r, b]: Box, n: number): Box => [l - n, t - n, r + n, b + n];
const validBox = (rows: Rows, box: Box) => valid(box, 4) && box[0] >= 0 && box[1] >= 0 &&
  box[0] <= box[2] && box[1] <= box[3] && box[2] < rows[0]!.length && box[3] < rows.length;
function values(rows: Rows, box: Box, except?: Box): number[] {
  const out: number[] = [];
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++)
    if (!except || !inside(except, x, y)) out.push(rows[y]![x]!);
  return out;
}
const uniform = (v: number[]) => v.every(x => x === v[0]) ? v[0] : undefined;
const equal = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

// The observed selection is an isolated border change. Placement requires
// both ends of the transfer, including the hole in a hollow source.
function token(f: Slots, before: Rows, after: Rows, click: Point): Output | undefined {
  const { sourceBox: src, slotBox: dst, source, slot } = f;
  const selecting = f.stage === 'select_matching_token';
  if (!validBox(before, src) || !validBox(before, dst) || !validBox(before, pad(src, 1)) ||
    !Number.isSafeInteger(slot) || slot < 0 || !Number.isSafeInteger(source) || source < 0 ||
    f.contents?.[slot] !== null || !f.available?.[source] || !same(click, center(selecting ? src : dst))) return;
  const [l, t, r, b] = src, size = r - l + 1;
  const [x, y] = center(dst), shift = Math.floor((size - 1) / 2);
  const target: Box = [x - shift, y - shift, x - shift + size - 1, y - shift + size - 1];
  if (size < 3 || size !== b - t + 1 || !validBox(before, target) ||
    !inside(target, dst[0], dst[1]) || !inside(target, dst[2], dst[3]) ||
    !(target[0] > r + 1 || target[2] < l - 1 || target[1] > b + 1 || target[3] < t - 1)) return;
  const shape = values(before, src), blank = values(before, target);
  const ink = uniform(values(before, src, pad(src, -1)));
  const middle = uniform(values(before, pad(src, -1)));
  const border = uniform(values(before, pad(src, 1), src));
  const returned = uniform(values(after, pad(src, 1), src));
  if (ink === undefined || middle === undefined || border === undefined || returned === undefined ||
    border === returned || ink === border || ink === returned || blank.includes(ink)) return;
  const hollow = ink !== middle;
  const required = f.targets?.[slot];
  if (required !== (hollow ? 'call:' + ink : ink) || (hollow && (selecting ? border : returned) !== middle)) return;
  const square = hollow ? noun('square', { with: noun('center', { article: 'a', modifier: 'empty' }) })
    : noun('square', { modifier: 'solid' });
  const facts = { source, slot, ink, hollow, src, target, border, returned, shape, blank };
  if (selecting) {
    if (f.active !== null || f.expectedActive !== source || f.expectedContents?.[slot] !== null ||
      f.expectedAvailable?.[source] !== true || !equal(shape, values(after, src))) return;
    const outer = pad(src, 1);
    for (let j = 0; j < before.length; j++) for (let i = 0; i < before[j]!.length; i++)
      if (before[j]![i] !== after[j]![i] && !inside(outer, i, j)) return;
    return { facts, clause: sentences(
      action('mark', { subject: noun('border', { modifier: 'changed' }), object: square, location: pixel(center(src)), tense: 'past' }),
      action('confirm', { subject: noun('change', { article: 'this' }), object: noun('selection'), tense: 'past' }),
      action('stay', { subject: reference('slot', slot + 1), state: 'empty', location: pixel(center(dst)), tense: 'past' }),
      action('remain', { subject: noun('slot', { modifier: 'other', plural: true }), state: 'unchanged', tense: 'past' })) };
  }
  if (f.active !== source || f.expectedActive !== null || f.expectedAvailable?.[source] !== false ||
    f.expectedContents?.[slot] !== required || !equal(shape, values(after, target)) || !equal(blank, values(after, src))) return;
  return { facts, clause: sentences(
    action('move', { subject: square, origin: noun('inventory', { location: pixel(center(src)) }),
      destination: { preposition: 'to', term: reference('slot', slot + 1) }, location: pixel(center(dst)), tense: 'past' }),
    action('receive', { subject: noun('slot', { article: 'this' }), object: noun('tile', { modifier: 'required' }), tense: 'past' })) };
}

// Measure the contiguous filled run, including a refill that falls short of
// the projection. A different starting length breaks the meter binding.
function reserve(rows: Rows, [x, y]: Point, ink: number, empty: number) {
  const row = rows[y];
  if (!row || row[x - 1] !== empty) return;
  let end = x;
  while (row[end] === ink) end++;
  return row[end] === empty ? end - x : undefined;
}

// A square marker with a contrasting center must disappear at the origin
// and reappear, unchanged, one lattice step away. Infer the pitch from both
// images. Multiple compatible translations are deliberately inconclusive.
function trace(before: Rows, after: Rows, current: Point, expected: Point, bottom: number) {
  const dy = expected[0] - current[0], dx = expected[1] - current[1];
  if (Math.abs(dx) + Math.abs(dy) !== 1) return;
  const marker = (rows: Rows, x: number, y: number) => {
    const box: Box = [x - 1, y - 1, x + 1, y + 1];
    const middle = rows[y]?.[x];
    if (!validBox(rows, box) || middle === undefined) return;
    const edge = uniform(values(rows, box, [x, y, x, y]));
    return edge !== undefined && edge !== middle ? [edge, middle] : undefined;
  };
  const lost: Point[] = [], gained: Point[] = [];
  for (let y = 1; y < bottom - 1; y++) for (let x = 1; x < before[0]!.length - 1; x++) {
    if (before[y]![x] === after[y]![x]) continue;
    const old = marker(before, x, y), next = marker(after, x, y);
    if (old && !next) lost.push([x, y]);
    if (next && !old) gained.push([x, y]);
  }
  const candidates = [];
  for (const from of lost) for (const to of gained) {
    const pitch = (to[0] - from[0]) * dx + (to[1] - from[1]) * dy;
    if (pitch < 3 || (to[0] - from[0]) !== dx * pitch || (to[1] - from[1]) !== dy * pitch ||
      !equal(marker(before, ...from)!, marker(after, ...to)!)) continue;
    candidates.push({ from, to, pitch });
  }
  return candidates.length === 1 ? candidates[0] : undefined;
}

function emptySlot(rows: Rows, box: Box) {
  // A slot descriptor may stop at the last row of its symbol. Require a
  // complete frame and the surrounding background inside the returned slot.
  const [l, t, r, b] = box, end = t + r - l;
  const full: Box = [l, t, r, end];
  if (r - l < 2 || b > end || end - b > 1 || !validBox(rows, full) || !validBox(rows, pad(full, 1))) return;
  const insideBox = pad(full, -1), edge = uniform(values(rows, full, insideBox));
  const background = uniform(values(rows, pad(full, 1), full));
  if (background === undefined) return;
  return edge !== undefined && edge !== background && uniform(values(rows, insideBox)) === background;
}

function access(f: InventoryAccessFacts, command: number, before: Rows, after: Rows): Output | undefined {
  const { meterAt, current, expected, beforeEnergy, afterEnergy, slotBoxes } = f;
  if (f.input !== 'ACTION' + command || !point(meterAt) || !point(current) || !point(expected) ||
    beforeEnergy === null || beforeEnergy <= 0 || !Number.isSafeInteger(beforeEnergy)) return;
  const [x, y] = meterAt, ink = before[y]?.[x], blank = before[y]?.[x - 1];
  if (ink === undefined || blank === undefined || ink === blank || reserve(before, meterAt, ink, blank) !== beforeEnergy) return;
  const measured = reserve(after, meterAt, ink, blank);
  if (measured === undefined || measured === beforeEnergy) return;
  const slots = slotBoxes ?? [];
  if (!Array.isArray(slots) || !slots.every(box => validBox(before, box))) return;
  const motion = trace(before, after, current, expected, Math.min(y, ...slots.map(box => box[1])));
  if (!motion || motion.pitch % 2 === 0) return;
  const size = Math.floor(motion.pitch / 2);
  const nearby = ([cx, cy]: Point, u: number, v: number) => Math.abs(cx - u) <= size && Math.abs(cy - v) <= size;
  for (let v = 0; v < before.length; v++) for (let u = 0; u < before[v]!.length; u++) {
    if (before[v]![u] === after[v]![u] || nearby(motion.from, u, v) || nearby(motion.to, u, v)) continue;
    if (v === y && u >= x + Math.min(beforeEnergy, measured) && u < x + Math.max(beforeEnergy, measured)) continue;
    if (!slots.some(box => inside(box, u, v))) return;
  }
  const crossing = f.kind === 'unlock' || (f.kind === 'passage' && point(f.target) && same(expected, f.target));
  const changed = slots.map(box => !equal(values(before, box), values(after, box)));
  const account: Clause[] = [
    action('move', { subject: noun('piece', { modifier: 'controlled' }), origin: cell(current),
      destination: { preposition: crossing ? 'into' : 'to', term: crossing
        ? noun('passage', { location: cell(expected) }) : noun('tile', { modifier: 'predicted', location: cell(expected) }) }, tense: 'past' }),
  ];
  const facts = { motion, current, expected, meterAt, beforeEnergy, measured, afterEnergy, changed, slots };
  if (crossing) {
    if (!point(f.crossing) || !same(expected, f.crossing)) return;
    const index = f.objectIndex === undefined ? -1 : f.inventoryBefore?.indexOf(f.objectIndex) ?? -1;
    const relevant = index >= 0 ? index : slots.length === 1 ? 0 : -1;
    const box = slots[relevant];
    if (!box || changed.some((v, i) => v && i !== relevant) || emptySlot(before, box) !== false) return;
    const slot = noun('slot', { location: pixel(center(box)) });
    if (f.opaqueDisplay) {
      const core = uniform(values(before, pad(box, -1)));
      if (core === undefined || core === uniform(values(before, pad(box, 1), box))) return;
    }
    if (changed[relevant]) {
      if (!emptySlot(after, box)) return;
      account.push(action('become', { subject: slot, state: 'empty', tense: 'past' }));
      if (index >= 0 && f.inventoryAfter?.[index] === f.objectIndex) {
        account.push(action('contradict', { subject: noun('change', { article: 'this' }), object: noun('prediction'), tense: 'past' }));
        if (f.milestone === 'deposit') account.push(action('return', { subject: noun('piece'), negative: true, tense: 'can',
          object: noun('object'), destination: { preposition: 'to', term: noun('floor') } }));
        account.push(action('need', { subject: noun('route', { modifier: 'remaining' }), object: noun('revision', { article: undefined }) }));
      } else account.push(action('leave', { subject: noun('object', { modifier: 'held' }), object: noun('inventory'),
        destination: { preposition: 'during', term: noun('crossing') }, tense: 'past' }));
    } else {
      if (index < 0 || f.inventoryAfter?.[index] !== f.objectIndex) return;
      account.push(action('remain', { subject: slot, state: 'occupied', tense: 'past' }));
    }
  } else if (changed.some(Boolean) || f.interaction || f.kind === 'finish') return;
  account.push(action(measured > beforeEnergy ? 'increase' : 'change', {
    subject: noun('reserve'), origin: count('command', beforeEnergy),
    destination: { preposition: 'to', term: count('command', measured) }, tense: 'past' }));
  if (afterEnergy !== null && measured !== afterEnergy) account.push(
    action('predict', { subject: noun('model'), object: count('command', afterEnergy), tense: 'past' }));
  return { facts, clause: sentences(...account) };
}

export function inventorySlotReturn(choice: CapturedChoiceRationale, command: number,
  before: Rows, after: Rows, click?: Point): Output | undefined {
  if (choice.invalid || !before.length || !before[0]?.length || before.length !== after.length ||
    before.some((row, i) => row.length !== before[0]!.length || row.length !== after[i]?.length)) return;
  if (choice.criterion === 'inventory-access.object-match-slot-and-reserve.v1')
    return access(choice.facts as unknown as InventoryAccessFacts, command, before, after);
  if ((choice.criterion === 'slots.select_matching_token' || choice.criterion === 'slots.place_selected_token') &&
    choice.criterion === 'slots.' + choice.facts.stage && command === 6 && point(click))
    return token(choice.facts as unknown as Slots, before, after, click);
}
