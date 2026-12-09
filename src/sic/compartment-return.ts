import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { action, check, color, count, noun, reference, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

export interface CompartmentLocalPatch {
  readonly box: NativeBox;
  readonly pixels: number;
  readonly changes: readonly (readonly [number, number, number])[];
}

/** Describe only changes in the region the native guard actually compared.
 * The connected patches and their exact color transitions are observations;
 * they are not evidence that material was transferred between compartments. */
export function measureCompartmentLocalPatches(before: NativeRows, after: NativeRows, window: NativeBox): CompartmentLocalPatch[] {
  const width = before[0]!.length, changed = new Set<number>();
  for (let y = window[1]; y <= window[3]; y++) for (let x = window[0]; x <= window[2]; x++) {
    if (before[y]![x] !== after[y]![x]) changed.add(y * width + x);
  }
  const patches: CompartmentLocalPatch[] = [];
  while (changed.size) {
    const first = changed.values().next().value!, pending = [first];
    changed.delete(first);
    let left = width, top = before.length, right = 0, bottom = 0;
    const counts = new Map<string, [number, number, number]>();
    for (let index = 0; index < pending.length; index++) {
      const x = pending[index]! % width, y = Math.floor(pending[index]! / width);
      left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
      const from = before[y]![x]!, to = after[y]![x]!;
      const key = from + ':' + to, entry = counts.get(key);
      if (entry) entry[2]++; else counts.set(key, [from, to, 1]);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx! >= window[0] && nx! <= window[2] && ny! >= window[1] && ny! <= window[3]
          && changed.delete(ny! * width + nx!)) pending.push(ny! * width + nx!);
      }
    }
    patches.push({ box: [left, top, right, bottom], pixels: pending.length, changes: [...counts.values()].sort((a, b) => b[2] - a[2]) });
  }
  return patches.sort((a, b) => b.pixels - a.pixels);
}

export interface CompartmentContents {
  readonly box: NativeBox;
  readonly filled: number;
  readonly contents: readonly (readonly [number, number])[];
}
export interface CompartmentComparison {
  readonly role: 'selected' | 'outlet' | 'other';
  readonly before: CompartmentContents;
  readonly after: CompartmentContents | null;
  readonly wasMarked?: boolean;
  readonly isMarked?: boolean;
}
export interface CompartmentReturnFacts {
  readonly schema: 'sic.compartment-return.v1';
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly mark: number;
  readonly selected: CompartmentComparison;
  readonly compared: readonly CompartmentComparison[];
  readonly localChanged: boolean;
  readonly measurementWindow?: NativeBox;
  readonly localPatches?: readonly CompartmentLocalPatch[];
  readonly batchUnresolved: boolean;
  readonly completion?: { readonly level: number; readonly animationFrame: number };
}

/** Preserve the measurements actually used by the selected owner. This reader
 * does not infer a material transfer from the broader native changed-region
 * guard, or turn a missing correspondence into an empty compartment. */
export function readCompartmentReturn(value: unknown, beforeRef: string, afterRef: string): CompartmentReturnFacts | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const f = value as CompartmentReturnFacts;
  if (f.schema !== 'sic.compartment-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !Number.isSafeInteger(f.mark) || typeof f.localChanged !== 'boolean' || typeof f.batchUnresolved !== 'boolean') return;
  const content = (v: CompartmentContents | null): v is CompartmentContents => !!v && typeof v === 'object'
    && Array.isArray(v.box) && v.box.length === 4 && v.box.every(Number.isSafeInteger)
    && v.box[0] <= v.box[2] && v.box[1] <= v.box[3]
    && Number.isSafeInteger(v.filled) && v.filled >= 0 && Array.isArray(v.contents)
    && v.contents.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isSafeInteger) && pair[1] >= 0)
    && new Set(v.contents.map(pair => pair[0])).size === v.contents.length
    && v.contents.reduce((n, pair) => n + pair[1], 0) === v.filled;
  const compared = (v: CompartmentComparison) => !!v && ['selected', 'outlet', 'other'].includes(v.role)
    && content(v.before) && (v.after === null || content(v.after))
    && (v.wasMarked === undefined || typeof v.wasMarked === 'boolean')
    && (v.isMarked === undefined || typeof v.isMarked === 'boolean');
  if (!compared(f.selected) || !Array.isArray(f.compared) || f.compared.length > 16 || !f.compared.every(compared)) return;
  if (f.localPatches && (!f.localChanged || !Array.isArray(f.measurementWindow) || f.measurementWindow.length !== 4
    || !f.measurementWindow.every(Number.isSafeInteger) || f.measurementWindow[0] > f.measurementWindow[2]
    || f.measurementWindow[1] > f.measurementWindow[3] || !Array.isArray(f.localPatches) || f.localPatches.some((patch: CompartmentLocalPatch) =>
    !Array.isArray(patch.box) || patch.box.length !== 4 || !patch.box.every(Number.isSafeInteger)
    || patch.box[0] > patch.box[2] || patch.box[1] > patch.box[3]
    || patch.box[0] < f.measurementWindow![0] || patch.box[1] < f.measurementWindow![1]
    || patch.box[2] > f.measurementWindow![2] || patch.box[3] > f.measurementWindow![3]
    || !Number.isSafeInteger(patch.pixels) || patch.pixels < 1 || !Array.isArray(patch.changes)
    || patch.changes.some((change: readonly number[]) => !Array.isArray(change) || change.length !== 3 || !change.every(Number.isSafeInteger)
      || change[0] === change[1] || change[2] < 1)
    || patch.changes.reduce((n: number, change: readonly number[]) => n + change[2]!, 0) !== patch.pixels))) return;
  if (f.completion && (!Number.isSafeInteger(f.completion.level) || f.completion.level < 1
    || !Number.isSafeInteger(f.completion.animationFrame) || f.completion.animationFrame < 1
    || f.selected.role !== 'outlet' || !f.selected.after || f.selected.after.filled !== 0 || !f.selected.before.filled)) return;
  return f;
}

function subject(part: CompartmentComparison): Term {
  return noun(part.role === 'outlet' ? 'outlet' : 'compartment', {
    ...(part.role === 'outlet' ? {} : { modifier: part.role }),
    location: site(part.before.box[0] + 1, part.before.box[1] + 1, 'pixel'),
  });
}
function material(contents: CompartmentContents): Term {
  if (contents.filled === 0) return { ...count('pixel', 0, undefined, 'material'), quantity: 'no' };
  const items = contents.contents.filter(([, amount]) => amount > 0).map(([ink, amount]) => ({ ...count('pixel', amount), ink }));
  return items.length === 1 ? items[0]! : termList(...items);
}
const unchanged = (part: CompartmentComparison) => !!part.after
  && part.before.contents.length === part.after.contents.length
  && part.before.contents.every(([ink, amount]) => part.after!.contents.some(([other, n]) => ink === other && n === amount));

export function composeCompartmentReturn(f: CompartmentReturnFacts): Clause {
  const clauses: Clause[] = [];
  for (const part of [f.selected, ...f.compared]) {
    const named = subject(part);
    if (!part.after) {
      clauses.push(action('identify', { subject: such('SIC'), object: named, negative: true, tense: 'past',
        destination: { preposition: 'in', term: noun('board', { modifier: 'return' }) } }));
      continue;
    }
    if (unchanged(part)) clauses.push(part.after.filled === 0
      ? action('stay', { subject: named, state: 'empty', tense: 'past' })
      : action('keep', { subject: named, object: material(part.after), tense: 'past' }));
    else if (part.after.filled === 0) clauses.push(action('become', { subject: named, state: 'empty', tense: 'past' }),
      action('hold', { subject: such('it'), object: material(part.before),
        destination: { preposition: 'before', term: noun('command') }, tense: 'past' }));
    else if (part.before.filled === 0) clauses.push(action('fill', { subject: named,
      destination: { preposition: 'with', term: material(part.after) }, tense: 'past' }));
    else clauses.push(action('hold', { subject: named, object: material(part.after) }),
      action('hold', { subject: such('it'), object: material(part.before),
        destination: { preposition: 'before', term: noun('command') }, tense: 'past' }));
    if (part.wasMarked !== undefined && part.isMarked !== undefined && part.wasMarked !== part.isMarked) {
      clauses.push(action(part.isMarked ? 'appear' : 'disappear', {
        subject: noun('mark', { ink: f.mark, article: 'its' }), tense: 'past' }));
    } else if (part.wasMarked && part.isMarked) {
      clauses.push(action('stay', { subject: noun('mark', { ink: f.mark, article: 'its' }), state: 'visible', tense: 'past' }));
    }
  }
  if (f.completion) {
    clauses.push(action('show', { subject: reference('frame', f.completion.animationFrame),
      object: noun('outlet', { modifier: 'empty', location: site(f.selected.before.box[0] + 1, f.selected.before.box[1] + 1, 'pixel') }),
      destination: { preposition: 'before', term: noun('transition', { of: noun('board') }) }, tense: 'past' }));
    clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completion.level), tense: 'past' }));
  } else {
    if (f.localChanged && unchanged(f.selected) && f.selected.wasMarked === f.selected.isMarked) {
      if (f.localPatches?.length) {
        for (const patch of f.localPatches.slice(0, 3)) {
          const inside = patch.box[0] >= f.selected.before.box[0] && patch.box[1] >= f.selected.before.box[1]
            && patch.box[2] <= f.selected.before.box[2] && patch.box[3] <= f.selected.before.box[3];
          const place = { location: site(patch.box[0] + 1, patch.box[1] + 1, 'pixel'),
            ...(inside ? { of: noun('compartment', { modifier: 'selected' }) } : {}) };
          const named = noun('patch', place);
          const only = patch.changes.length === 1 ? patch.changes[0] : undefined;
          if (only) clauses.push(action('change', { subject: noun('patch', { ink: only[0], ...place }),
            destination: { preposition: 'to', term: color(only[1]) }, extent: count('pixel', only[2]), tense: 'past' }));
          else clauses.push(action('change', { subject: named,
            origin: termList(...patch.changes.map(([from, , amount]) => ({ ...count('pixel', amount), ink: from }))),
            destination: { preposition: 'to', term: termList(...patch.changes.map(([, to, amount]) => ({ ...count('pixel', amount), ink: to }))) }, tense: 'past' }));
        }
        if (f.localPatches.length > 3) clauses.push(action('change', { subject: count('patch', f.localPatches.length - 3, undefined, 'other'),
          destination: { preposition: 'in', term: noun('region', { modifier: 'compared' }) }, tense: 'past' }));
      } else clauses.push(action('change', { subject: noun('region', { modifier: 'nearby' }), tense: 'past' }));
    }
    if (f.batchUnresolved) clauses.push(action('remain', { subject: noun('effect', { of: noun('batch', { modifier: 'current' }) }), state: 'unconfirmed' }),
      action('identify', { subject: such('SIC'), object: noun('compartment', { article: 'this' }), tense: 'must',
        purpose: check(action('move', { subject: noun('batch', { article: 'this' }), object: noun('material'), tense: 'past' })) }));
    // Simultaneous changes alone do not establish where the material went.
    if (f.selected.role !== 'outlet' && !f.batchUnresolved) {
      const gained = f.compared.find(part => part.before.filled === 0 && part.after && part.after.filled > 0);
      const emptied = f.selected.before.filled > 0 && f.selected.after?.filled === 0;
      const mismatched = gained?.after && emptied && (gained.after.filled !== f.selected.before.filled
        || f.selected.before.contents.some(([ink, amount]) => !gained.after!.contents.some(([other, n]) => ink === other && n === amount)));
      const unconfirmed = action('confirm', { subject: noun('return', { article: 'this' }), object: noun('transfer', { article: 'a' }),
        destination: { preposition: 'to', term: noun('compartment', { modifier: 'different', article: 'a' }) }, negative: true, tense: 'past' });
      clauses.push(mismatched ? relate('so', action('match', { subject: material(f.selected.before), object: material(gained!.after!), negative: true }),
        unconfirmed, 'comma') : unconfirmed);
    }
    clauses.push(action('advance', { subject: noun('level'), negative: true, tense: 'past' }));
  }
  return sentences(...clauses);
}
