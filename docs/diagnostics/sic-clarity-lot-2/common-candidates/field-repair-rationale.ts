/** Integration proposal only. No production producer imports this module.
 * field-repair.ts is shared by DNOI and SYME and is intentionally unchanged. */
import { choiceRationale } from '../../../../src/sic/choice-rationale.ts';
import type { FieldRepairFacts } from '../../../../src/sic/choice-spatial-rationales.ts';
import { action, check, color, count, noun, relate, sentences, site, type Clause } from '../../../../src/sic/reasoning-english.ts';

const pixel = (point: readonly number[]) => site(point[0]! + 1, point[1]! + 1, 'pixel');
const cell = (point: readonly number[]) => noun('cell', { location: pixel(point) });

/** Consume the already selected repair; never rediscover, rank or change it.
 * priorRewrites are filtered by the producer to the current initial color,
 * then to distinct addresses AND observation refs. A known effect needs two
 * such returns, including at least one with the current predicted color. */
export function fieldRepairCandidate(f: FieldRepairFacts, evidence: readonly string[]) {
  const selected = cell(f.point);
  const matching = f.sources.filter(source => source.value === f.expected);
  const clauses: Clause[] = [action('be', { subject: selected, object: color(f.before) }),
    action('predict', { subject: count('model', f.fits, undefined, 'retained'), object: color(f.expected), location: selected })];
  for (const source of matching.slice(0, 2)) clauses.push(action('be', {
    subject: noun('cell', { modifier: 'corresponding', location: pixel(source.point) }), object: color(source.value),
  }));
  if (matching.length > 2) clauses.push(action('show', {
    subject: count('cell', matching.length, undefined, 'corresponding'), object: color(f.expected),
  }));
  if (f.candidates.length > 1) {
    const tied = f.candidates.filter(option => option.support === f.support).length;
    clauses.push(action('have', { subject: noun('repair', { modifier: 'selected' }),
      object: count('source', f.support, undefined, 'corresponding') }));
    if (tied > 1) clauses.push(action('have', { subject: count('repair', tied, undefined, 'eligible'),
      object: noun('support', { modifier: 'equal', article: undefined }) }));
    const competitor = f.candidates.find(option => option.point[0] !== f.point[0] || option.point[1] !== f.point[1]);
    if (competitor && tied <= 1) clauses.push(action('have', { subject: noun('repair', { location: pixel(competitor.point) }),
      object: count('source', competitor.support, undefined, 'corresponding') }));
    clauses.push(action('rank', { subject: noun(tied > 1 ? 'boardOrder' : 'support'), object: noun('repair', { modifier: 'selected' }),
      state: 'first', destination: { preposition: 'among', term: count('repair', tied > 1 ? tied : f.candidates.length, undefined, tied > 1 ? 'tied' : 'eligible') } }));
  }
  const sameTarget = f.priorRewrites.filter(item => item.expected === f.expected).length;
  if (f.priorRewrites.length) {
    clauses.push(action('support', { subject: count('return', f.priorRewrites.length, undefined, 'independent'),
      object: noun('rewrite', { modifier: 'local' }), origin: color(f.before), tense: 'past' }));
    if (f.effectKnown) clauses.push(action('show', { subject: count('return', sameTarget, f.priorRewrites.length, 'independent'),
      object: color(f.expected), tense: 'past' }));
  }
  clauses.push(f.effectKnown
    ? action('use', { object: noun('rewrite', { modifier: 'observed' }), purpose: action('restore', { object: noun('correspondence'), location: selected }) })
    : check(action('restore', { subject: noun('click'), object: noun('correspondence'), location: selected, manner: 'in place' })));
  if (f.continuation) clauses.push(action('use', { subject: noun('prediction', { modifier: 'next' }),
    object: noun('cell', { modifier: 'unchanged', plural: true, of: noun('source') }),
    destination: { preposition: 'without', term: noun('cell', { modifier: 'edited', plural: true }) } }));
  const expected = check(relate('and', action('change', { subject: selected, origin: color(f.before),
    destination: { preposition: 'to', term: color(f.expected) }, manner: 'in place' }),
  action('stay', { subject: noun('rest', { of: noun('pattern') }), state: 'unchanged' })));
  return choiceRationale('field_candidate.' + (f.continuation ? 'guarded_continuation' : f.effectKnown ? 'reuse_same_initial_color'
    : f.priorRewrites.length ? 'repeat_independent_test' : 'first_local_test'), sentences(...clauses),
  { ...f, candidateOnly: true, effectSupportScope: { initialColor: f.before, independentReturns: f.priorRewrites.length,
    matchingTargetReturns: sameTarget, requiredIndependentReturns: 2 } }, evidence,
  { goal: action('restore', { object: noun('correspondence'), location: selected }), expected });
}
