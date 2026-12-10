import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
type Point = readonly [number, number];

export interface SupportChoiceFacts {
  selection: boolean; source: number; destination: number; target: number; extent: number; receiving: number | null;
  nextExposed: number | null; configuration: readonly (readonly number[])[]; expected: readonly (readonly number[])[];
  route: readonly unknown[]; traversalOrder: number; traversalOrders: readonly (readonly number[])[]; stateBound: number; depthBound: number; known: boolean;
  supportPoints?: readonly Point[]; memberInk?: number;
}

// The visual order comes from distinct aligned points, not the planner's indices.
function support(facts: SupportChoiceFacts, index: number, coordinates = true): Term {
  const points = facts.supportPoints, point = points?.[index];
  const at = point && coordinates ? { location: site(point[0], point[1], 'pixel') } : {};
  if (points && point && points.length > 1 && points.every(p => p[1] === point[1])
    && new Set(points.map(p => p[0])).size === points.length) {
    const rank = points.filter(p => p[0] < point[0]).length;
    if (rank === 0 || rank === points.length - 1)
      return noun('support', { modifier: rank === 0 ? 'leftmost' : 'rightmost', ...at });
    if (points.length === 3) return noun('support', { modifier: 'central', ...at });
    if (points.length === 4) return noun('support', { modifier: rank === 1 ? 'leftmost' : 'rightmost',
      of: noun('pair', { modifier: 'central' }), ...at });
  }
  return noun('support', { modifier: index === facts.target ? 'marked' : index === facts.destination ? 'receiving' : 'initial',
    ...(point ? { location: site(point[0], point[1], 'pixel') } : {}) });
}

type Step = { extent: number; source_support_index: number; destination_support_index: number };
function isStep(value: unknown): value is Step {
  return !!value && typeof value === 'object' && 'extent' in value && typeof value.extent === 'number'
    && 'source_support_index' in value && Number.isInteger(value.source_support_index)
    && 'destination_support_index' in value && Number.isInteger(value.destination_support_index);
}
const width = (extent: number) => noun('width', { article: 'a', of: count('pixel', extent) });

export function supportChoiceRationale(facts: SupportChoiceFacts, evidence: readonly string[]) {
  const source = support(facts, facts.source), destination = support(facts, facts.destination);
  const from = support(facts, facts.source, false), to = support(facts, facts.destination, false);
  const selection = noun('piece', { modifier: 'exposed', location: source });
  const selected = noun('piece', { modifier: 'selected' });
  const moving = noun('piece', { ink: facts.memberInk, with: width(facts.extent) });
  const compatible = facts.receiving === null
    ? action('be', { subject: to, state: 'empty' })
    : action('fit', { subject: moving, tense: 'can', destination: { preposition: 'on',
      term: noun('piece', { modifier: 'wider', with: width(facts.receiving) }) } });
  const transfer = facts.selection
    ? action('select', { subject: such('SIC'), object: facts.receiving === null
      ? noun('piece', { modifier: 'top', ink: facts.memberInk, with: width(facts.extent), location: source }) : selection,
      purpose: action('transfer', { object: such('it'), destination: { preposition: 'to', term: destination } }) })
    : action('move', { subject: such('SIC'), tense: 'can', object: facts.receiving === null
      ? noun('piece', { modifier: 'selected', ink: facts.memberInk, with: width(facts.extent) }) : selected,
      origin: source, destination: { preposition: 'to', term: destination },
      purpose: action('preserve', { object: noun('order', { of: noun('width', { plural: true }) }) }) });
  const clauses: Clause[] = [
    action('mark', { subject: noun('reference', { modifier: 'visible' }), object: support(facts, facts.target) }),
    action('have', { subject: noun('plan'), object: count('transfer', facts.route.length, undefined, 'remaining'),
      purpose: action('form', { object: noun('stack', { article: 'a' }),
        destination: { preposition: 'on', term: noun('support', { modifier: 'marked' }) } }) }),
    compatible, transfer,
  ];

  // A move onto the target can be temporary. Attribute that only to a retained
  // later move of the same unique width from that support, never to a replay.
  if (facts.destination === facts.target && facts.route.slice(1).some(step =>
    isStep(step) && step.extent === facts.extent && step.source_support_index === facts.destination)) {
    clauses.push(action('be', { subject: noun('placement', { article: 'this' }),
      object: noun('step', { article: 'a', modifier: 'temporary' }) }));
  }
  const next = facts.route[1], sourceAfter = facts.expected[facts.source]?.at(-1);
  if (facts.nextExposed !== null) {
    clauses.push(action('expose', { subject: noun('transfer', { modifier: 'planned' }),
      object: noun('piece', { with: width(facts.nextExposed), location: from }),
      purpose: action('enable', { object: noun('transfer', { modifier: 'following' }) }) }));
  } else if (isStep(next) && next.destination_support_index === facts.source && next.extent > facts.extent
    && facts.expected[next.source_support_index]?.at(-1) === next.extent
    && (sourceAfter === undefined || sourceAfter > next.extent)) {
    const incoming = noun('piece', { with: width(next.extent) });
    clauses.push(sourceAfter === undefined
      ? action('free', { subject: noun('transfer', { article: 'this' }), object: from,
        destination: { preposition: 'for', term: incoming } })
      : action('expose', { subject: noun('transfer', { article: 'this' }),
        object: noun('piece', { with: width(sourceAfter), location: from }),
        purpose: action('receive', { object: incoming }) }));
  }

  const arrival = action('reach', { subject: selected, object: destination });
  const expected = facts.selection
    ? check(action('select', { subject: noun('click'), object: facts.memberInk === undefined ? selection
      : noun('piece', { ink: facts.memberInk, location: noun('top', { of: noun('stack', { location: source }) }) }) }))
    : sentences(check(facts.receiving === null ? arrival : relate('and', arrival,
      action('be', { subject: noun('piece', { with: width(facts.receiving) }),
        destination: { preposition: 'under', term: selected } }))),
      check(relate('and', sourceAfter === undefined ? action('be', { subject: from, state: 'empty' })
        : action('expose', { subject: from, object: noun('piece', { with: width(sourceAfter) }) }),
      action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place' }))));
  return choiceRationale(facts.selection ? 'supports.select_exposed_transfer' : 'supports.place_on_wider_or_empty_receiver',
    sentences(...clauses), { ...facts }, evidence, { expected });
}
