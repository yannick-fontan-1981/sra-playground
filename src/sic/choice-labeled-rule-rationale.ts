import { predicateKey } from './predicate-equivalence.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, compareTerms, count, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

export interface LabeledPredicate {
  readonly node_ref: string;
  readonly kind: 'ATOM' | 'NOT' | 'AND' | 'OR';
  readonly child_refs: readonly string[];
  readonly feature_ref: string | null;
  readonly comparator: string | null;
  readonly value: unknown;
}
export interface LabeledFeature { readonly feature_ref: string; readonly value: unknown; }
export interface LabeledRuleIdentity { readonly model_ref: string; readonly predicate_ref: string; }
export interface LabeledPrediction extends LabeledRuleIdentity {
  readonly predicted_label_ref: string | null;
  readonly submission_precondition: boolean | null;
}
export interface LabeledRuleChoiceFacts {
  readonly models: number;
  readonly examples: number;
  readonly label: number;
  readonly reused: boolean;
  readonly domainComplete: boolean;
  readonly robustAgreement: boolean;
  readonly compatible: readonly LabeledRuleIdentity[];
  readonly predictions: readonly LabeledPrediction[];
  readonly grammar: readonly LabeledPredicate[];
  readonly features: readonly LabeledFeature[];
  readonly positiveLabel: number;
  readonly negativeLabel: number;
  readonly controlPoint: NativePoint;
  readonly queryValues: readonly number[];
  readonly queryBounds: NativeBox;
  readonly progress?: { readonly filled: number; readonly marks: number; readonly observationRef: string };
}
type Described = {
  condition: Clause;
  measured: Clause[];
  truth: boolean;
  nodes: LabeledPredicate[];
  featureRefs: string[];
  evaluations: Record<string, unknown>[];
};

const inverse: Readonly<Record<string, string>> = { EQ: 'NE', NE: 'EQ', LT: 'GE', LE: 'GT', GT: 'LE', GE: 'LT' };
const symbols = (ink?: number): Term => noun('symbol', { plural: true, ...(ink === undefined ? {} : { ink }) });
const quantity = (value: number, ink?: number): Term => ({ ...count('symbol', value), ...(ink === undefined ? {} : { ink }) });

function numericTruth(comparator: string, actual: number, required: number): boolean | undefined {
  switch (comparator) {
    case 'EQ': return actual === required;
    case 'NE': return actual !== required;
    case 'LT': return actual < required;
    case 'LE': return actual <= required;
    case 'GT': return actual > required;
    case 'GE': return actual >= required;
    default: return undefined;
  }
}

function numericCondition(comparator: string, required: number, ink?: number): Clause | undefined {
  const sequence = noun('sequence');
  const one = noun('symbol', { article: 'a', ...(ink === undefined ? {} : { ink }) });
  if (comparator === 'NE' && required === 0 || comparator === 'GT' && required === 0 || comparator === 'GE' && required === 1)
    return action('contain', { subject: sequence, object: one });
  if ((comparator === 'EQ' || comparator === 'LE') && required === 0)
    return action('contain', { subject: sequence, object: { ...count('symbol', 0), quantity: 'no', ...(ink === undefined ? {} : { ink }) } });
  const measuredCount = noun('count', { of: symbols(ink) }), requiredCount = quantity(required);
  if (comparator === 'EQ') return action('contain', { subject: sequence,
    object: { ...count('symbol', required), quantity: 'exactly', ...(ink === undefined ? {} : { ink }) } });
  if (comparator === 'NE') return action('differ', { subject: measuredCount, destination: { preposition: 'from', term: requiredCount } });
  if (comparator === 'LT') return compareTerms(measuredCount, 'is less than', requiredCount);
  if (comparator === 'LE') return compareTerms(measuredCount, 'is at most', requiredCount);
  if (comparator === 'GT') return compareTerms(measuredCount, 'exceeds', requiredCount);
  if (comparator === 'GE') return compareTerms(requiredCount, 'is at most', measuredCount);
  return undefined;
}

function booleanProperty(feature: string, value: boolean): Clause | undefined {
  if (feature === 'ENDPOINT_EQUAL') return action('have', {
    subject: pair(noun('symbol', { modifier: 'first' }), noun('symbol', { modifier: 'last' })),
    object: value ? noun('color', { modifier: 'same' }) : noun('color', { article: undefined, modifier: 'different', plural: true }),
  });
  if (feature === 'ALL_ADJACENT_DIFFERENT') return value
    ? action('contain', { subject: noun('pair', { article: 'each', of: noun('symbol', { modifier: 'adjacent', plural: true }) }),
      object: count('color', 2, undefined, 'different') })
    : action('share', { subject: noun('pair', { article: 'a', modifier: 'adjacent', of: symbols() }),
      object: noun('color', { modifier: 'same' }) });
  if (feature === 'ONE_CONTIGUOUS_RUN_PER_TYPE') return value
    ? action('occupy', { subject: noun('symbol', { plural: true, of: noun('color', { article: 'each' }) }),
      object: noun('position', { article: undefined, modifier: 'consecutive', plural: true }) })
    // A false universal property only establishes that at least one color is
    // split; it does not say that every color is split into separate groups.
    : action('have', { subject: noun('sequence'),
      object: noun('group', { article: undefined, modifier: 'separate', plural: true,
        with: noun('color', { modifier: 'same' }) }) });
  return undefined;
}

/** Describe only predicates whose exact measured meaning is expressible with
 * the existing grammar. Unknown features keep the earlier orange wording. */
function describe(ref: string, grammar: ReadonlyMap<string, LabeledPredicate>, features: ReadonlyMap<string, unknown>,
  negate = false, depth = 0, binaryLayers = 0): Described | undefined {
  const node = grammar.get(ref);
  if (!node || depth > 4) return;
  if (node.kind === 'NOT') {
    if (node.child_refs.length !== 1) return;
    const child = describe(node.child_refs[0]!, grammar, features, !negate, depth + 1, binaryLayers);
    return child && { ...child, nodes: [node, ...child.nodes] };
  }
  if (node.kind === 'AND' || node.kind === 'OR') {
    // One binary layer is the native composed language. Do not flatten deeper
    // mixed AND/OR expressions into prose with ambiguous precedence.
    if (node.child_refs.length !== 2 || binaryLayers > 0) return;
    const left = describe(node.child_refs[0]!, grammar, features, negate, depth + 1, binaryLayers + 1);
    const right = describe(node.child_refs[1]!, grammar, features, negate, depth + 1, binaryLayers + 1);
    if (!left || !right) return;
    const and = (node.kind === 'AND') !== negate;
    return { condition: relate(and ? 'and' : 'or', left.condition, right.condition),
      measured: [...left.measured, ...right.measured], truth: and ? left.truth && right.truth : left.truth || right.truth,
      nodes: [node, ...left.nodes, ...right.nodes], featureRefs: [...left.featureRefs, ...right.featureRefs],
      evaluations: [...left.evaluations, ...right.evaluations, { node_ref: ref, negated: negate, kind: node.kind,
        left: left.truth, right: right.truth, result: and ? left.truth && right.truth : left.truth || right.truth }] };
  }
  const feature = node.feature_ref, comparator = node.comparator;
  if (!feature || !comparator || !features.has(feature)) return;
  const actual = features.get(feature);
  let condition: Clause | undefined, measured: Clause | undefined, truth: boolean | undefined;
  if (typeof actual === 'boolean' && typeof node.value === 'boolean' && (comparator === 'EQ' || comparator === 'NE')) {
    const required = (comparator === 'NE') !== negate ? !node.value : node.value;
    condition = booleanProperty(feature, required);
    measured = booleanProperty(feature, actual);
    truth = actual === required;
  } else if (typeof actual === 'number' && Number.isSafeInteger(actual) && actual >= 0
    && typeof node.value === 'number' && Number.isSafeInteger(node.value) && node.value >= 0) {
    const match = /^COUNT:(\d+)$/.exec(feature);
    if (!match && feature !== 'LENGTH') return;
    const ink = match ? Number(match[1]) : undefined;
    const effective = negate ? inverse[comparator] : comparator;
    if (!effective) return;
    condition = numericCondition(effective, node.value, ink);
    measured = action('contain', { subject: noun('sequence', { article: 'this' }), object: quantity(actual, ink) });
    truth = numericTruth(effective, actual, node.value);
  }
  if (!condition || !measured || truth === undefined) return;
  return { condition, measured: [measured], truth, nodes: [node], featureRefs: [feature],
    evaluations: [{ node_ref: ref, feature_ref: feature, actual, comparator, required: node.value, negated: negate, result: truth }] };
}

export function labeledRuleChoiceRationale(facts: LabeledRuleChoiceFacts, evidence: readonly string[]) {
  if (!facts.domainComplete || !facts.robustAgreement || facts.models !== facts.compatible.length
    || !facts.models || facts.positiveLabel === facts.negativeLabel) return;
  const matchingPrediction = (rule: LabeledRuleIdentity) => facts.predictions.find(prediction =>
    prediction.model_ref === rule.model_ref && prediction.predicate_ref === rule.predicate_ref);
  if (!facts.compatible.every(rule => {
    const prediction = matchingPrediction(rule);
    return prediction?.predicted_label_ref === String(facts.label) && prediction.submission_precondition === true;
  })) return;
  const grammar = new Map(facts.grammar.map(node => [node.node_ref, node]));
  // Keep every required prediction in the receipt, but count logical
  // supports using the same equivalence relation as the decision.
  const classes = new Map<string, string[]>();
  for (const { predicate_ref } of facts.compatible) {
    const key = predicateKey(predicate_ref, grammar);
    if (!key) return;
    const group = classes.get(key) ?? [];
    group.push(predicate_ref);
    classes.set(key, group);
  }
  const supports = classes.size;
  const features = new Map(facts.features.map(feature => [feature.feature_ref, feature.value]));
  for (const selected of facts.compatible) {
    const rule = describe(selected.predicate_ref, grammar, features);
    if (!rule || (rule.truth ? facts.positiveLabel : facts.negativeLabel) !== facts.label) continue;
    const exact = rule.evaluations.filter(({ comparator, negated, required }) =>
      (negated ? comparator === 'NE' : comparator === 'EQ') && typeof required === 'number' && required > 0);
    if (!exact.every(({ feature_ref, actual }) => {
      if (feature_ref === 'LENGTH') return facts.queryValues.length === actual;
      const ink = /^COUNT:(\d+)$/.exec(String(feature_ref));
      return !!ink && facts.queryValues.filter(value => value === Number(ink[1])).length === actual;
    })) continue;
    const label = noun('label', { ink: facts.label, location: site(facts.controlPoint[0] + 1, facts.controlPoint[1] + 1, 'pixel') });
    const clauses: Clause[] = [];
    if (facts.reused) clauses.push(action('stay', { subject: noun('example', { plural: true }), state: 'unchanged' }));
    clauses.push(
      action('fit', { subject: count('rule', supports, undefined, 'compatible'), object: count('example', facts.examples, facts.examples) }),
      relate('when', action('select', { subject: exact.length && supports === 1 ? noun('rule') : noun('rule', { article: 'a', modifier: 'compatible' }),
        object: noun('label', { ink: facts.positiveLabel }) }), rule.condition),
      ...rule.measured,
      relate('so', action('hold', { subject: noun('condition', { article: 'this' }), ...(rule.truth ? {} : { negative: true as const }) }),
        action('select', { subject: noun('rule', { article: 'this' }), object: label }), 'comma'),
      ...(supports > 1 ? [action('agree', { subject: count('rule', supports, supports),
        destination: { preposition: 'on', term: noun('label', { ink: facts.label }) } })] : []),
    );
    const progress = facts.progress;
    const expected: Clause[] = progress ? [
      action('have', { subject: noun('counter'), object: count('mark', progress.filled, progress.marks, 'filled') }),
      check(action('become', { subject: noun('mark', { modifier: 'next' }), object: color(facts.label) })),
      action('be', { subject: count('mark', progress.filled + 1, progress.marks), state: 'filled', tense: 'should' }),
      check(action(progress.filled + 1 === progress.marks ? 'complete' : 'show', { subject: noun('game'),
        object: progress.filled + 1 === progress.marks ? noun('level', { article: 'this' }) : noun('sequence', { modifier: 'next' }) })),
    ] : [
      action('select', { object: label }),
      check(relate('or', action('show', { subject: noun('game'), object: noun('sequence', { modifier: 'next' }) }),
        action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) }))),
    ];
    const usedFeatures = new Set(rule.featureRefs);
    const measured = {
      models: facts.models, supports, predicateGroups: [...classes.values()], examples: facts.examples, label: facts.label, reused: facts.reused,
      domainComplete: facts.domainComplete, robustAgreement: facts.robustAgreement,
      compatible: facts.compatible, predictions: facts.predictions,
      ruleWitness: { selected, nodes: [...new Map(rule.nodes.map(node => [node.node_ref, node])).values()],
        features: facts.features.filter(feature => usedFeatures.has(feature.feature_ref)),
        evaluations: rule.evaluations, result: rule.truth, positiveLabel: facts.positiveLabel, negativeLabel: facts.negativeLabel },
      queryValues: facts.queryValues, queryBounds: facts.queryBounds, controlPoint: facts.controlPoint,
      ...(progress ? { progress } : {}),
    };
    return choiceRationale('labels.measured_rule_consensus', sentences(...clauses), measured, evidence, {
      goal: action('select', { object: label }), expected: sentences(...expected),
    });
  }
  return;
}
