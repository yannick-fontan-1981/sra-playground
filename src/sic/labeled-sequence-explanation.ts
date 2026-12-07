import { colorName } from './contact-discoveries.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';

type Predicate = { node_ref: string; kind: 'ATOM' | 'NOT' | 'AND' | 'OR'; child_refs: readonly string[];
  feature_ref: string | null; comparator: string | null; value: unknown };
type Feature = { feature_ref: string; value: unknown };
type Rule = { predicate_ref: string };
type Explanation = { condition: string; measured: string[] };

const comparisons: Record<string, string> = { EQ: 'exactly', LT: 'fewer than', LE: 'at most', GT: 'more than', GE: 'at least' };
const inverses: Record<string, string> = { EQ: 'NE', NE: 'EQ', LT: 'GE', LE: 'GT', GT: 'LE', GE: 'LT' };
const properties: Record<string, readonly [present: string, absent: string]> = {
  ENDPOINT_EQUAL: ['the first and last symbols have the same color', 'the first and last symbols have different colors'],
  ALL_ADJACENT_DIFFERENT: ['adjacent symbols always have different colors', 'at least one adjacent pair has the same color'],
  ONE_CONTIGUOUS_RUN_PER_TYPE: ['each color appears in one continuous group', 'a color appears in more than one separate group'],
};

function describeAtom(predicate: Predicate, values: ReadonlyMap<string, unknown>, palette: readonly string[]): Explanation | undefined {
  const feature = predicate.feature_ref;
  if (!feature || !predicate.comparator) return undefined;
  const actual = values.get(feature), property = properties[feature];
  if (property && typeof actual === 'boolean' && typeof predicate.value === 'boolean' && predicate.comparator === 'EQ') {
    return { condition: property[predicate.value ? 0 : 1], measured: [property[actual ? 0 : 1]] };
  }
  if (typeof actual !== 'number' || typeof predicate.value !== 'number') return undefined;
  const color = /^COUNT:(\d+)$/.exec(feature)?.[1];
  if (color === undefined && feature !== 'LENGTH') return undefined;
  const item = color === undefined ? '' : `${colorName(Number(color), palette)} `;
  const matches = (quantity: number) => `${quantity} ${item}${quantity === 1 ? 'symbol' : 'symbols'}`;
  const comparison = comparisons[predicate.comparator];
  const condition = predicate.comparator === 'NE' ? predicate.value === 0
    ? `the sequence contains at least one ${item}symbol`
    : `the number of ${item}symbols differs from ${predicate.value}`
    : comparison && `the sequence contains ${comparison} ${matches(predicate.value)}`;
  return condition ? { condition, measured: [`there ${actual === 1 ? 'is' : 'are'} ${matches(actual)}`] } : undefined;
}

function describeRule(ref: string, grammar: ReadonlyMap<string, Predicate>, values: ReadonlyMap<string, unknown>,
  palette: readonly string[], depth = 0): Explanation | undefined {
  const predicate = grammar.get(ref);
  if (!predicate || depth > 3) return undefined;
  if (predicate.kind === 'ATOM') return describeAtom(predicate, values, palette);
  const atom = grammar.get(predicate.child_refs[0]!);
  if (predicate.kind === 'NOT' && atom?.kind === 'ATOM' && atom.comparator) {
    const opposite = typeof atom.value === 'boolean' && atom.comparator === 'EQ' ? { ...atom, value: !atom.value }
      : { ...atom, comparator: inverses[atom.comparator] ?? null };
    return describeAtom(opposite, values, palette);
  }
  const [left, right] = predicate.child_refs.map(child => describeRule(child, grammar, values, palette, depth + 1));
  if (!left) return undefined;
  if (predicate.kind === 'NOT') return { condition: `it is false that ${left.condition}`, measured: left.measured };
  if (!right) return undefined;
  return { condition: `(${left.condition}) ${predicate.kind === 'AND' ? 'and' : 'or'} (${right.condition})`,
    measured: [...left.measured, ...right.measured] };
}

export function explainLabeledRule(compatible: readonly Rule[], predicates: readonly Predicate[], features: readonly Feature[],
  palette: readonly string[], positive: boolean) {
  const grammar = new Map(predicates.map(node => [node.node_ref, node]));
  const values = new Map(features.map(feature => [feature.feature_ref, feature.value]));
  for (const { predicate_ref } of compatible) {
    const rule = describeRule(predicate_ref, grammar, values, palette);
    if (!rule) continue;
    const measured = [...new Set(rule.measured)].join(' and ');
    return `${compatible.length === 1 ? 'This rule' : 'One of those rules'} checks whether ${rule.condition}. In this sequence, ${measured}. The condition ${positive ? 'holds' : 'does not hold'}, which gives the predicted group under that rule.`;
  }
  return undefined;
}

export function measureLabeledSequenceProgress(first: NativeRows, returned: NativeRows, query: NativeBox | null,
  labels: readonly number[], submitted: number) {
  if (!first[0]?.length || first.length !== returned.length || first.some((row, y) => row.length !== returned[y]?.length)) return;
  const { regions } = measureChangedRegions(first, returned, query ? [query] : []);
  if (regions.length !== 1) return;
  const { box, pixels } = regions[0]!;
  const [left, top, right, bottom] = box;
  const neutral = first[top]![left]!;
  const width = right - left + 1, height = bottom - top + 1;
  if (!labels.includes(submitted) || labels.includes(neutral) || pixels !== width * height) return;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (first[y]![x] !== neutral || returned[y]![x] !== submitted) return;
  }
  const slots = geometricComponents(first).filter(({ bbox: [l, t, r, b], color, rectangular }) => rectangular
    && r - l + 1 === width && b - t + 1 === height && (color === neutral || labels.includes(color)));
  const lines = [0, 1].flatMap(axis => {
    const fixed = 1 - axis;
    const line = slots.filter(slot => slot.bbox[fixed] === box[fixed])
      .sort((a, b) => a.bbox[axis]! - b.bbox[axis]!);
    const index = line.findIndex(slot => slot.bbox[axis] === box[axis]);
    if (index < 0 || line.length < 3) return [];
    const pitch = line[1]!.bbox[axis]! - line[0]!.bbox[axis]!;
    if (line.some((slot, i) => slot.bbox[axis] !== line[0]!.bbox[axis]! + i * pitch)) return [];
    const count = line.filter(slot => slot.color !== neutral).length;
    const fromStart = index === count && line.every((slot, i) => (slot.color !== neutral) === (i < count));
    const fromEnd = index === line.length - 1 - count
      && line.every((slot, i) => (slot.color !== neutral) === (i >= line.length - count));
    return fromStart || fromEnd ? [{ slots: line.map(slot => slot.bbox), filled: count + 1 }] : [];
  });
  if (lines.length !== 1) return;
  const { slots: line, filled } = lines[0]!;
  return { bounds: encloseReturnRegions(line[0]!, line.slice(1)), marks: line.length, filled };
}
