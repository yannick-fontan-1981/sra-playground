import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { action, color, count, noun, pair, reference, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Region = { box: NativeBox; pixels: number };
type Sample = { x: number; y: number; before: number; settled: number; changes: [number, number][] };
type Response = { largest: Region | null; sample: Sample | null };
type Facts = { changedPixels: number; changedRegions: number; frames: number; changedFrames: number;
  sameCommands: boolean; commandsAfter: readonly string[] };

/** Select a witness from the settled delta alone. At the middle of the left
 * side of its largest patch, sample the nearest changed pixel on that side.
 * No reference to the next command, including when it happens to click here. */
export function recheckResponse(first: NativeRows, second: NativeRows, frames: readonly NativeRows[], largest?: Region): Response {
  if (!largest) return { largest: null, sample: null };
  const [x, top, , bottom] = largest.box;
  let y = top, distance = Infinity;
  for (let row = top; row <= bottom; row++) {
    const d = Math.abs(2 * row - top - bottom);
    if (first[row]![x] !== second[row]![x] && d < distance) { y = row; distance = d; }
  }
  const before = first[y]![x]!, settled = second[y]![x]!;
  const changes: [number, number][] = [];
  let previous = before;
  for (const [i, frame] of frames.entries()) {
    const ink = frame[y]![x]!;
    if (ink !== previous) changes.push([i + 1, ink]);
    previous = ink;
  }
  return { largest, sample: { x, y, before, settled, changes } };
}

const index = (v: unknown) => Number.isSafeInteger(v) && Number(v) >= 0;
export function validRecheck(r: Response, f: Facts) {
  if (!r || !f.frames || f.changedRegions > f.changedPixels) return false;
  if (!f.changedPixels) return f.changedFrames < f.frames && !f.changedRegions && r.largest === null && r.sample === null;
  const s = r.sample, p = r.largest;
  if (!p || !s || !f.changedRegions || !f.changedFrames || !Array.isArray(p.box) || p.box.length !== 4 || !p.box.every(index)
    || ![p.pixels, s.x, s.y, s.before, s.settled].every(index) || p.pixels < 1 || p.pixels > f.changedPixels
    || p.pixels + f.changedRegions - 1 > f.changedPixels || p.pixels * f.changedRegions < f.changedPixels
    || s.before === s.settled || !Array.isArray(s.changes)) return false;
  const [l, t, right, bottom] = p.box;
  if (s.x !== l || s.y < t || s.y > bottom || p.pixels > (right-l+1)*(bottom-t+1)) return false;
  let last = 0, ink = s.before;
  for (const change of s.changes) {
    if (!Array.isArray(change) || change.length !== 2 || !change.every(index) || change[0] <= last || change[0] > f.frames || change[1] === ink) return false;
    [last, ink] = change;
  }
  return ink === s.settled;
}

export function describeRecheck(r: Response, f: Facts, command: Term) {
  const clauses: Clause[] = [];
  if (r.largest && r.sample) {
    const { box: [l, t, right, bottom], pixels } = r.largest;
    const { x, y, before, settled, changes } = r.sample;
    const point = site(x+1, y+1, 'pixel');
    clauses.push(action('change', { subject: point, origin: color(before), destination: { preposition: 'to', term: color(settled) }, tense: 'past' }));
    const flashes = changes.filter(([, ink]) => ink !== before && ink !== settled);
    if (flashes.length && flashes.length <= 2) {
      const [first, second] = flashes;
      if (first && second && first[1] === second[1]) {
        clauses.push(action('become', { subject: point, object: color(first[1]), manner: 'temporarily',
          destination: { preposition: 'in', term: pair(reference('frame', first[0]), reference('frame', second[0])) }, tense: 'past' }));
      } else for (const [frame, ink] of flashes) clauses.push(action('become', { subject: point, object: color(ink), manner: 'temporarily',
        destination: { preposition: 'in', term: reference('frame', frame) }, tense: 'past' }));
    }
    if (changes.length > 1) clauses.push(action('show', { subject: noun('frame', { modifier: 'final' }), object: color(settled), location: point, tense: 'past' }));
    clauses.push(action('contain', { subject: noun('region', { modifier: 'largest' }), object: count('pixel', pixels, undefined, 'connected'),
      origin: site(l+1, t+1, 'pixel'), destination: { preposition: 'to', term: site(right+1, bottom+1, 'pixel') }, tense: 'past' }));
    if (f.changedRegions > 1) clauses.push(action('change', { subject: count('region', f.changedRegions-1, undefined, 'other'), tense: 'past' }));
  } else {
    if (f.changedFrames) clauses.push(action('change', { subject: noun('board'), manner: 'temporarily',
      destination: { preposition: 'in', term: count('frame', f.changedFrames, f.frames) }, tense: 'past' }));
    clauses.push(action('leave', { subject: command, object: noun('board', { modifier: 'settled' }), state: 'unchanged', tense: 'past' }));
    if (!f.changedFrames) clauses.push(action('show', { subject: f.frames === 1 ? noun('frame', { modifier: 'returned' }) : count('frame', f.frames, undefined, 'returned'),
      object: noun('change', { article: 'no', modifier: 'visible' }), tense: 'past' }));
  }
  const n = f.commandsAfter.length;
  clauses.push(f.sameCommands ? action('stay', { subject: count('command', n, n > 1 ? n : undefined, 'available'), state: 'unchanged', tense: 'past' })
    : action('change', { subject: noun('command', { plural: true, modifier: 'available' }), tense: 'past' }));
  return sentences(...clauses);
}
