import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { ContactChoiceFacts } from './choice-route-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, input, noun, pair, relate, sentences, site } from './reasoning-english.ts';

const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2
  && v.every(n => Number.isSafeInteger(n) && n >= 0);
const same = (a: NativePoint, b: unknown) => point(b) && a[0] === b[0] && a[1] === b[1];
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const fingerprint = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);

type Pose = { pieces?: NativePoint[]; selected?: number };

// Both the click and the route have to identify the same piece. In this
// representation the route stores top-left corners, the click targets a center.
function selection(f: ContactChoiceFacts) {
  const start = f.before as Pose, end = f.expected as Pose, model = f.model as { pitch: number; color: number };
  if (f.kind !== 'pair' || !f.selecting || f.contact || !Array.isArray(f.plan)
    || !Number.isSafeInteger(f.remaining) || f.remaining < 1 || f.remaining > f.plan.length
    || !model || !Number.isSafeInteger(model.pitch) || model.pitch < 3 || model.pitch % 2 !== 1
    || !Number.isSafeInteger(model.color) || model.color < 0) return;
  const index = f.plan.length - f.remaining, leg = f.plan[index];
  const i = start?.selected, j = end?.selected, pieces = start?.pieces;
  if (leg?.input !== 'ACTION6' || !point(leg.click) || (i !== -1 && i !== 0 && i !== 1) || (j !== 0 && j !== 1)
    || i === j || leg.position?.selected !== j || !Array.isArray(pieces) || pieces.length !== 2
    || end.pieces?.length !== 2 || leg.position.pieces?.length !== 2
    || !pieces.every((p, k) => point(p) && same(p, end.pieces![k]) && same(p, leg.position.pieces[k]))) return;
  const pitch = model.pitch, half = Math.floor(pitch / 2);
  const center = ([x, y]: NativePoint): NativePoint => [x + half, y + half];
  const at = center(pieces[j]!), other = center(pieces[1 - j]!);
  if (!same(at, leg.click) || Math.max(Math.abs(at[0] - other[0]), Math.abs(at[1] - other[1])) < pitch) return;
  return { i, j, at, other, pitch, half, center, color: model.color, next: f.plan[index + 1] };
}

/** A forecast from the already retained next command, never the next receipt. */
export function contactSelectionWhy(f: ContactChoiceFacts, evidence: readonly string[]) {
  const s = evidence.length && selection(f);
  if (!s) return;
  const { j, at, other, pitch, center, next } = s;
  if (!next || next.click || next.contact != null || next.position?.selected !== j
    || next.position.pieces?.length !== 2 || !point(next.position.pieces[j]) || !point(next.position.pieces[1 - j])
    || !same(other, center(next.position.pieces[1 - j])) || !/^ACTION[1-4]$/.test(next.input)) return;
  const destination = center(next.position.pieces[j]), command = Number(next.input.slice(6));
  const [dx, dy] = ([[0, -1], [0, 1], [-1, 0], [1, 0]] as const)[command - 1]!;
  if (!same(destination, [at[0] + dx * pitch, at[1] + dy * pitch]) || same(destination, other)) return;
  return sentences(action('select', { object: noun('piece', { location: pixel(at) }),
    destination: { preposition: 'for', term: noun('step', { modifier: 'next' }) } }),
  action('use', { subject: noun('plan'), object: input(command),
    purpose: action('move', { object: noun('piece', { article: 'this' }), destination: { preposition: 'to', term: pixel(destination) } }) }));
}

/** The matching positions alone say nothing about the two central marks.
 * Require two intact rings and a color transition at each center. A third,
 * unrelated change must be reported separately, never as a selection pixel. */
export function observedContactSelection(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  { before, after }: { before: NativeRows; after: NativeRows }) {
  const check = receipt.nativeCheck, at = choice.capturedAt;
  const f = choice.facts as unknown as ContactChoiceFacts;
  const packed = f.kind === 'contact_route';
  if (!(choice.criterion === 'contacts.select_next_contributor' && receipt.command === 6 || packed && !f.selecting
    && ['contacts.prepare_reachable_transfer','contacts.park_before_selection','contacts.follow_complete_fitting_route'].includes(choice.criterion))
    || !choice.expected
    || receipt.restart || receipt.gameOver || !receipt.sessionId || receipt.fromLevel !== at.level || receipt.toLevel !== at.level
    || receipt.sequence !== at.sequence + 1 || !choice.evidence.includes(at.observationRef)
    || check?.family !== 'sic_translate_coupled_pieces' || check.matched !== true || !(packed ? ['compare_carrier_and_contact_piece_poses', 'carrier_selection_confirmed', 'carrier_moved_and_cargo_preserved'].includes(check.reason ?? '') : check.reason === 'piece_positions_observed')
    || check.experimentVerdict === 'undecided' || !check.boardFingerprint || !before[0]?.length || before.length !== after.length
    || !before.every((row, y) => row.length === before[0]!.length && row.length === after[y]?.length)) return;
  const prefix = receipt.sessionId + ':epoch:' + at.level + ':revision:';
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(at.observationRef)?.[1];
  if (!revision || at.observationRef !== prefix + revision + ':frame:' + fingerprint(before)
    || check.observationRef !== prefix + (Number(revision) + 1) + ':frame:' + check.boardFingerprint
    || check.boardFingerprint !== fingerprint(after)) return;
  if (packed) return rectangularReading(f, receipt, before, after);
  const s = selection(f);
  if (!s || !same(s.at, receipt.clickPosition)) return;
  const { half, color } = s;
  for (const [x, y] of [s.at, s.other]) {
    if (x < half || y < half || x + half >= before[0].length || y + half >= before.length) return;
    for (let dx = -half; dx <= half; dx++) for (let dy = -half; dy <= half; dy++) {
      if (!dx && !dy) continue;
      if (before[y + dy]![x + dx] !== color || after[y + dy]![x + dx] !== color) return;
    }
  }
  const ink = (rows: NativeRows, [x, y]: NativePoint) => rows[y]![x]!;
  const a = ink(before, s.at), b = ink(before, s.other), c = ink(after, s.at), d = ink(after, s.other);
  if ([a, b, c, d].includes(color) || a === b || c === d || b !== c || (s.i !== -1 && a !== d)) return;
  let extra: NativePoint | undefined;
  for (let y = 0; y < before.length; y++) for (let x = 0; x < before[y]!.length; x++) {
    if (before[y]![x] === after[y]![x] || same(s.at, [x, y]) || same(s.other, [x, y])) continue;
    if (extra) return;
    extra = [x, y];
  }
  return sentences(relate('while', action('change', { subject: noun('mark', { modifier: 'central', plural: true,
    location: pair(pixel(s.at), pixel(s.other)) }), tense: 'past' }),
  action('stay', { subject: count('piece', 2, 2), manner: 'in place', tense: 'past' })),
  action('support', { subject: noun('change', { article: 'this' }), object: noun('selection', { location: pixel(s.at) }), tense: 'past' }),
  ...(extra ? [action('change', { subject: pixel(extra), destination: { preposition: 'outside', term: count('piece', 2, 2) }, tense: 'past' })] : []));
}

type Rectangles = {
  width: number; height: number; origin: NativePoint; paint: number; selectedInk: number;
  calibration: { pitch: number }; pieces: { width: number; height: number }[];
};
type Packed = { pieces: number[]; selected: number };
const natural = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;

/** Packed routes use the top left of each piece as an address. The actual
 * centre can be one pixel, a segment or a block. Verify the entire outline,
 * the central pixels and the remaining pieces on both public frames. */
function rectangularReading(f: ContactChoiceFacts, receipt: DirectionalReturn, before: NativeRows, after: NativeRows) {
  const m = f.model as Rectangles, pitch = m?.calibration?.pitch;
  const a = f.before as Packed, b = f.expected as Packed;
  if (f.kind !== 'contact_route' || f.contact || !natural(pitch) || pitch < 3 || !point(m.origin)
    || !natural(m.width) || !natural(m.height) || !natural(m.paint) || !natural(m.selectedInk) || m.paint === m.selectedInk
    || !Array.isArray(m.pieces) || m.pieces.length < 2 || !Array.isArray(f.plan) || !natural(f.remaining)
    || ![a, b].every(p => natural(p?.selected) && p.selected < m.pieces.length && Array.isArray(p.pieces) && p.pieces.length === m.pieces.length)) return;
  const leg = f.plan[f.plan.length - f.remaining];
  if (leg?.input !== 'ACTION' + receipt.command || leg.contact != null || JSON.stringify(leg.position) !== JSON.stringify(b)
    || f.selecting !== (a.selected !== b.selected) || f.selecting !== (receipt.command === 6)
    || a.pieces.some((p, i) => (p !== b.pieces[i]) !== (!f.selecting && i === a.selected))) return;
  const corners = (pose: Packed, rows: NativeRows) => {
    const origins: NativePoint[] = [], marked = new Set<number>(), occupied = new Set<number>();
    for (const [k, p] of pose.pieces.entries()) {
      const shape = m.pieces[k];
      if (!natural(p) || p >= m.width * m.height || !natural(shape?.width) || !natural(shape?.height)
        || !shape.width || !shape.height || p % m.width + shape.width > m.width || Math.floor(p / m.width) + shape.height > m.height) return;
      const x = m.origin[0] + p % m.width * pitch, y = m.origin[1] + Math.floor(p / m.width) * pitch;
      const w = pitch * shape.width, h = pitch * shape.height;
      if (x + w > rows[0]!.length || y + h > rows.length) return;
      origins.push([x, y]);
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
        const index = (y + dy) * rows[0]!.length + x + dx, ink = rows[y + dy]![x + dx]!;
        if (occupied.has(index)) return;
        occupied.add(index);
        if (Math.abs(2 * dx + 1 - w) <= 1 && Math.abs(2 * dy + 1 - h) <= 1) {
          if (ink === m.paint || (ink === m.selectedInk) !== (pose.selected === k)) return;
          if (pose.selected === k) marked.add(index);
        } else if (ink !== m.paint) return;
      }
    }
    return { origins, marked, occupied };
  };
  const old = corners(a, before), now = corners(b, after);
  if (!old || !now) return;
  const from = old.origins[a.selected]!, to = now.origins[b.selected]!, n = a.pieces.length;
  if (f.selecting) {
    const click = receipt.clickPosition, shape = m.pieces[b.selected]!;
    if (!point(click) || click[0] < to[0] || click[0] >= to[0] + shape.width * pitch
      || click[1] < to[1] || click[1] >= to[1] + shape.height * pitch) return;
    let extra: NativePoint | undefined;
    for (let y = 0; y < before.length; y++) for (let x = 0; x < before[y]!.length; x++) {
      const index = y * before[0]!.length + x;
      if (old.marked.has(index) || now.marked.has(index) || before[y]![x] === after[y]![x]) continue;
      if (extra || old.occupied.has(index)) return;
      extra = [x, y];
    }
    return sentences(action('move', { subject: noun('mark', { modifier: 'central' }),
      origin: noun('piece', { location: pixel(from) }), destination: { preposition: 'to', term: noun('piece', { location: pixel(to) }) }, tense: 'past' }),
      action('stay', { subject: count('piece', n, n), manner: 'in place', tense: 'past' }),
      ...(extra ? [action('change', { subject: pixel(extra), destination: { preposition: 'outside', term: count('piece', n, n) }, tense: 'past' })] : []));
  }
  if (![1, 2, 3, 4].includes(receipt.command) || Math.abs(from[0] - to[0]) + Math.abs(from[1] - to[1]) !== pitch) return;
  // A replicated patch at both locations cannot establish motion.
  if (![...old.occupied].some(k => !now.occupied.has(k) && after[Math.floor(k / before[0]!.length)]![k % before[0]!.length] !== m.paint)
    || ![...now.occupied].some(k => !old.occupied.has(k) && before[Math.floor(k / before[0]!.length)]![k % before[0]!.length] !== m.paint)) return;
  return sentences(action('move', { subject: noun('piece', { modifier: 'selected' }), origin: pixel(from),
    destination: { preposition: 'to', term: pixel(to) }, tense: 'past' }),
  action('stay', { subject: count('piece', n - 1, undefined, 'other'), manner: 'in place', tense: 'past' }));
}
