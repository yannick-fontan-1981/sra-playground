import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, compareTerms, count, input, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

export interface FacetGrowthFacts {
  strategy: string; compound: boolean; empty: boolean; side: boolean; knownSide: boolean; covered: boolean;
  rise: number | null; remainingUnits: number; prefix: number; destination?: readonly number[]; placements?: unknown;
  reference?: unknown; example?: unknown; support?: unknown;
  click?: NativePoint; faceBox?: NativeBox; faceColor?: number; exampleBox?: NativeBox; referenceBox?: NativeBox;
  seedBox?: NativeBox; worldBox?: NativeBox; expectedColoredPixels?: readonly (readonly [number, number, number])[];
  priorFaceRef?: string;
}
const pixel = ([x, y]: readonly number[]) => site(x! + 1, y! + 1, 'pixel');

/** Face identity and the next projected visible render are captured before the
 * click. Logical stencil origins never become fabricated board coordinates. */
export function facetGrowthRationale(facts: FacetGrowthFacts, evidence: readonly string[]) {
  const selected = noun('face', { modifier: facts.side ? 'lateral' : 'top',
    ...(facts.faceColor !== undefined && !facts.empty ? { ink: facts.faceColor } : {}),
    ...(facts.click ? { location: pixel(facts.click) } : {}) });
  const top = facts.side ? noun('face', { modifier: 'top' }) : selected;
  const sides = noun('face', { modifier: 'lateral', plural: true });
  const example = noun('example', { ...(facts.exampleBox ? { location: pixel(facts.exampleBox) } : {}) });
  const reference = noun('reference', { ...(facts.referenceBox ? { location: pixel(facts.referenceBox) } : {}) });
  const region = noun('region', { modifier: 'empty', ...(facts.seedBox ? { location: pixel(facts.seedBox) }
    : facts.click ? { location: pixel(facts.click) } : {}) });
  const click = facts.click ? input(6, facts.click) : noun('click', { modifier: 'next' });
  const earlier = noun('return', { modifier: 'earlier', ...(facts.priorFaceRef ? { evidenceActionRef: facts.priorFaceRef } : {}) });
  const invariants = action('stay', { subject: pair(noun('width', { plural: true, of: sides }),
    noun('edge', { modifier: 'lower', plural: true, of: sides })), state: 'unchanged' });
  let criterion: string, why: Clause, expected: Clause;
  if (facts.covered) {
    criterion = 'facets.front_layer';
    why = sentences(action('require', { subject: reference, object: noun('layer', { modifier: 'new' }),
      destination: { preposition: 'before', term: noun('layer', { modifier: 'earlier' }) } }),
      action('use', { object: selected, purpose: action('prepare', { object: noun('placement', { modifier: 'next' }) }) }));
  } else if (facts.empty) {
    criterion = 'facets.matching_seed_space';
    why = sentences(action('fit', { subject: noun('shape', { of: example }), object: region }),
      action('preserve', { subject: noun('placement', { modifier: 'initial' }), object: noun('region', { modifier: 'free' }),
        destination: { preposition: 'for', term: facts.compound ? noun('piece', { modifier: 'remaining', plural: true }) : sides }, tense: 'can' }),
      action('test', { subject: click, object: noun('appearance', { of: noun('shape', { modifier: 'new' }) }), tense: 'can' }));
  } else if (facts.side && !facts.knownSide) {
    criterion = 'facets.test_exposed_branch';
    why = sentences(action('require', { subject: reference, object: noun('branch', { modifier: 'lateral' }) }),
      action('test', { subject: click, object: noun('extension', { modifier: 'lateral', of: selected }), tense: 'can' }));
  } else if (facts.strategy === 'measure_visible_extension') {
    criterion = 'facets.measure_unconfirmed_extension';
    why = sentences(action('appear', { subject: top, tense: 'past' }),
      compareTerms(noun('height', { of: sides }), 'is less than', noun('height', { of: reference })),
      action('test', { subject: click, object: pair(noun('movement', { modifier: 'upward', of: top }), noun('extension', { of: sides })) }));
  } else {
    criterion = facts.knownSide ? 'facets.reuse_side_effect' : 'facets.reuse_extension';
    why = facts.rise !== null && !facts.compound ? sentences(
      action('move', { subject: noun('click', { modifier: 'earlier' }), object: top, along: noun('direction', { modifier: 'upward' }),
        destination: { preposition: 'by', term: count('pixel', facts.rise) }, tense: 'past' }),
      action('extend', { subject: sides, destination: { preposition: 'by', term: count('pixel', facts.rise) }, tense: 'past' }),
      compareTerms(noun('height', { of: sides }), 'is less than', noun('height', { of: reference })),
      action('repeat', { object: noun('extension', { modifier: 'measured' }), purpose: action('match', { object: reference }) }))
      : sentences(action('confirm', { subject: earlier, object: noun('effect', { of: noun('face', { modifier: 'similar' }) }), tense: 'past' }),
        action('use', { object: selected, purpose: action('produce', { object: noun('piece', { modifier: 'next' }) }) }),
        action('need', { subject: noun('arrangement'), object: count('piece', facts.remainingUnits, undefined, 'remaining') }));
  }
  if (facts.compound) {
    const pixels = facts.expectedColoredPixels ?? [];
    const colors = [...new Set(pixels.map(point => point[2]))];
    const first = pixels.length ? [Math.min(...pixels.map(p => p[0])), Math.min(...pixels.map(p => p[1]))] : undefined;
    const arrangement = noun('arrangement', { modifier: 'planned', ...(first ? { location: pixel(first) } : {}),
      ...(colors.length ? { with: termList(...colors.map(color)) } : {}) });
    const faces = noun('face', { modifier: facts.empty ? 'first' : 'new', ...(facts.empty ? {} : { plural: true as const }) });
    expected = check(relate('and', action('appear', { subject: faces,
      ...(facts.seedBox ? { location: pixel(facts.seedBox) } : {}) }), action('match', { subject: pair(noun('outline'), noun('color', { plural: true })), object: arrangement })));
    if (facts.empty) expected = check(relate('and', action('appear', { subject: noun('piece', { modifier: 'first' }),
      ...(facts.seedBox ? { location: pixel(facts.seedBox) } : {}) }), action('match', { subject: pair(noun('outline'), noun('color', { plural: true })), object: example })));
  } else if (facts.empty) {
    expected = check(relate('and', action('appear', { subject: noun('face', { modifier: 'top' }),
      ...(facts.click ? { location: pixel(facts.click) } : {}) }), action('match', { subject: noun('shape'), object: example })));
  } else {
    const up = noun('displacement', { modifier: 'upward', of: top });
    expected = facts.rise !== null ? check(relate('and',
      relate('and', compareTerms(up, 'equals', count('pixel', facts.rise)),
        compareTerms(noun('extension', { modifier: 'upward', of: sides }), 'equals', count('pixel', facts.rise))), invariants))
      : sentences(action('measure', { object: up }), check(relate('and',
        compareTerms(noun('extension', { modifier: 'upward', of: sides }), 'equals', up), invariants)));
  }
  return choiceRationale(criterion, why, { ...facts }, evidence,
    { goal: action('match', { object: noun('shape', { of: reference }) }), expected });
}
