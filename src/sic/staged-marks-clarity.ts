import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import { stagedMarkRationale, spanChoiceRationale, type StagedMarkFacts, type SpanChoiceFacts } from './choice-structure-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, reference, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

const at = (box: readonly number[]) => site(Math.floor((box[0]! + box[2]! + 1) / 2) + 1,
  Math.floor((box[1]! + box[3]!) / 2) + 1, 'pixel');
const outline = (box: readonly number[]) => noun('outline', { location: at(box) });
const mark = (box: readonly number[], color?: number) => noun('mark', { location: at(box), ...(color === undefined ? {} : { ink: color }) });
const list = (items: readonly Term[]) => items.length === 1 ? items[0]! : termList(...items);

/** Extend only this family's certificates. The common producer is unchanged. */
export function locatedStagedMarkChoice(facts: StagedMarkFacts, evidence: readonly string[], selectedMark?: NativeBox, selectedColor?: number) {
  const original = stagedMarkRationale(facts, evidence);
  const selected = selectedMark ? mark(selectedMark, selectedColor) : noun('mark', { modifier: 'selected' });
  const target = facts.target ? noun('reference', { location: at(facts.target) }) : noun('reference');
  let why = original.clause;
  if (facts.kind === 'deposit' || facts.kind === 'align_missing') {
    why = sentences(action('lack', { subject: noun('layer', { modifier: 'placed', plural: true }), object: selected }),
      action('cover', { subject: outline(facts.preview), object: selected, ...(facts.kind === 'align_missing' ? { negative: true as const } : {}) }),
      facts.kind === 'deposit'
        ? action('test', { object: noun('transfer', { of: selected }), destination: { preposition: 'to', term: noun('layer', { modifier: 'new' }) } })
        : action('align', { object: noun('outline'), destination: { preposition: 'with', term: selected },
          purpose: action('prepare', { object: noun('test', { of: noun('transfer', { of: selected }) }) }) }),
      ...(facts.missing > 1 ? [facts.kind === 'deposit' && facts.coveredMissing < facts.missing
        ? action('avoid', { subject: noun('choice'), object: noun('alignment', { modifier: 'preparatory' }) })
        : action('rank', { subject: selected, state: 'first', destination: { preposition: 'among', term: count('mark', facts.coveredMissing || facts.missing, undefined, 'compatible') },
          instrument: noun('order', { of: noun('observation') }) })] : []));
  }
  const layer = noun('layer', { modifier: 'new' });
  const expected = facts.kind === 'align_missing' || facts.kind === 'align_reference'
    ? check(action('cover', { subject: noun('outline'), object: facts.kind === 'align_missing' ? selected : target }), 'that')
    : facts.kind === 'narrow' ? sentences(check(action('narrow', { subject: noun('outline') }), 'that'),
      check(action('keep', { subject: noun('layer', { modifier: 'combined' }), object: noun('mark', { modifier: 'all', plural: true }) }), 'that'))
    : sentences(check(action('appear', { subject: layer })), check(action('carry', { subject: layer,
      object: facts.kind === 'deposit' ? selectedColor === undefined ? noun('mark', { modifier: 'visible' }) : noun('mark', { ink: selectedColor })
        : noun('mark', { modifier: 'combined', plural: true }) })),
      ...(facts.kind === 'advance' ? [check(action('confirm', { subject: noun('game'), object: noun('progress', { modifier: 'official' }) }))] : []));
  return choiceRationale(original.criterion + '.located', why, { ...facts, selectedMark, selectedColor }, evidence,
    { goal: original.goal, expected });
}

export function locatedSpanChoice(facts: SpanChoiceFacts, evidence: readonly string[], target: NativeBox, contacts: readonly NativeBox[]) {
  const original = spanChoiceRationale(facts, evidence);
  const stock = noun('stock', { of: noun('span', { plural: true, with: noun('width', { of: count('cell', facts.targetWidth) }) }) });
  const expected = facts.kind === 'place'
    ? sentences(check(action('appear', { subject: noun('span', { location: at(target) }) })),
      check(action('use', { subject: noun('placement'), object: count('piece', 1), origin: stock })))
    : sentences(check(facts.kind === 'resize'
      ? action('approach', { subject: noun('width', { of: noun('outline') }), object: count('cell', facts.targetWidth) })
      : action('approach', { subject: noun('outline'), object: at(target) })),
      ...(facts.kind === 'align' ? [check(action('stay', { subject: noun('width', { of: noun('outline') }), state: 'unchanged' }), 'that')] : []),
      check(action('stay', { subject: noun('stock'), state: 'unchanged' }), 'that'));
  const why = sentences(original.clause, action('use', { subject: noun('plan'), object: noun('placement', { location: at(target) }) }),
    ...(facts.sharesLoad && contacts.length === 2 ? [action('share', { subject: noun('span', { modifier: 'modeled' }), object: noun('load'), tense: 'would',
      destination: { preposition: 'between', term: list(contacts.map(box => noun('contact', { location: at(box) }))) } })] : []));
  return choiceRationale(original.criterion + '.located', why, { ...facts, targetBox: target, contactBoxes: contacts }, evidence,
    { goal: original.goal, expected });
}

export type StagedMarksReturn = Readonly<Record<string, unknown>> & {
  schema: 'sic.staged-marks-return.v1'; beforeRef: string; afterRef: string;
  kind: 'marked-layer' | 'alignment' | 'narrowing' | 'span-placement' | 'span-edit' | 'completion-unobserved';
  beforeBox: NativeBox; afterBox: NativeBox | null; source: { box: NativeBox; color: number } | null;
  layer: { box: NativeBox; marks: readonly { box: NativeBox; color: number }[] } | null;
  beneathSource: boolean; remainingSources: number | null; marksPreserved: boolean;
  width: { before: number; after: number; unit: 'pixel' | 'cell' } | null;
  stock: { width: number; before: number; after: number } | null;
  stocksUnchanged: boolean; completion: { level: number; frameIndex: number | null } | null;
};
const obj = (v: unknown): Record<string, any> | undefined => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, any> : undefined;
const nat = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const box = (v: unknown): v is NativeBox => Array.isArray(v) && v.length === 4 && v.every(nat) && v[2]! >= v[0]! && v[3]! >= v[1]!;
const same = (a: NativeBox, b: NativeBox) => a.every((v, i) => v === b[i]);
const covers = (a: NativeBox, b: NativeBox) => a[0] <= b[0] && a[2] >= b[2];
const contains = (a: NativeBox, b: NativeBox) => covers(a, b) && a[1] <= b[1] && a[3] >= b[3];

export function readStagedMarksReturn(value: unknown, beforeRef: string, afterRef: string): StagedMarksReturn | undefined {
  const v = obj(value);
  if (!v || v.schema !== 'sic.staged-marks-return.v1' || !beforeRef || !afterRef || beforeRef === afterRef
    || v.beforeRef !== beforeRef || v.afterRef !== afterRef || !box(v.beforeBox)
    || v.afterBox !== null && !box(v.afterBox)
    || !['marked-layer', 'alignment', 'narrowing', 'span-placement', 'span-edit', 'completion-unobserved'].includes(v.kind)
    || !['beneathSource', 'marksPreserved', 'stocksUnchanged'].every(key => typeof v[key] === 'boolean')
    || v.remainingSources !== null && !nat(v.remainingSources)) return undefined;
  if (v.source !== null && (!obj(v.source) || !box(v.source.box) || !nat(v.source.color))) return undefined;
  if (v.layer !== null && (!obj(v.layer) || !box(v.layer.box) || !Array.isArray(v.layer.marks) || !v.layer.marks.length
    || !v.layer.marks.every((m: unknown) => { const x = obj(m); return x && box(x.box) && nat(x.color) && contains(v.layer.box, x.box); }))) return undefined;
  if (v.width !== null && (!obj(v.width) || !nat(v.width.before) || !nat(v.width.after) || !['pixel', 'cell'].includes(v.width.unit))) return undefined;
  if (v.stock !== null && (!obj(v.stock) || !nat(v.stock.width) || !v.stock.width || !nat(v.stock.before) || !nat(v.stock.after))) return undefined;
  if (v.completion !== null && (!obj(v.completion) || !nat(v.completion.level) || !v.completion.level
    || v.completion.frameIndex !== null && !nat(v.completion.frameIndex))) return undefined;
  if (v.kind === 'completion-unobserved') {
    if (!v.completion || v.completion.frameIndex !== null || v.afterBox || v.layer || v.stock || v.width) return undefined;
  } else if (!v.afterBox || v.completion && v.completion.frameIndex === null) return undefined;
  if (v.kind === 'marked-layer' && !v.layer || v.kind === 'alignment' && same(v.beforeBox, v.afterBox)
    || v.kind === 'narrowing' && (!v.width || v.width.after >= v.width.before || !v.marksPreserved)
    || v.kind === 'span-placement' && (!v.stock || v.stock.before - v.stock.after !== 1)) return undefined;
  if (v.beneathSource && (!v.source || !v.layer || !covers(v.layer.box, v.source.box) || v.layer.box[1] <= v.source.box[3])) return undefined;
  return v as StagedMarksReturn;
}

export function retainStagedMarksReturn(data: Omit<StagedMarksReturn, 'schema' | 'beforeRef' | 'afterRef'>, beforeRef: string, afterRef: string) {
  return readStagedMarksReturn({ schema: 'sic.staged-marks-return.v1', beforeRef, afterRef, ...data }, beforeRef, afterRef);
}

export function composeStagedMarksReturn(facts: StagedMarksReturn): Clause {
  const clauses: Clause[] = [];
  if (facts.completion?.frameIndex !== null && facts.completion?.frameIndex !== undefined) clauses.push(
    action('show', { subject: reference('frame', facts.completion.frameIndex + 1), object: noun('return', { modifier: 'following' }) }));
  if (facts.kind === 'marked-layer' && facts.layer) {
    const layer = noun('layer', { modifier: 'new', location: at(facts.layer.box) });
    clauses.push(action('appear', { subject: layer, tense: 'past', ...(facts.beneathSource && facts.source
      ? { destination: { preposition: 'under' as const, term: mark(facts.source.box, facts.source.color) } } : {}) }),
    action('carry', { subject: layer, object: list(facts.layer.marks.map(m => mark(m.box, m.color))), tense: 'past' }));
    if (!facts.completion && facts.remainingSources !== null) clauses.push(facts.remainingSources
      ? action('need', { subject: noun('plan'), object: noun('test', { of: count('contribution', facts.remainingSources, undefined, 'missing') }) })
      : action('compare', { subject: such('SIC'), object: noun('mark', { modifier: 'observed', plural: true }),
        destination: { preposition: 'with', term: noun('reference') }, tense: 'can' }));
  } else if (facts.kind === 'alignment' && facts.afterBox) {
    clauses.push(action('move', { subject: noun('outline'), origin: at(facts.beforeBox), destination: { preposition: 'to', term: at(facts.afterBox) }, tense: 'past' }));
    if (facts.source && covers(facts.afterBox, facts.source.box)) clauses.push(action('cover', { subject: noun('outline'), object: mark(facts.source.box, facts.source.color) }),
      action('test', { subject: such('SIC'), object: noun('transfer', { of: mark(facts.source.box, facts.source.color) }), tense: 'can' }));
  } else if ((facts.kind === 'narrowing' || facts.kind === 'span-edit') && facts.afterBox) {
    if (facts.width && facts.width.before !== facts.width.after) clauses.push(action('change', { subject: noun('width', { of: noun('outline') }),
      origin: count(facts.width.unit, facts.width.before), destination: { preposition: 'to', term: count(facts.width.unit, facts.width.after) }, tense: 'past' }));
    else clauses.push(action('move', { subject: noun('outline'), origin: at(facts.beforeBox), destination: { preposition: 'to', term: at(facts.afterBox) }, tense: 'past' }));
    if (facts.marksPreserved) clauses.push(action('stay', { subject: noun('mark', { modifier: 'combined', plural: true }), state: 'visible', tense: 'past',
      location: noun('layer', { modifier: 'same' }) }));
    if (facts.stocksUnchanged) clauses.push(action('stay', { subject: noun('stock'), state: 'unchanged', tense: 'past' }));
  } else if (facts.kind === 'span-placement' && facts.afterBox && facts.stock) {
    clauses.push(action('appear', { subject: noun('span', { location: at(facts.afterBox) }), tense: 'past' }),
      action('change', { subject: noun('stock', { of: noun('span', { plural: true, with: noun('width', { of: count('cell', facts.stock.width) }) }) }), origin: count('piece', facts.stock.before),
        destination: { preposition: 'to', term: count('piece', facts.stock.after) }, tense: 'past' }));
    if (!facts.completion) clauses.push(action('compare', { subject: such('SIC'), object: noun('placement', { modifier: 'next', of: noun('plan') }), tense: 'can' }));
  } else if (facts.kind === 'completion-unobserved') clauses.push(action('remain', {
    subject: noun('effect', { modifier: 'exact', of: noun('inputValue', { modifier: 'final' }) }), state: 'unconfirmed' }));
  if (facts.completion) clauses.push(action('confirm', { subject: noun('game'), object: noun('completion', { of: reference('level', facts.completion.level) }), tense: 'past' }));
  return sentences(...clauses);
}
