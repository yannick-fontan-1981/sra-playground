import type { ObservedCommandChoice, ObservedCommandGraph, ProbeOrder } from './observed-command-frontier.ts';
import { inputChoiceRationale, commandTerm } from './choice-input-rationale.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';
import type { NativeBox } from '../logos-engine/v6-native-types.ts';

type Target = { box: NativeBox; shape: { color: number; area: number } };

/** Snapshot the actual comparison, including a leading control displaced by
 * the count. A source/action edge counts once, even after repeated returns.
 * The proposal's catalogue alone is not the order of eligible probes. */
export function recheckChoice(choice: ObservedCommandChoice, order: ProbeOrder, depth: number,
  graph: ObservedCommandGraph, source: string, scope: 'level_recheck' | 'panel', keys: readonly string[],
  change: { action: string; evidence: string } | null, targets: ReadonlyMap<string, Target>,
  targetOrder: string | undefined, evidence: readonly string[]) {
  const excludedHere = (graph[source] ?? []).filter(edge => keys.includes(edge.action))
    .map(({ action, evidence }) => ({ action, evidence }));
  const leading = order.probes[0];
  const compared = new Set([choice.probe, choice.alternative, leading?.action]);
  const returns = Object.entries(graph).flatMap(([state, edges]) => edges.filter(edge => compared.has(edge.action))
    .map(edge => ({ source: state, action: edge.action, evidence: edge.evidence })));
  const refs = [...evidence, ...excludedHere.map(edge => edge.evidence), ...returns.map(edge => edge.evidence)];
  const base = inputChoiceRationale(choice, depth, change, undefined, refs);
  if (!base) return;
  const frontier = { scope, source, states: Object.keys(graph).length, order, excludedHere, returns, targetOrder };
  const target = depth ? undefined : targets.get(choice.probe);
  const peer = !depth && choice.alternative ? targets.get(choice.alternative) : undefined;
  const facts = { ...base.facts, frontier, target: target ?? null, peer: peer ?? null };
  const probe = commandTerm(choice.probe), alternate = choice.alternative && commandTerm(choice.alternative);
  // Retain the ordinary approach, deferred and sole-input explanations.
  if (depth || !probe || !alternate || choice.criterion !== 'encounter_order' || !targetOrder || !peer)
    return choiceRationale(base.criterion, base.clause, facts, base.evidence, { goal: base.goal, expected: base.expected });

  const shape = target && probe.kind === 'input' && probe.point
    ? noun('shape', { ink: target.shape.color, location: site(probe.point[0] + 1, probe.point[1] + 1, 'pixel') }) : undefined;
  const purpose = shape ? action('test', { subject: such('SIC'), object: noun('response', { of: shape }),
    instrument: noun('click', { article: 'a' }) })
    : action('compare', { subject: such('SIC'), object: probe, destination: { preposition: 'with',
      term: noun('click', { plural: true, article: undefined }) }, purpose: action('find', { object: noun('control',
        { article: 'a', with: noun('response', { article: 'a', modifier: 'visible' }) }) }) });
  const comparison = noun('comparison', { article: 'this' });
  const clauses: Clause[] = [purpose];
  const first = leading && commandTerm(leading.action);
  if (first && leading && !leading.deferred && leading.returns > choice.witnessedReturns) {
    clauses.push(action('have', { subject: first, object: count('test', leading.returns, undefined, 'recorded'),
      destination: { preposition: 'in', term: comparison } }));
  }
  const addressed = (term: typeof probe) => term.kind === 'input' && term.point
    ? noun('click', { article: 'a', location: site(term.point[0] + 1, term.point[1] + 1, 'pixel') }) : term;
  const tied = choice.witnessedReturns === 0
    ? action('have', { subject: pair(addressed(probe), addressed(alternate)), object: noun('test', {
      article: 'no', modifier: 'recorded', plural: true }), destination: { preposition: 'in', term: comparison } })
    : action('tie', { subject: pair(probe, alternate), destination: { preposition: 'at',
      term: count('test', choice.witnessedReturns, undefined, 'recorded') } });
  clauses.push(relate('so', tied, action('rank', { subject: noun('testOrder'), object: addressed(probe), state: 'first' }), 'comma'));
  if (choice.otherInputs > 1) clauses.push(action('include', { subject: comparison,
    object: count('inputValue', choice.otherInputs, undefined, 'other') }));
  const expected = sentences(shape
    ? check(relate('or', action('change', { subject: shape }), action('change', { subject: noun('region', { modifier: 'different', article: 'a' }) })))
    : check(action('change', { subject: probe, object: noun('board') })),
    action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('frame', { modifier: 'final' }) },
      purpose: action('identify', { object: noun('change', { article: undefined, plural: true, modifier: 'temporary' }) }) }),
    check(action('change', { subject: noun('command', { plural: true, modifier: 'available' }) })));
  return choiceRationale(base.criterion, sentences(...clauses), facts, base.evidence, { goal: base.goal, expected });
}
