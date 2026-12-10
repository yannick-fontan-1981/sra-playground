import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';
type Point = readonly [number, number];

export interface SupportChoiceFacts {
  selection: boolean; source: number; destination: number; target: number; extent: number; receiving: number | null;
  nextExposed: number | null; configuration: readonly (readonly number[])[]; expected: readonly (readonly number[])[];
  route: readonly unknown[]; traversalOrder: number; traversalOrders: readonly (readonly number[])[]; stateBound: number; depthBound: number; known: boolean;
  supportPoints?: readonly Point[];
}
export function supportChoiceRationale(facts: SupportChoiceFacts, evidence: readonly string[]) {
  const support = (index: number, fallback: 'selected' | 'receiving' | 'marked'): Term => {
    const point = facts.supportPoints?.[index], points = facts.supportPoints;
    const horizontal = point && points?.every(other => other[1] === point[1]);
    const modifier = horizontal && points!.length > 1 && points!.every(other => other === point || other[0] > point[0]) ? 'leftmost'
      : horizontal && points!.length > 1 && points!.every(other => other === point || other[0] < point[0]) ? 'rightmost'
        : horizontal && points!.length === 3 ? 'central' : fallback;
    return noun('support', { modifier, ...(point ? { location: site(point[0], point[1], 'pixel') } : {}) });
  };
  const source = support(facts.source, 'selected'), destination = support(facts.destination, 'receiving');
  const target = support(facts.target, 'marked');
  const piece = noun('piece', { modifier: 'exposed', location: source });
  const compatible = facts.receiving === null ? action('remain', { subject: destination, state: 'empty' })
    : compareTerms(noun('width', { modifier: 'exposed', of: count('pixel', facts.extent) }), 'is less than',
      noun('width', { modifier: 'receiving', of: count('pixel', facts.receiving) }));
  let clause: Clause = relate('so', compatible, facts.selection
    ? action('enable', { subject: noun('selection', { of: piece }), object: noun('transfer', { modifier: 'next' }),
      destination: { preposition: 'to', term: destination } })
    : action('move', { subject: noun('placement', { modifier: 'modeled' }), object: noun('piece', { modifier: 'selected' }),
      origin: source, destination: { preposition: 'to', term: destination },
      purpose: action('preserve', { object: noun('order', { of: noun('width', { plural: true }) }) }) }));
  clause = sentences(action('mark', { subject: noun('reference', { modifier: 'visible' }), object: target }), clause);
  if (facts.receiving === null) clause = sentences(clause, action('be', {
    subject: noun('width', { of: piece }), object: count('pixel', facts.extent) }));
  if (facts.nextExposed !== null) clause = sentences(clause,
    action('expose', { subject: noun('transfer', { modifier: 'modeled' }),
      object: noun('piece', { with: noun('width', { article: 'a', of: count('pixel', facts.nextExposed) }), location: source }),
      purpose: action('enable', { object: noun('transfer', { modifier: 'following' }) }) }));
  clause = sentences(clause, action('use', { subject: noun('search'), object: noun('route', { modifier: 'first', of: count('transfer', facts.route.length) }),
    instrument: noun('order', { modifier: 'declared' }), destination: { preposition: 'toward', term: target } }));
  const expected = facts.selection ? check(action('select', { subject: noun('click'), object: piece }))
    : sentences(check(action('reach', { subject: noun('piece', { modifier: 'selected' }), object: destination })),
      check(action('match', { subject: noun('arrangement', { of: noun('support', { modifier: 'all', plural: true }) }),
        object: noun('forecast') })));
  return choiceRationale(facts.selection ? 'supports.select_exposed_transfer' : 'supports.place_on_wider_or_empty_receiver', clause, { ...facts }, evidence, { expected });
}

