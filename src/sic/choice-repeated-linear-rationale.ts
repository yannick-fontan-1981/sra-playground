import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { inputChoiceRationale } from './choice-input-rationale.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import { action, check, count, input, noun, relate, sentences, site, such } from './reasoning-english.ts';

export interface RepeatedLinearChoiceFacts {
  readonly point: NativePoint;
  readonly box: NativeBox;
  readonly length: number;
  readonly comparableSites: readonly NativeBox[];
}

/** The order and return counts come from the selector's comparison. Repeated
 * geometry explains the scope of this test, never a previously learned effect. */
export function repeatedLinearChoiceRationale(choice: ObservedCommandChoice, depth: number,
  facts: RepeatedLinearChoiceFacts, evidence: readonly string[]) {
  const base = inputChoiceRationale(choice, depth, null, undefined, evidence);
  if (!base) return;
  const selected = noun('line', { modifier: 'selected',
    location: site(facts.point[0] + 1, facts.point[1] + 1, 'pixel') });
  const context = action('have', { subject: count('line', facts.comparableSites.length + 1, undefined, 'visible'),
    object: noun('length', { modifier: 'same', of: count('pixel', facts.length) }) });
  const preparation = action('repeat', { subject: input(6, facts.point), object: noun('change', { modifier: 'observed' }), tense: 'can' });
  const expected = depth > 0
    ? check(action('repeat', { subject: input(6, facts.point), object: noun('change', { modifier: 'earlier' }) }))
    : sentences(
      check(action('change', { subject: selected })),
      check(action('respond', { subject: noun('line', { modifier: 'other', plural: true,
        with: noun('length', { modifier: 'same' }) }) })),
      check(action('change', { subject: noun('board'), manner: 'elsewhere' })),
    );
  return choiceRationale('repeated_linear.' + base.criterion,
    sentences(depth > 0 ? preparation : context, base.clause,
      ...(depth === 0 ? [check(relate('or', action('remain', { subject: noun('effect', { of: noun('click') }),
        destination: { preposition: 'on', term: selected } }), action('reach', { subject: such('it'),
          object: noun('region', { article: 'a', modifier: 'different' }) })))] : [])),
    { ...base.facts, repeatedLines: { ...facts } }, base.evidence,
    { ...(base.goal ? { goal: base.goal } : {}), expected });
}
