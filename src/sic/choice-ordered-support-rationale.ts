import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
type Point = readonly [number, number];

export interface SupportChoiceFacts {
  selection: boolean; source: number; destination: number; target: number; extent: number; receiving: number | null;
  nextExposed: number | null; configuration: readonly (readonly number[])[]; expected: readonly (readonly number[])[];
  route: readonly unknown[]; traversalOrder: number; traversalOrders: readonly (readonly number[])[]; stateBound: number; depthBound: number; known: boolean;
  supportPoints?: readonly Point[]; memberInk?: number;
  earlierTransfer?: { from:number; to:number; width:number; receiver:number; incoming:number };
}

// Evidence stores raw board indices. The public command renderer uses
// one-based coordinates, including points on the top and left edges.
export const supportPixel = ([x, y]: Point) => site(x + 1, y + 1, 'pixel');

// The visual order comes from distinct aligned points, not the planner's indices.
export function support(facts: SupportChoiceFacts, index: number, coordinates = true): Term {
  const points = facts.supportPoints, point = points?.[index];
  const at = point && coordinates ? { location: supportPixel(point) } : {};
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
    ...(point ? { location: supportPixel(point) } : {}) });
}

type Step = { extent: number; source_support_index: number; destination_support_index: number };
function isStep(value: unknown): value is Step {
  return !!value && typeof value === 'object' && 'extent' in value && typeof value.extent === 'number'
    && 'source_support_index' in value && Number.isInteger(value.source_support_index)
    && 'destination_support_index' in value && Number.isInteger(value.destination_support_index);
}

// Inspect only the chosen route, starting at the projected end of this transfer.
// A temporary base must both receive a smaller piece directly and leave again.
// Checking each retained step prevents attributing an arrival through a stale
// source or an intervening layer. No candidate search or executed return here.
function temporaryUse(facts: SupportChoiceFacts) {
  const first = facts.route[0];
  if (!isStep(first) || first.source_support_index !== facts.source
    || first.destination_support_index !== facts.destination || first.extent !== facts.extent
    || facts.expected[facts.destination]?.at(-1) !== facts.extent) return null;
  const stacks = facts.expected.map(stack => [...stack]);
  let arrival: { step: Step; immediate: boolean } | null = null;
  for (let i = 1; i < facts.route.length; i++) {
    const step = facts.route[i];
    if (!isStep(step)) return null;
    const source = stacks[step.source_support_index], receiver = stacks[step.destination_support_index];
    if (!source || !receiver || source === receiver || source.at(-1) !== step.extent
      || (receiver.at(-1) ?? Infinity) <= step.extent) return null;
    if (step.source_support_index === facts.destination && step.extent === facts.extent) return { arrival };
    if (!arrival && step.destination_support_index === facts.destination && receiver.at(-1) === facts.extent)
      arrival = { step, immediate: i === 1 };
    source.pop();
    receiver.push(step.extent);
  }
  return null;
}

export function supportChoiceRationale(facts: SupportChoiceFacts, evidence: readonly string[]) {
  const source = support(facts, facts.source), destination = support(facts, facts.destination);
  const from = support(facts, facts.source, false), to = support(facts, facts.destination, false);
  const selection = noun('piece', { modifier: 'exposed', location: source });
  const selected = noun('piece', { modifier: 'selected' });
  const moving = noun('piece', { ink: facts.memberInk, widthPixels: facts.extent });
  const compatible = facts.receiving === null
    ? action('be', { subject: to, state: 'empty' })
    : action('fit', { subject: moving, tense: 'can', destination: { preposition: 'on',
      term: noun('piece', { widthPixels: facts.receiving }) } });
  const transfer = facts.selection
    ? action('select', { subject: such('SIC'), object: facts.receiving === null
      ? noun('piece', { modifier: 'top', ink: facts.memberInk, widthPixels: facts.extent, location: source }) : selection,
      purpose: action('transfer', { object: such('it'), destination: { preposition: 'to', term: destination } }) })
    : action('move', { subject: such('SIC'), tense: 'can', object: facts.receiving === null
      ? noun('piece', { modifier: 'selected', ink: facts.memberInk, widthPixels: facts.extent }) : selected,
      // The marked support has already been located. Width compatibility
      // states the constraint without repeating an abstract ordering rule.
      origin: facts.source === facts.target ? from : source,
      destination: { preposition: 'to', term: facts.destination === facts.target ? to : destination } });
  const clauses: Clause[] = [compatible, transfer];
  const earlier = facts.earlierTransfer;
  if (facts.selection && earlier && earlier.from === facts.destination && earlier.incoming === facts.extent &&
      facts.configuration[earlier.to]?.at(-1) === earlier.width && facts.configuration[earlier.to]?.at(-2) === earlier.receiver) {
    const moved = noun('piece', { widthPixels: earlier.width });
    const carried = noun('piece', { widthPixels: earlier.receiver, location: support(facts, earlier.to, false) });
    clauses.unshift(action('move', { subject: such('SIC'), tense: 'past', object: moved,
      origin: support(facts, earlier.from, false), destination: { preposition: 'onto', term: carried } }));
  }
  const finalGoal = [
    action('mark', { subject: noun('reference', { modifier: 'visible' }), object: support(facts, facts.target) }),
    action('have', { subject: noun('plan'), object: count('transfer', facts.route.length, undefined, 'remaining'),
      purpose: action('form', { object: noun('stack', { article: 'a' }),
        destination: { preposition: 'on', term: noun('support', { modifier: 'marked' }) } }) }),
  ];

  const temporary = temporaryUse(facts);
  if (temporary?.arrival) {
    const { step, immediate } = temporary.arrival;
    clauses.push(action('enable', { subject: noun('placement', { article: 'this', modifier: 'temporary' }),
      object: noun('transfer', { article: immediate ? 'the' : 'a', modifier: immediate ? 'next' : 'later',
        of: noun('piece', { widthPixels: step.extent }) }),
      origin: support(facts, step.source_support_index, false),
      destination: { preposition: 'onto', term: facts.memberInk === undefined
        ? noun('piece', { widthPixels: facts.extent }) : noun('piece', { ink: facts.memberInk }) } }));
  } else if (temporary && facts.destination === facts.target) {
    clauses.push(action('be', { subject: noun('placement', { article: 'this' }),
      object: noun('step', { article: 'a', modifier: 'temporary' }) }));
  }
  const next = facts.route[1], sourceAfter = facts.expected[facts.source]?.at(-1);
  if (facts.nextExposed !== null) {
    clauses.push(action('expose', { subject: noun('transfer', { modifier: 'planned' }),
      object: noun('piece', { widthPixels: facts.nextExposed, location: from }),
      purpose: action('enable', { object: noun('transfer', { modifier: 'following' }) }) }));
  } else if (isStep(next) && next.destination_support_index === facts.source && next.extent > facts.extent
    && facts.expected[next.source_support_index]?.at(-1) === next.extent
    && (sourceAfter === undefined || sourceAfter > next.extent)) {
    const incoming = noun('piece', { widthPixels: next.extent });
    clauses.push(sourceAfter === undefined
      ? action('free', { subject: noun('transfer', { article: 'this' }), object: from,
        destination: { preposition: 'for', term: incoming } })
      : action('expose', { subject: noun('transfer', { article: 'this' }),
        object: noun('piece', { widthPixels: sourceAfter, location: from }),
        purpose: action('receive', { object: incoming }) }));
  }

  // Keep the immediate hand-off next to the move that makes it possible.
  if (facts.selection || !facts.supportPoints?.[facts.target]) clauses.push(...finalGoal);
  else {
    // The selection already identified the reference. Keep the destination
    // and the cost at placement without describing that marker a second time.
    clauses.push(action('have', { subject: noun('plan'), object: count('transfer',facts.route.length,undefined,'remaining'),
      purpose:action('form',{object:noun('stack',{article:'a'}),destination:{preposition:'on',term:support(facts,facts.target)}}) }));
  }
  const arrival = action('reach', { subject: selected, object: destination });
  const expected = facts.selection
    ? check(action('select', { subject: noun('click'), object: facts.memberInk === undefined ? selection
      : noun('piece', { ink: facts.memberInk, location: noun('top', { of: noun('stack', { location: source }) }) }) }))
    : sentences(check(facts.receiving === null ? arrival : relate('and', arrival,
      action('be', { subject: noun('piece', { widthPixels: facts.receiving }),
        destination: { preposition: 'under', term: selected } }))),
      check(relate('and', sourceAfter === undefined ? action('be', { subject: from, state: 'empty' })
        : action('expose', { subject: from, object: noun('piece', { widthPixels: sourceAfter }) }),
      action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place' }))));
  return choiceRationale(facts.selection ? 'supports.select_exposed_transfer' : 'supports.place_on_wider_or_empty_receiver',
    sentences(...clauses), { ...facts }, evidence, { expected });
}
