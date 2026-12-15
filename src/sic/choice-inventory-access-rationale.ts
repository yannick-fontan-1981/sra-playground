import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

const and = (...clauses: Clause[]) => clauses.reduce((left, right) => relate('and', left, right));
const n = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const c = (head: Parameters<typeof count>[0], value: number, modifier?: Parameters<typeof count>[3]) => count(head, value, undefined, modifier);
const cell = ([row, column]: readonly number[]) => site(column! + 1, row! + 1);
const pixel = ([x, y]: readonly number[]) => site(x! + 1, y! + 1, 'pixel');
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];

export interface InventoryAccessFacts {
  kind: string; milestone: string | null; known: boolean; recalled: boolean; reusable: boolean; retentionProven: boolean;
  beforeEnergy: number | null; afterEnergy: number | null; remaining: number | null; freeSlots: number | null;
  crossing: readonly number[] | null; sourceState: unknown;
  interaction?: boolean; knownDisplacement?: boolean;

  input?: string; current?: NativePoint; expected?: NativePoint | null; target?: NativePoint; goal?: NativePoint;
  objectAt?: NativePoint; objectColor?: number; objectIndex?: number; milestoneAt?: NativePoint; remainingIncludesCurrent?: boolean;
  slotBoxes?: readonly NativeBox[]; inventoryBefore?: readonly (number | null)[]; inventoryAfter?: readonly (number | null)[];
  acquisition?: string; releasedAt?: string;
  meterAt?: NativePoint; projectedRoute?: boolean; transferObserved?: boolean; opaqueDisplay?: boolean;
}

/** Captures the selected object, its later passage, the current route leg and
 * the reserve forecast before the command; this does not read a return. */
export function inventoryAccessChoice(facts: InventoryAccessFacts, evidence: readonly string[]) {
  const source = noun('object', { modifier: 'selected', ...(facts.objectColor !== undefined ? { ink: facts.objectColor } : {}),
    ...(facts.objectAt ? { location: cell(facts.objectAt) } : {}) });
  const passage = noun('passage', { modifier: 'closed', ...(facts.crossing ? { location: cell(facts.crossing) } : {}) });
  const controlled = noun('piece', { modifier: 'controlled' });
  const target = facts.target ? cell(facts.target) : undefined;
  const selected = facts.input ? input(Number(facts.input.replace(/^ACTION/, ''))) : n('command', 'selected');
  const held = noun('object', { modifier: facts.recalled ? 'remembered' : 'held', ...(facts.objectColor !== undefined ? { ink: facts.objectColor } : {}) });
  const reserve = noun('reserve', { ...(facts.meterAt ? { location: pixel(facts.meterAt) } : {}) });
  let clause: Clause;
  if (facts.kind === 'source' && facts.interaction === false) clause = and(
    action('match', { subject: noun('shape', { of: source }), object: noun('mark', { of: passage }) }),
    relate('so', action('need', { subject: noun('test', { of: n('transfer') }), object: n('contact') }),
      facts.knownDisplacement
        ? action('approach', { subject: n('control', 'measured'), object: source, tense: 'can',
          ...(facts.remaining === null ? {} : { extent: c('command', facts.remaining) }) })
        : check(action('move', { subject: n('control', 'unmeasured'), object: n('piece'), destination: { preposition: 'toward', term: source } }))));
  else if (facts.kind === 'pick' || facts.kind === 'source') clause = and(
    facts.crossing ? action('match', { subject: noun('shape', { of: source }), object: noun('mark', { of: passage }) })
      : action('use', { subject: n('route', 'modeled'), object: source }),
    ...(facts.freeSlots === null ? [] : [action('have', { subject: n('inventory'), object: c('slot', facts.freeSlots, 'free') })]),
    facts.known ? action('prepare', { subject: n('transfer', 'measured'), object: n('access', 'required'), tense: 'can' })
      : check(action('hold', { subject: n('slot', 'empty'), object: source })));
  else if (facts.kind === 'deposit') clause = relate('so', action('need', { subject: n('passage', 'next'), object: n('object', 'different') }),
    action('free', { subject: n('release'), object: n('slot'), purpose: action('preserve', { object: n('object', 'held'), location: n('floor', 'reachable') }) }));
  else if (facts.kind === 'unlock' || facts.kind === 'passage') clause = and(
    action('match', { subject: held, object: noun('mark', { of: passage }) }),
    facts.reusable ? facts.retentionProven ? action('support', { subject: n('return', 'earlier'), object: n('object', 'retained'), tense: 'past' })
      : check(action('stay', { subject: n('object'), location: n('slot') }))
      : action('open', { subject: n('object', 'held'), object: n('route', 'remaining'), tense: 'may' }));
  else if (facts.kind === 'charge' || facts.kind === 'reserve') clause = and(
    action('need', { subject: n('route', 'remaining'), object: n('budget'), ...(facts.remaining === null ? {} : { extent: c('command', facts.remaining) }) }),
    facts.afterEnergy === null ? check(action('restore', { subject: n('object', 'selected'), object: n('budget') }))
      : action('predict', { subject: n('model'), object: c('command', facts.afterEnergy), destination: { preposition: 'after', term: n('refill') } }));
  else if (facts.kind === 'reuse') clause = relate('so', action('transfer', { subject: n('command', 'selected'), object: n('object'), destination: { preposition: 'onto', term: n('slot') }, tense: 'past' }),
    check(action('transfer', { subject: n('command', 'same'), object: n('object', 'different') })));
  else if (facts.kind === 'finish' || facts.kind === 'goal') clause = and(
    action('open', { subject: n('return', 'earlier'), object: n('passage', 'required'), tense: 'past' }),
    action('reach', { subject: n('control', 'measured'), object: noun('exit', { modifier: 'marked',
      ...(facts.goal ? { location: cell(facts.goal) } : facts.target ? { location: cell(facts.target) } : {}) }),
      tense: 'can', destination: { preposition: 'within', term: n('budget', 'remaining') } }));
  else clause = relate('because', action('use', { subject: n('route', 'selected'), object: n('floor', 'open') }),
    action('need', { subject: n('plan'), object: n(facts.milestone === 'pick' ? 'object' : facts.milestone === 'charge' ? 'refill'
      : facts.milestone === 'deposit' ? 'slot' : facts.milestone === 'unlock' ? 'passage' : 'exit', 'next') }));
  const context: Clause[] = [];
  if (facts.acquisition && evidence.includes(facts.acquisition) && (facts.kind === 'unlock' || facts.kind === 'passage')) {
    const slot = facts.objectIndex === undefined ? 0 : facts.inventoryBefore?.indexOf(facts.objectIndex) ?? -1;
    const bounds = facts.slotBoxes?.[slot];
    context.push(action('transfer', { subject: noun('action', { modifier: 'earlier', evidenceActionRef: facts.acquisition }),
      tense: 'past', object: held, destination: { preposition: 'to',
        term: noun('slot', bounds ? { location: pixel(center(bounds)) } : {}) } }));
  }
  if (facts.releasedAt && facts.kind === 'reuse' && evidence.includes(facts.releasedAt)) {
    const bounds = facts.slotBoxes?.[0];
    context.push(action('free', { subject: noun('crossing', { modifier: 'earlier', evidenceActionRef: facts.releasedAt }),
      tense: 'past', object: noun('slot', bounds ? { location: pixel(center(bounds)) } : {}) }));
  }
  if (facts.recalled && facts.opaqueDisplay) context.push(action('remain', { subject: noun('appearance', { of: noun('inventory') }), state: 'unclear' }),
    action('test', { subject: noun('crossing'), object: noun('match', { of: held, with: passage }) }));
  if (facts.kind === 'walk' && facts.milestoneAt) context.push(action('use', { subject: selected, object: noun('floor', { modifier: 'open' }),
    purpose: action('approach', { object: noun(facts.milestone === 'pick' ? 'object' : facts.milestone === 'charge' ? 'refill'
      : facts.milestone === 'unlock' ? 'passage' : facts.milestone === 'deposit' ? 'site' : 'exit', { location: cell(facts.milestoneAt) }) }) }));
  if (!facts.projectedRoute && facts.remaining !== null && !facts.interaction && !facts.knownDisplacement) context.push(
    action('require', { subject: noun('route', { of: noun('test', { modifier: 'next' }) }), object: count('move', facts.remaining),
      ...(target ? { purpose: action('reach', { object: target }) } : {}) }));
  if (facts.beforeEnergy !== null && facts.afterEnergy !== null) context.push(action('predict', { subject: noun('model'),
    content: action('change', { subject: reserve, origin: count('command', facts.beforeEnergy),
      destination: { preposition: 'to', term: count('command', facts.afterEnergy) } }) }));
  const checks: Clause[] = [];
  if (facts.expected) checks.push(action('reach', { subject: controlled, object: cell(facts.expected) }));
  else if (facts.expected === null && !facts.interaction) checks.push(action('measure', { object: noun('movement', { of: selected }) }));
  const free = facts.inventoryBefore?.findIndex(value => value === null) ?? -1;
  const removed = facts.inventoryBefore?.findIndex((value, index) => value !== null && facts.inventoryAfter?.[index] === null) ?? -1;
  const relevant = facts.objectIndex === undefined ? -1 : facts.inventoryBefore?.indexOf(facts.objectIndex) ?? -1;
  const slotIndex = facts.kind === 'pick' || facts.kind === 'source' ? free : relevant >= 0 ? relevant : removed >= 0 ? removed
    : facts.inventoryBefore?.findIndex(value => value !== null) ?? -1;
  const slotBox = slotIndex >= 0 ? facts.slotBoxes?.[slotIndex] : facts.slotBoxes?.length === 1 ? facts.slotBoxes[0] : undefined;
  const slot = noun('slot', { ...(slotBox ? { location: pixel(center(slotBox)) } : {}) });
  const reachesTarget = !!facts.expected && !!facts.target && facts.expected.every((value, index) => value === facts.target![index]);
  if (facts.kind === 'pick' || facts.interaction && (facts.kind === 'source' || facts.kind === 'reuse')) checks.push(
    action('appear', { subject: noun('shape', { of: source }), location: slot }));
  else if (facts.kind === 'deposit') checks.push(action('become', { subject: slot, state: 'empty' }),
    action('appear', { subject: noun('shape', { of: held }), location: noun('floor', { ...(facts.expected ? { location: cell(facts.expected) } : {}) }) }));
  else if (facts.kind === 'unlock' || facts.kind === 'passage' && reachesTarget) checks.push(
    action('open', { subject: passage }), facts.reusable ? action('stay', { subject: held, location: slot })
      : action('leave', { subject: held, object: slot }));
  else if (facts.kind === 'source' && reachesTarget) checks.push(action('appear', { subject: source }));
  if (facts.kind === 'charge' || facts.kind === 'reserve' && reachesTarget) checks.push(action('increase', { subject: reserve,
    ...(facts.beforeEnergy === null ? {} : { origin: count('command', facts.beforeEnergy) }) }));
  else if (facts.afterEnergy !== null) checks.push(action('have', { subject: reserve, object: count('command', facts.afterEnergy) }));
  if (facts.kind === 'finish' || facts.kind === 'goal' && reachesTarget) checks.push(action('advance', { subject: noun('game') }));
  const expected = checks.length ? facts.expected === null && !facts.interaction
    ? sentences(...checks) : check(and(...checks)) : undefined;
  return choiceRationale('inventory-access.object-match-slot-and-reserve.v1', sentences(clause, ...context), { ...facts }, evidence,
    { ...(expected ? { expected } : {}), goal: action('reach', { object: noun('exit', { modifier: 'marked', ...(facts.goal ? { location: cell(facts.goal) } : {}) }) }) });
}

