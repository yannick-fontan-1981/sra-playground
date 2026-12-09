import { choiceRationale } from './choice-rationale.ts';
import { action, compareTerms, count, input, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

export interface FieldChoiceFacts {
  readonly box: readonly [number, number, number, number];
  readonly actual: number;
  readonly expected: number | null;
  readonly intermediate: boolean;
  readonly sourcePoints: readonly (readonly [number, number])[];
  readonly allowed: readonly number[];
  readonly excludesActual: boolean;
  readonly samples: readonly { readonly address: string; readonly from: number; readonly to: number; readonly ref?: string }[];
  readonly alternatives: readonly { readonly address: string; readonly sources: number }[];
  readonly binary?: { readonly marked: boolean; readonly effect?: string; readonly projected?: true; readonly changes: readonly unknown[] };
  readonly evidence: readonly string[];
}

/** Called inside the field selector with its mismatches, ordering and measured
 * successor samples. The returned cell is deliberately not an input here. */
export function fieldChoiceRationale(facts: FieldChoiceFacts) {
  const { box, actual, expected, intermediate, sourcePoints, samples, alternatives, binary, evidence } = facts;
  const { evidence: ignored, ...argumentsUsed } = facts;
  const at = site(box[0] + 1, box[1] + 1, 'pixel');
  const selected = noun('cell', { ink: actual, location: at });
  const click = input(6, [box[0] + Math.floor((box[2] - box[0] + 1) / 2), box[1] + Math.floor((box[3] - box[1] + 1) / 2)]);
  const goal = action(expected === null ? 'test' : 'use', { object: noun('effect', { of: click }) });
  if (binary) {
    const affected = count('cell', binary.changes.length);
    const clause = expected === null
      ? relate('and', action('mark', { subject: noun('pattern', { modifier: 'visible' }), object: selected }),
        action('require', { subject: noun('effect', { of: click }), object: noun('test'),
          purpose: action('identify', { object: affected }) }))
      : relate('and', action('change', { subject: noun('effect', { modifier: 'measured', of: click }), object: affected, tense: 'can' }),
        action('require', { subject: noun('plan'), object: noun('effect', { of: click }),
          purpose: action('match', { object: noun('example', { plural: true }) }) }));
    return choiceRationale(expected === null ? 'field.group_effect_probe' : 'field.group_repair', clause,
      argumentsUsed, evidence, { goal });
  }
  const mismatch = action('match', { subject: selected,
    object: count('example', sourcePoints.length, undefined, 'visible'), negative: true });
  let knowledge: Clause;
  let criterion: string;
  if (expected === null && samples.length === 1) {
    criterion = 'field.replicate_single_cell_effect';
    knowledge = relate('and', action('change', { subject: count('cell', 1, undefined, 'measured'),
      origin: noun('color', { ink: actual }), destination: { preposition: 'to', term: noun('color', { ink: samples[0]!.to }) }, tense: 'past' }),
      action('require', { subject: noun('effect', { modifier: 'verified' }), object: count('cell', 2, undefined, 'distinct') }));
  } else if (expected === null) {
    criterion = 'field.measure_unknown_cell_effect';
    knowledge = action('require', { subject: noun('effect', { of: click }), object: noun('test'),
      purpose: action('identify', { object: noun('response') }) });
  } else {
    criterion = intermediate ? 'field.known_intermediate_rewrite' : 'field.reuse_observed_cell_rewrite';
    knowledge = relate('and', action('change', { subject: count('cell', samples.length, undefined, 'distinct'),
      origin: noun('color', { ink: actual }), destination: { preposition: 'to', term: noun('color', { ink: expected }) }, tense: 'past' }),
      intermediate
        ? action('require', { subject: noun('rewrite', { modifier: 'intermediate' }), object: noun('effect'),
          purpose: action('match', { object: noun('example', { plural: true }) }) })
        : action('match', { subject: noun('color', { ink: expected }), object: count('example', sourcePoints.length) }));
  }
  const constraint = facts.allowed.length === 1 ? relate('and', mismatch,
    action('predict', { subject: noun('model', { modifier: 'fitted' }), object: noun('color', { ink: facts.allowed[0] }), location: at }))
    : mismatch;
  let clause = sentences(constraint, knowledge);
  if (alternatives.length) {
    const otherCount = alternatives[0]!.sources;
    const rank = action('rank', { subject: selected, state: 'first',
      destination: { preposition: 'among', term: count('cell', alternatives.length + 1, undefined, 'eligible') } });
    const order = sourcePoints.length > otherCount
      ? relate('because', rank, compareTerms(count('example', sourcePoints.length), 'exceeds', count('example', otherCount)))
      : { ...rank, instrument: noun('boardOrder') };
    clause = sentences(clause, order);
  }
  return choiceRationale(criterion, clause, argumentsUsed, evidence, { goal });
}
