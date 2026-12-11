import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, color, count, noun, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

interface Target {
  point: NativePoint; size: NativePoint; expected: number;
  bounds: readonly [number, number, number, number]; // exclusive right and bottom
}

export function checkRewrite(repair: Target, before: NativeRows, after: NativeRows) {
  const [x, y] = repair.point, [width, height] = repair.size;
  const [left, top, right, bottom] = repair.bounds;
  let fieldMatched = before.length === after.length;
  let peripheralChanges = 0;
  let otherFieldPixelsChanged = 0;
  before.forEach((row, yy) => row.forEach((value, xx) => {
    const returned = after[yy]?.[xx];
    if (xx < left || right <= xx || yy < top || bottom <= yy) {
      if (returned !== value) peripheralChanges++;
      return;
    }
    const target = x <= xx && xx < x + width && y <= yy && yy < y + height;
    if (!target && returned !== value) otherFieldPixelsChanged++;
    if (returned !== (target ? repair.expected : value)) fieldMatched = false;
  }));
  return { fieldMatched, peripheralChanges, otherFieldPixelsChanged };
}

const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const pair = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(natural);
const ordered = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0
  && v.every((n, i) => natural(n) && (!i || n > v[i - 1]));

/** The native board check and the reader use the same field boundary. The
 * official result never substitutes for the local recoloring on the old board. */
export function fieldRepairReturn(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
  boards?: { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] }): Clause | undefined {
  if (!boards || choice.criterion !== 'field-repair.model-consensus-and-independent-rewrite.v1') return;
  const { nativeCheck, sessionId, fromLevel, toLevel, clickPosition } = receipt;
  const { observationRef, sequence, level } = choice.capturedAt;
  const nextRef = nativeCheck?.observationRef;
  if (!nextRef || !sessionId || nativeCheck?.family !== 'sic_field_repair' || receipt.restart || receipt.gameOver
    || receipt.command !== 6 || !pair(clickPosition) || sequence + 1 !== receipt.sequence || fromLevel !== level
    || !observationRef.startsWith(sessionId + ':epoch:' + level + ':revision:')
    || !nextRef.startsWith(sessionId + ':epoch:' + toLevel + ':revision:')
    || (won ? nativeCheck.reason !== 'official_boundary'
      : level !== toLevel || nativeCheck.matched !== true || nativeCheck.reason !== 'local_correspondence_restored')) return;
  const previous = /:revision:(\d+):frame:[a-f0-9]+$/.exec(observationRef);
  const next = /:revision:(\d+):frame:([a-f0-9]+)$/.exec(nextRef);
  if (!previous || !next || Number(previous[1]) + 1 !== Number(next[1])
    || nativeCheck.boardFingerprint && nativeCheck.boardFingerprint !== next[2]) return;
  const { point, size, click, expected, before, modelInputs } = choice.facts;
  const fields = (modelInputs as { fields?: unknown } | null)?.fields;
  if (!Array.isArray(fields) || fields.length !== 1 || !pair(point) || !pair(size) || !pair(click)
    || !natural(expected) || !natural(before) || expected === before || click.join() !== clickPosition.join()) return;
  const { xs, ys, size: fieldSize } = fields[0] ?? {};
  if (!ordered(xs) || !ordered(ys) || !pair(fieldSize) || fieldSize.join() !== size.join()) return;
  const [x, y] = point, [w, h] = size;
  if (!xs.includes(x) || !ys.includes(y) || !w || !h || click[0] < x || click[0] >= x + w || click[1] < y || click[1] >= y + h) return;
  const left = xs[0]!, top = ys[0]!, right = xs.at(-1)! + w, bottom = ys.at(-1)! + h;
  const source = boards.before;
  if (bottom > source.length || source.some(row => row.length < right)) return;
  for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) if (source[r]![c] !== before) return;
  const target: Target = { point, size, expected, bounds: [left, top, right, bottom] };
  const compare = (frame: NativeRows) => frame.length === source.length && frame.every((row, i) => row.length === source[i]!.length)
    ? checkRewrite(target, source, frame) : undefined;
  const frames = boards.frames ?? [];
  // A settled board must still show the whole change. At a boundary the new
  // level may have replaced it, so require an old-board animation witness.
  const boundary = won ? firstSceneChange(source, frames) : -1;
  const settled = !won ? compare(boards.after) : undefined;
  if (!won && !settled?.fieldMatched) return;
  const index = frames.findIndex((frame, i) => (boundary < 0 || i < boundary)
    && (!won || level === toLevel || i < frames.length - 1 && frame.some((row, r) => row.some((ink, c) => ink !== boards.after[r]?.[c])))
    && (won ? compare(frame)?.fieldMatched : frame.length === boards.after.length
      && frame.every((row, r) => row.length === boards.after[r]?.length && row.every((ink, c) => ink === boards.after[r]?.[c]))));
  if (won && index < 0) return;
  const measured = settled ?? compare(frames[index]!);
  if (!measured?.fieldMatched) return;
  const changed = action('change', { subject: noun('cell', { location: site(x + 1, y + 1, 'pixel') }),
    origin: color(before), destination: { preposition: 'to', term: color(expected) }, tense: 'past' });
  const findings: Clause[] = [index < 0 ? changed
    : action('confirm', { subject: reference('frame', index + 1), content: changed, tense: 'past' }),
    action('stay', { subject: noun('rest', { of: noun('pattern') }), state: 'unchanged', tense: 'past' })];
  if (measured.peripheralChanges) findings.push(action('change', { subject: count('pixel', measured.peripheralChanges),
    destination: { preposition: 'outside', term: noun('pattern') }, tense: 'past' }));
  if (won) findings.push(action('complete', { subject: such('SIC'), object: reference('level', level), tense: 'past' }));
  return sentences(...findings);
}
