import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import type { WordState } from '../logos-engine/v6-word-interface.ts';
import { glyphEditingChoice } from './choice-access-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, reference, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type ChoiceFacts = Parameters<typeof glyphEditingChoice>[0];
type Mode = 'word' | 'rule';
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([left, top, right, bottom]: NativeBox) => site(Math.floor((left + right) / 2) + 1, Math.floor((top + bottom) / 2) + 1, 'pixel');
const entry = (mode: Mode, boxes: readonly NativeBox[], index: number): Term => mode === 'word'
  ? noun('slot', { location: at(boxes[index]!) })
  : noun(index % 2 ? 'result' : 'inputValue', { of: noun('rule'), location: at(boxes[index]!) });
const symbols = (mode: Mode, boxes: readonly NativeBox[], index: number) => noun('pattern', { of: entry(mode, boxes, index) });
const listed = (items: readonly Term[]) => items.length === 1 ? items[0]! : termList(...items);

/** Immediate cursor landing and the later edit are distinct pre-action facts. */
export function locatedGlyphEditingChoice(facts: ChoiceFacts, evidence: readonly string[], boxes: readonly NativeBox[], command: string) {
  const base = glyphEditingChoice(facts, evidence);
  if (boxes.length !== facts.before.length) return base;
  const current = entry(facts.mode, boxes, facts.focus), moving = facts.nextFocus !== null && facts.nextFocus !== facts.focus;
  const target = entry(facts.mode, boxes, facts.nextEdit ?? facts.probeSide ?? facts.nextFocus ?? facts.focus);
  let why = base.clause;
  if (moving) why = sentences(action('need', { subject: noun(facts.probeSide !== null ? 'test' : 'edit', { modifier: 'next' }),
    object: noun('selection'), location: target }), action('use', { subject: such('SIC'), object: input(Number(command.replace(/^ACTION/, ''))),
    purpose: action('move', { object: noun('selection'), origin: current, destination: { preposition: 'to', term: entry(facts.mode, boxes, facts.nextFocus!) } }) }),
    ...(facts.routeLength !== null ? [facts.comparedRoutes.length ? action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('cost'), extent: count('command', facts.routeLength),
      destination: { preposition: 'among', term: count('route', facts.comparedRoutes.length + 1, undefined, 'compatible') } })
      : action('require', { subject: noun('route', { modifier: 'planned' }), object: count('command', facts.routeLength) })] : []));
  else why = sentences(base.clause, action('use', { subject: such('SIC'), object: input(Number(command.replace(/^ACTION/, ''))),
    purpose: action(facts.expected ? 'change' : 'test', { object: symbols(facts.mode, boxes, facts.focus) }) }));
  const expected = moving ? sentences(check(action('reach', { subject: noun('selection'), object: entry(facts.mode, boxes, facts.nextFocus!) }), 'that'),
    check(action('stay', { subject: noun('symbol', { plural: true }), state: 'unchanged' }), 'that'))
    : facts.expected ? sentences(check(action('match', { subject: symbols(facts.mode, boxes, facts.focus), object: noun('pattern', { modifier: 'predicted' }) }), 'that'),
      check(action('stay', { subject: noun('selection'), location: current }), 'that'))
    : sentences(check(action('move', { subject: noun('selection') })), check(action('change', { subject: symbols(facts.mode, boxes, facts.focus) })),
      check(action('stay', { subject: noun('appearance'), state: 'unchanged' })));
  return choiceRationale(base.criterion + '.located', why, { ...facts, entryBoxes: boxes, issuedCommand: command }, evidence, { expected });
}

export type GlyphReturn = Readonly<Record<string, unknown>> & {
  schema: 'sic.glyph-return.v1'; beforeRef: string; afterRef: string; mode: Mode; boxes: readonly NativeBox[];
  before: readonly string[]; focusBefore: number; after: readonly string[] | null; focusAfter: number | null;
  goal: readonly string[] | null; measured: 'symbol' | 'cursor' | null; completedCycle: number;
  examplesPreserved: boolean | null; completion: { level: number; frameIndex: number | null } | null;
};
const obj = (v: unknown): Record<string, any> | undefined => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, any> : undefined;
const nat = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const box = (v: unknown): v is NativeBox => Array.isArray(v) && v.length === 4 && v.every(nat) && v[2]! >= v[0]! && v[3]! >= v[1]!;
const word = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(s => typeof s === 'string' && s.length > 0);
export function readGlyphReturn(value: unknown, beforeRef: string, afterRef: string): GlyphReturn | undefined {
  const v = obj(value);
  if (!v || v.schema !== 'sic.glyph-return.v1' || !beforeRef || !afterRef || beforeRef === afterRef || v.beforeRef !== beforeRef || v.afterRef !== afterRef
    || !['word', 'rule'].includes(v.mode) || !word(v.before) || !Array.isArray(v.boxes) || v.boxes.length !== v.before.length || !v.boxes.every(box)
    || !nat(v.focusBefore) || v.focusBefore >= v.before.length || v.after !== null && (!word(v.after) || v.after.length !== v.before.length)
    || v.focusAfter !== null && (!v.after || !nat(v.focusAfter) || v.focusAfter >= v.before.length)
    || v.goal !== null && (!word(v.goal) || v.goal.length !== v.before.length) || ![null, 'symbol', 'cursor'].includes(v.measured)
    || !nat(v.completedCycle) || v.examplesPreserved !== null && typeof v.examplesPreserved !== 'boolean') return undefined;
  if (v.completion !== null && (!obj(v.completion) || !nat(v.completion.level) || !v.completion.level
    || v.completion.frameIndex !== null && !nat(v.completion.frameIndex))) return undefined;
  if (v.completion && (v.completion.frameIndex === null ? v.after !== null : !v.after || !v.goal || !same(v.after, v.goal) || v.examplesPreserved !== true)) return undefined;
  const changed = v.after ? v.before.flatMap((s: string, i: number) => s === v.after[i] ? [] : [i]) : [];
  if (v.measured === 'cursor' && (!v.after || changed.length || v.focusAfter === null || v.focusBefore === v.focusAfter)
    || v.measured === 'symbol' && (!v.after || v.focusBefore !== v.focusAfter || changed.length !== 1 || changed[0] !== v.focusBefore)
    || v.completedCycle > 0 && v.measured !== 'symbol') return undefined;
  return v as GlyphReturn;
}

export function retainGlyphReturn(mode: Mode, boxes: readonly NativeBox[], before: WordState, after: WordState | null,
  goal: readonly string[] | undefined, beforeRef: string, afterRef: string,
  extra: Partial<Pick<GlyphReturn, 'measured' | 'completedCycle' | 'examplesPreserved' | 'completion' | 'after' | 'focusAfter'>> = {}) {
  return readGlyphReturn({ schema: 'sic.glyph-return.v1', mode, boxes, before: before[0], focusBefore: before[1],
    after: after?.[0] ?? null, focusAfter: after?.[1] ?? null, goal: goal ?? null, beforeRef, afterRef,
    measured: null, completedCycle: 0, examplesPreserved: null, completion: null, ...extra }, beforeRef, afterRef);
}

export function composeGlyphReturn(f: GlyphReturn): Clause {
  const clauses: Clause[] = [];
  if (f.completion?.frameIndex !== null && f.completion?.frameIndex !== undefined) clauses.push(action('show', {
    subject: reference('frame', f.completion.frameIndex + 1), object: noun('return', { modifier: 'following' }) }));
  if (!f.after) clauses.push(action('remain', { subject: noun('comparison', { of: noun('symbol', { plural: true }) }), state: 'unconfirmed' }));
  else {
    const changed = f.before.flatMap((s, i) => s === f.after![i] ? [] : [i]);
    if (changed.length) {
      clauses.push(action('change', { subject: listed(changed.map(i => symbols(f.mode, f.boxes, i))), tense: 'past' }));
      if (changed.length === 1) {
        const atIndex = changed[0]!, peer = f.before.findIndex((s, i) => i !== atIndex && s === f.after![atIndex]);
        if (peer >= 0) clauses.push(action('match', { subject: symbols(f.mode, f.boxes, atIndex), object: noun('appearance', { modifier: 'earlier', of: symbols(f.mode, f.boxes, peer) }) }));
      }
      const unchanged = f.before.length - changed.length;
      if (unchanged) clauses.push(action('stay', { subject: count(f.mode === 'rule' ? 'pattern' : 'symbol', unchanged, undefined, 'other'), state: 'unchanged', tense: 'past' }));
    } else clauses.push(action('stay', { subject: noun('symbol', { plural: true }), state: 'unchanged', tense: 'past' }));
    if (f.focusAfter !== null) clauses.push(f.focusAfter !== f.focusBefore ? action('move', { subject: noun('selection'),
      origin: entry(f.mode, f.boxes, f.focusBefore), destination: { preposition: 'to', term: entry(f.mode, f.boxes, f.focusAfter) }, tense: 'past' })
      : action('stay', { subject: noun('selection'), location: entry(f.mode, f.boxes, f.focusBefore), tense: 'past' }));
    if (f.goal) {
      const old = f.before.filter((s, i) => s !== f.goal![i]).length, remaining = f.after.filter((s, i) => s !== f.goal![i]).length;
      clauses.push(remaining ? old === remaining ? action('remain', { subject: count('mismatch', remaining) }) : action('change', { subject: noun('count', { of: noun('mismatch', { plural: true }) }),
        origin: count('mismatch', old), destination: { preposition: 'to', term: count('mismatch', remaining) }, tense: 'past' })
        : action('match', { subject: noun('pattern', { modifier: 'all', plural: true }), object: noun('plan') }));
    }
    if (f.examplesPreserved === true) clauses.push(action('stay', { subject: noun('example', { modifier: 'fixed', plural: true }), state: 'unchanged', tense: 'past' }));
    if (f.completedCycle) clauses.push(action('establish', { subject: noun('return', { modifier: 'retained', plural: true }),
      object: noun('cycle', { of: count('symbol', f.completedCycle) }), tense: 'past' }));
    else if (f.measured) clauses.push(action('measure', { subject: noun('return'), object: noun(f.measured === 'cursor' ? 'movement' : 'change',
      { of: noun(f.measured === 'cursor' ? 'selection' : 'symbol') }), tense: 'past' }));
  }
  if (f.completion) clauses.push(action('confirm', { subject: noun('game'), object: noun('completion', { of: reference('level', f.completion.level) }), tense: 'past' }));
  return sentences(...clauses);
}
