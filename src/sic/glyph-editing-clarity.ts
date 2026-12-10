import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import type { WordRuleUse, WordState } from '../logos-engine/v6-word-interface.ts';
import type { RuleSynthesis } from './rule-synthesis.ts';
import { glyphEditingChoice } from './choice-access-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, reference, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type ChoiceFacts = Parameters<typeof glyphEditingChoice>[0] & {
  sourceBoxes?: readonly NativeBox[]; ruleLayout?: RuleSynthesis; routeVerification?: true;
};
type Mode = 'word' | 'rule';
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([left, top, right, bottom]: NativeBox) => site(Math.floor((left + right) / 2) + 1, Math.floor((top + bottom) / 2) + 1, 'pixel');
const entry = (mode: Mode, boxes: readonly NativeBox[], index: number): Term => mode === 'word'
  ? noun('slot', { location: at(boxes[index]!) })
  : noun(index % 2 ? 'result' : 'inputValue', { of: noun('rule'), location: at(boxes[index]!) });
const symbols = (mode: Mode, boxes: readonly NativeBox[], index: number) => noun('pattern', { of: entry(mode, boxes, index) });
const listed = (items: readonly Term[]) => items.length === 1 ? items[0]! : termList(...items);

/** Retain the actual derivation used by the family, with visible locations. */
function targetDerivation(f: ChoiceFacts, boxes: readonly NativeBox[], index: number): Clause[] {
  if (f.mode === 'rule') {
    const layout = f.ruleLayout;
    if (!layout || !f.goal || !layout.sides[index]) return [];
    const decode = (value: string, i: number): string[] => layout.middleType === undefined
      ? Array<string>(layout.sides[i]!.arity).fill(value) : JSON.parse(value) as string[];
    const desired = decode(f.goal[index]!, index), before = decode(f.before[index]!, index);
    const changed = desired.findIndex((glyph, i) => glyph !== before[i]), glyph = desired[Math.max(0, changed)]!;
    const side = layout.sides[index]!, symbolIndex = Math.max(0, changed);
    const pattern = noun('symbol', { modifier: 'required',
      location: at([side.box[0] + symbolIndex * side.size, side.box[1], side.box[0] + (symbolIndex + 1) * side.size - 1, side.box[3]]) });
    const example = layout.examples.findIndex(value => value.type === side.type), position = layout.words[example]?.indexOf(glyph) ?? -1;
    if (position >= 0) {
      const source = layout.examples[example]!, [l, t, , b] = source.box;
      return [action('match', { subject: pattern, object: noun('symbol', { of: noun('slot', {
        of: noun(example === 0 ? 'source' : 'target', { modifier: 'fixed' }),
        location: at([l + position * source.size, t, l + (position + 1) * source.size - 1, b]) }) }) })];
    }
    const linked = layout.sides.findIndex((other, i) => other.type === layout.middleType && i % 2 !== index % 2
      && decode(f.goal![i]!, i).includes(glyph));
    if (linked < 0) return [];
    return [action('supply', { subject: noun('model'), object: pattern,
      origin: index % 2 === 0 ? entry('rule', boxes, linked) : entry('rule', boxes, index),
      destination: { preposition: 'to', term: index % 2 === 0 ? entry('rule', boxes, index) : entry('rule', boxes, linked) } })];
  }
  if (!Array.isArray(f.derivation) || !f.sourceBoxes?.length) return [];
  const stages = f.derivation as WordRuleUse[][];
  const use = stages.at(-1)?.find(item => index >= item.outputStart && index < item.outputEnd);
  if (!use || use.outputEnd > boxes.length) return [];
  const output = listed(Array.from({ length: use.outputEnd - use.outputStart }, (_, offset) =>
    noun('pattern', { modifier: 'required', of: entry('word', boxes, use.outputStart + offset) })));
  const source = (a: number, b: number): Term | undefined => a >= 0 && b <= f.sourceBoxes!.length && b > a
    ? listed(f.sourceBoxes!.slice(a, b).map(bounds => noun('symbol', { of: noun('slot', {
      of: noun('source', { modifier: 'fixed' }), location: at(bounds) }) }))) : undefined;
  if (stages.length === 1) {
    const origin = source(use.inputStart, use.inputEnd);
    return origin ? [action('supply', { subject: noun('rule', { location: at(use.box) }), object: output, origin })] : [];
  }
  if (stages.length !== 2) return [];
  const preceding = stages[0]!.filter(item => item.outputStart < use.inputEnd && item.outputEnd > use.inputStart);
  const first = preceding[0], last = preceding.at(-1);
  const origin = first && last ? source(first.inputStart, last.inputEnd) : undefined;
  return origin ? [action('supply', { subject: listed(preceding.map(item => noun('rule', { location: at(item.box) }))),
    object: noun('symbol', { modifier: 'intermediate', plural: true }), origin }),
    action('supply', { subject: noun('rule', { location: at(use.box) }), object: output, origin: noun('symbol', { modifier: 'intermediate', plural: true }) })] : [];
}

/** Immediate cursor landing and the later edit are distinct pre-action facts. */
export function locatedGlyphEditingChoice(facts: ChoiceFacts, evidence: readonly string[], boxes: readonly NativeBox[], command: string) {
  const base = glyphEditingChoice(facts, evidence);
  if (boxes.length !== facts.before.length) return base;
  const current = entry(facts.mode, boxes, facts.focus), moving = facts.nextFocus !== null && facts.nextFocus !== facts.focus;
  const targetIndex = moving ? facts.probeSide ?? facts.nextEdit ?? facts.nextFocus ?? facts.focus : facts.focus;
  const target = entry(facts.mode, boxes, targetIndex);
  const probe = facts.mode === 'rule' ? obj(facts.derivation)?.probe : undefined;
  const sideProbe = probe?.scope === 'rule_side' && Number.isSafeInteger(probe.side) && boxes[probe.side]
    && /^ACTION[1-4]$/.test(probe.command) ? probe as { side: number; command: string } : undefined;
  let why = base.clause;
  if (moving) why = sentences(action('need', { subject: noun(facts.probeSide !== null ? 'test' : 'edit', { modifier: 'next' }),
    object: noun('selection'), location: target }), action('use', { subject: such('SIC'), object: input(Number(command.replace(/^ACTION/, ''))),
    purpose: action('move', { object: noun('selection'), origin: current, destination: { preposition: 'to', term: entry(facts.mode, boxes, facts.nextFocus!) } }) }),
    ...(facts.routeLength !== null ? [facts.comparedRoutes.length ? action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('cost'), extent: count('command', facts.routeLength),
      destination: { preposition: 'among', term: count('route', facts.comparedRoutes.length + 1, undefined, 'compatible') } })
      : action('require', { subject: noun('route', { modifier: 'planned' }), object: count('command', facts.routeLength) })] : []));
  else why = sentences(base.clause, action('use', { subject: such('SIC'), object: input(Number(command.replace(/^ACTION/, ''))),
    purpose: action(facts.expected ? 'change' : 'test', { object: symbols(facts.mode, boxes, facts.focus) }) }));
  if (sideProbe) {
    const testTerm = noun('test', { of: input(Number(sideProbe.command.replace(/^ACTION/, ''))), location: entry('rule', boxes, sideProbe.side) });
    const immediate = sideProbe.side === facts.focus && sideProbe.command === command && !facts.expected;
    why = sentences(immediate ? action('test', { subject: such('SIC'), object: input(Number(command.replace(/^ACTION/, ''))),
      location: current, purpose: action('measure', { object: noun('edit', { modifier: 'unmeasured' }) }) })
      : action('prepare', { subject: input(Number(command.replace(/^ACTION/, ''))), object: testTerm,
        purpose: moving ? action('move', { object: noun('selection'), origin: current,
          destination: { preposition: 'to', term: entry('rule', boxes, facts.nextFocus!) } })
          : action('change', { object: symbols('rule', boxes, facts.focus) }) }),
      facts.shortestProbe ? action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('cost', { of: testTerm }),
        ...(facts.routeLength !== null ? { extent: count('command', facts.routeLength) } : {}) })
        : action('need', { subject: noun('plan', { of: noun('rule', { plural: true }) }), object: noun('edit', { modifier: 'measured' }),
          location: entry('rule', boxes, sideProbe.side) }));
  }
  if (facts.routeVerification) why = sentences(action('fit', { subject: noun('arrangement', { modifier: 'planned', of: noun('rule', { plural: true }) }),
    object: count('example', 2, 2, 'fixed') }), action('test', { subject: such('SIC'), object: input(Number(command.replace(/^ACTION/, ''))),
    location: current, purpose: action('verify', { object: noun('effect'), destination: { preposition: 'before', term: noun('route', { modifier: 'planned' }) } }) }));
  if (probe?.scope === 'control') why = sentences(why, action('need', { subject: noun('plan', { of: noun('rule', { plural: true }) }),
    object: noun('control', { modifier: 'measured', plural: true }), purpose: action('fit', { object: count('example', 2, 2, 'fixed') }) }));
  const matchingProbe = facts.openCycle && !facts.expected && facts.goal?.[facts.focus] === facts.before[facts.focus];
  if (matchingProbe) why = sentences(action('match', { subject: symbols(facts.mode, boxes, facts.focus),
    object: noun('pattern', { modifier: 'required' }) }), action('test', { subject: such('SIC'),
    object: input(Number(command.replace(/^ACTION/, ''))), location: current, purpose: action('measure', {
      object: noun('step', { modifier: 'next', of: noun('cycle') }), destination: { preposition: 'for', term: noun('slot', { modifier: 'other', plural: true }) } }) }));
  if (!moving && facts.goal && !facts.expected && !matchingProbe && !probe) {
    const mismatches = facts.before.filter((symbol, i) => symbol !== facts.goal![i]).length;
    why = sentences(why, ...(mismatches ? [action('remain', { subject: count('mismatch', mismatches) })] : []),
      action(facts.before[facts.focus] === facts.goal[facts.focus] ? 'match' : 'differ', {
        subject: symbols(facts.mode, boxes, facts.focus), ...(facts.before[facts.focus] === facts.goal[facts.focus]
          ? { object: noun('pattern', { modifier: 'required' }) } : { origin: noun('pattern', { modifier: 'required' }) }) }));
  }
  if (!matchingProbe && !(probe && (probe.scope === 'control' || facts.shortestProbe))) {
    const derivation = targetDerivation(facts, boxes, sideProbe?.side ?? targetIndex);
    if (derivation.length) why = sentences(why, ...derivation);
  }
  const predictedPeer = facts.expected ? facts.before.findIndex((symbol, i) => i !== facts.focus && symbol === facts.expected![facts.focus]) : -1;
  const predicted = facts.expected && facts.goal?.[facts.focus] === facts.expected[facts.focus]
    ? noun('pattern', { modifier: 'required', of: current }) : predictedPeer >= 0
      ? noun('appearance', { modifier: 'earlier', of: symbols(facts.mode, boxes, predictedPeer) })
      : noun('pattern', { modifier: 'predicted' });
  const expected = moving ? sentences(check(action('reach', { subject: noun('selection'), object: entry(facts.mode, boxes, facts.nextFocus!) }), 'that'),
    check(action('stay', { subject: noun('symbol', { plural: true }), state: 'unchanged' }), 'that'))
    : facts.expected ? sentences(check(action('match', { subject: symbols(facts.mode, boxes, facts.focus), object: predicted }), 'that'),
      check(action('stay', { subject: noun('selection'), location: current }), 'that'))
    : facts.openCycle ? sentences(check(action('change', { subject: symbols(facts.mode, boxes, facts.focus) })),
      check(action('stay', { subject: noun('selection'), location: current })))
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
      const fixed = changed.filter(i => f.after![i] === f.goal![i]);
      if (remaining && fixed.length) clauses.push(action('match', { subject: listed(fixed.map(i => symbols(f.mode, f.boxes, i))),
        object: noun('pattern', { modifier: 'required', plural: fixed.length > 1 ? true : undefined }) }));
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
