import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import { action, check, count, noun, reference, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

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
  return contents.filled === 0 ? { ...count('pixel', 0, undefined, 'material'), quantity: 'no' }
    : termList(...contents.contents.filter(([, amount]) => amount > 0).map(([ink, amount]) => ({ ...count('pixel', amount), ink })));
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
      clauses.push(action('change', { subject: noun('region', { modifier: 'nearby' }), tense: 'past' }));
    }
    if (f.batchUnresolved) clauses.push(action('remain', { subject: noun('effect', { of: noun('batch', { modifier: 'current' }) }), state: 'unconfirmed' }),
      action('identify', { subject: such('SIC'), object: noun('compartment', { article: 'this' }), tense: 'must',
        purpose: check(action('move', { subject: noun('batch', { article: 'this' }), object: noun('material'), tense: 'past' })) }));
    // Simultaneous changes alone do not establish where the material went.
    if (f.selected.role !== 'outlet' && !f.batchUnresolved) clauses.push(action('confirm', { subject: noun('return', { article: 'this' }), object: noun('transfer', { article: 'a' }),
      destination: { preposition: 'to', term: noun('compartment', { modifier: 'different', article: 'a' }) }, negative: true, tense: 'past' }));
    clauses.push(action('advance', { subject: noun('level'), negative: true, tense: 'past' }));
  }
  return sentences(...clauses);
}
