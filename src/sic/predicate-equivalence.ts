import type { LabeledPredicate } from './choice-labeled-rule-rationale.ts';

// Compare propositions on the domain of their measured feature, not on the
// current examples. Only declared counts admit the non-negative integer laws.
const complement: Record<string, string> = { EQ: 'NE', NE: 'EQ', LT: 'GE', GT: 'LE', LE: 'GT', GE: 'LT' };

export function predicateKey(
  ref: string,
  grammar: ReadonlyMap<string, LabeledPredicate>,
  depth = 0,
  negate = false,
): string | undefined {
  const node = grammar.get(ref);
  if (!node || depth > 2) return;
  const { kind, child_refs: children, feature_ref: feature, value } = node;
  if (kind === 'NOT' && children.length === 1) return predicateKey(children[0]!, grammar, depth + 1, !negate);
  if ((kind === 'AND' || kind === 'OR') && children.length === 2 && !negate) {
    const parts = children.map((c) => predicateKey(c, grammar, depth + 1));
    if (parts.some((c) => !c)) return;
    if (parts[0] === parts[1]) return parts[0];
    return JSON.stringify([kind, ...parts.sort()]);
  }
  if (kind !== 'ATOM' || !feature || !node.comparator || !Object.hasOwn(complement, node.comparator)) return;
  const op = negate ? complement[node.comparator]! : node.comparator;
  if (typeof value === 'boolean' && (op === 'EQ' || op === 'NE'))
    return JSON.stringify([feature, 'EQ', op === 'EQ' ? value : !value]);
  if (
    feature.startsWith('COUNT:') &&
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value < Number.MAX_SAFE_INTEGER
  ) {
    if (op === 'NE' && value === 0) return JSON.stringify([feature, 'GE', 1]);
    if (op === 'EQ' && value === 0) return JSON.stringify([feature, 'LT', 1]);
    if (op === 'GT') return JSON.stringify([feature, 'GE', value + 1]);
    if (op === 'LE') return JSON.stringify([feature, 'LT', value + 1]);
  }
  return JSON.stringify([feature, op, value]);
}
