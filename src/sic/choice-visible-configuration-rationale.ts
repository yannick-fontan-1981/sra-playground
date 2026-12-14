import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, sentences, site, type Clause, type Term } from './reasoning-english.ts';

export interface VisibleCatalogueControl {
  readonly box: NativeBox;
  readonly active: number;
  readonly values: readonly number[];
  readonly swatches: readonly { readonly box: NativeBox; readonly value: number }[];
}
export interface VisibleCatalogueCard {
  readonly box: NativeBox;
  readonly values: readonly number[];
  readonly border: number;
}
export interface VisibleConfigurationChoiceFacts {
  readonly visited: number;
  readonly total: number;
  readonly distance: number;
  readonly ties: number;
  readonly viaCoverage?: boolean;
  readonly factor: number;
  readonly from: number;
  readonly to: number;
  readonly cycle: readonly number[];
  readonly known: boolean;
  readonly cycleSupport: { readonly values: readonly number[]; readonly input: string; readonly ref: string } | null;
  readonly current: readonly number[];
  readonly expected: readonly number[];
  readonly target: readonly number[];
  readonly controls: readonly VisibleCatalogueControl[];
  readonly cards: readonly VisibleCatalogueCard[];
  readonly visitedKeys: readonly string[];
}

const key = (values: readonly number[]) => values.join(',');
const center = ([left, top, right, bottom]: NativeBox): NativePoint => [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];
const at = (point: NativePoint) => site(point[0] + 1, point[1] + 1, 'pixel');
const orderName = (index: number, length: number): 'first' | 'second' | 'last' | undefined =>
  index === 0 ? 'first' : index === length - 1 ? 'last' : index === 1 ? 'second' : undefined;

/** Describe the actual first edge of the breadth-first route. This does not
 * choose another route or infer a successful return from the intended visit. */
export function visibleConfigurationChoiceRationale(facts: VisibleConfigurationChoiceFacts, evidence: readonly string[]) {
  const selected = facts.controls[facts.factor];
  if (!selected || !Number.isSafeInteger(facts.visited) || !Number.isSafeInteger(facts.total)
    || facts.total !== facts.cards.length || facts.visited < 1 || facts.visited >= facts.total
    || !Number.isSafeInteger(facts.distance) || facts.distance < 1
    || !Number.isSafeInteger(facts.ties) || facts.ties < 1
    || facts.current.length !== facts.controls.length || facts.expected.length !== facts.current.length
    || facts.target.length !== facts.current.length || key(facts.cycle) !== key(selected.values)
    || facts.current[facts.factor] !== facts.from || selected.active !== facts.from
    || facts.expected[facts.factor] !== facts.to || facts.from === facts.to
    || facts.expected.some((value, index) => index !== facts.factor && value !== facts.current[index])) return;
  if (facts.known !== (facts.cycleSupport !== null)
    || (facts.cycleSupport && (key(facts.cycleSupport.values) !== key(facts.cycle)
      || !evidence.includes(facts.cycleSupport.ref)))) return;
  const fromIndex = selected.values.indexOf(facts.from), toIndex = selected.values.indexOf(facts.to);
  if (fromIndex < 0 || toIndex !== (fromIndex + 1) % selected.values.length
    || selected.swatches.length !== selected.values.length
    || selected.swatches.some((swatch, index) => swatch.value !== selected.values[index])) return;
  const visited = new Set(facts.visitedKeys), targetKey = key(facts.target), expectedKey = key(facts.expected);
  const target = facts.cards.find(card => key(card.values) === targetKey);
  const immediate = facts.cards.find(card => key(card.values) === expectedKey);
  if (visited.size !== facts.visited || !visited.has(key(facts.current)) || visited.has(targetKey) || !target || !immediate
    || (facts.distance === 1 ? expectedKey !== targetKey : !visited.has(expectedKey))) return;

  const point = center(selected.box);
  const control = noun('control', { modifier: orderName(facts.factor, facts.controls.length), location: at(point) });
  const swatch = (index: number): Term => {
    const witness = selected.swatches[index]!, modifier = orderName(index, selected.swatches.length);
    return noun('swatch', { ...(modifier ? { modifier } : { ink: witness.value }), location: at(center(witness.box)) });
  };
  const destination = noun('card', { modifier: 'unvisited', location: at(center(target.box)) });
  const immediateCard = noun('card', { modifier: facts.distance === 1 ? 'unvisited' : 'visited', location: at(center(immediate.box)) });
  const route = noun('route', { modifier: 'shortest', of: count('click', facts.distance) });
  const visit = noun('visit', { article: 'a', modifier: 'recorded' });
  const remaining = facts.total - facts.visited;
  const clauses: Clause[] = [
    action('have', { subject: count('card', facts.visited, facts.total), object: visit }),
    action('remain', { subject: count('card', remaining, undefined, 'unvisited') }),
    action('require', { subject: noun('route', { modifier: 'planned' }), object: count('click', facts.distance),
      purpose: action('reach', { object: destination }) }),
    action('require', { subject: noun('route', { article: 'this' }), object: noun('click', { modifier: 'fewest', plural: true }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'compared', plural: true }) } }),
  ];
  if (facts.ties > 1 && !facts.viaCoverage) clauses.push(action('rank', {
    subject: noun('order', { modifier: 'rightward', of: noun('control', { plural: true }) }),
    object: noun('route', { modifier: 'selected' }), state: 'first', destination: { preposition: 'among', term: count('route', facts.ties, undefined, 'shortest') },
  }));
  clauses.push(facts.known
    ? action('match', { subject: noun('sequence', { modifier: 'swatch', of: control }),
      object: noun('sequence', { article: 'a', modifier: 'recorded', of: count('swatch', facts.cycle.length) }) })
    : action('remain', { subject: noun('cycle', { of: count('swatch', facts.cycle.length) }), state: 'unconfirmed',
      destination: { preposition: 'for', term: control } }),
    action('change', { subject: control, origin: swatch(fromIndex), destination: { preposition: 'to', term: swatch(toIndex) },
      tense: facts.known ? 'should' : 'may', instrument: noun('click', { article: 'a' }),
      purpose: action(facts.distance === 1 ? 'reach' : 'follow', { object: facts.distance === 1 ? destination : route }) }),
  );
  if (facts.distance > 1) clauses.push(action('use', { subject: noun('step', { article: 'this' }), object: immediateCard,
    purpose: action('reach', { object: destination }) }));

  const expected = sentences(
    check(action('change', { subject: control, origin: swatch(fromIndex), destination: { preposition: 'to', term: swatch(toIndex) } })),
    action('keep', { subject: noun('control', { modifier: 'other', plural: true }),
      object: noun('value', { modifier: 'current', plural: true }), tense: 'should' }),
    check(action('become', { subject: immediateCard, state: 'active' })),
    action('have', { subject: count('card', facts.visited + (facts.distance === 1 ? 1 : 0), facts.total), object: visit, tense: 'should' }),
    ...(remaining === 1 && facts.distance === 1 ? [check(action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) }))] : []),
  );
  return choiceRationale(facts.known ? 'catalogue_detail.shortest_unvisited_configuration' : 'catalogue_detail.test_new_factor_cycle',
    sentences(...clauses), { ...facts, fromSwatch: fromIndex + 1, toSwatch: toIndex + 1, controlPoint: point,
      targetBox: target.box, immediateBox: immediate.box, immediateAlreadyVisited: visited.has(expectedKey) }, evidence, {
      goal: action(facts.distance === 1 ? 'reach' : 'follow', { object: facts.distance === 1 ? destination : route, instrument: input(6, point) }), expected,
    });
}
