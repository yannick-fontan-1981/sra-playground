import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ReplenishmentChoiceFacts } from './choice-progress-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, compareTerms, count, input, noun, pair, relate, sentences, site, termList,
  type Clause, type Term } from './reasoning-english.ts';

type Encounter = { room: number; phase: string; quota: number | null; queue: readonly number[]; enemy: readonly number[] };
type Duel = { duel_cursor: number; left_head_ref: string; right_head_ref: string; outcome: string;
  consumed_occurrence_refs?: readonly string[] };
type Plan = { steps: readonly { kind: string; expected_context: Encounter }[]; trace: readonly Duel[] };
type Scene = { current: number; order: readonly NativeBox[];
  rooms: readonly { left: readonly { value: number; point: NativePoint }[]; right: readonly { value: number; point: NativePoint }[] }[];
  buttons: readonly { type: number; value: number; point: NativePoint }[];
  legend: { pairs: readonly (readonly number[])[]; [key: string]: unknown } };
export interface ReplenishmentClarityContext {
  room: number; rooms: readonly NativeBox[];
  lineup: readonly { type: number; controlledInk: number; opposingInk: number | null; button: NativePoint }[];
  ownSites: readonly NativePoint[]; enemySites: readonly NativePoint[];
  nextEncounter: Encounter | null; finalTypes: readonly number[] | null;
  legend: Readonly<Record<string, unknown>>;
}
export interface ReplenishmentClarityFacts extends ReplenishmentChoiceFacts {
  forecast: Encounter | null; clarity: ReplenishmentClarityContext;
}

/** Capture the measured palette/room mapping and the already selected encounter.
 * No queue reduction, route search, new ranking or action selection happens here. */
export function replenishmentClarityContext(scene: Scene, plan: Plan, finalTypes?: readonly number[]): ReplenishmentClarityContext {
  const current = scene.rooms[scene.current]!;
  return { room: scene.current, rooms: scene.order,
    lineup: scene.buttons.map(button => ({ type: button.type, controlledInk: button.value,
      opposingInk: scene.legend.pairs[button.type]?.find(value => value !== button.value) ?? null, button: button.point })),
    ownSites: current.left.map(piece => piece.point), enemySites: current.right.map(piece => piece.point),
    nextEncounter: plan.steps.find(step => step.kind === 'engage')?.expected_context ?? null,
    finalTypes: finalTypes ?? null, legend: scene.legend };
}

export function replenishmentClarityRationale(f: ReplenishmentClarityFacts, evidence: readonly string[]) {
  const c = f.clarity, model = noun('model', { modifier: 'conditional' });
  const why: Clause[] = [], expected: Clause[] = [];
  const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
  const room = (index: number) => {
    const box = c.rooms[index];
    return noun('room', box ? { location: pixel([Math.floor((box[0] + box[2]) / 2), Math.floor((box[1] + box[3]) / 2)]) } : {});
  };
  const queue = (side: 'controlled' | 'opposing', index?: number) => noun('queue', { modifier: side,
    ...(index === undefined ? {} : { location: room(index) }) });
  const ink = (type: number, side: 'controlled' | 'opposing') => {
    const entry = c.lineup.find(item => item.type === type);
    return side === 'controlled' ? entry?.controlledInk : entry?.opposingInk ?? undefined;
  };
  const piece = (type: number, side: 'controlled' | 'opposing', at?: NativePoint) => noun('piece', {
    modifier: side, ...(ink(type, side) === undefined ? {} : { ink: ink(type, side) }), ...(at ? { location: pixel(at) } : {}) });
  const order = (types: readonly number[], side: 'controlled' | 'opposing'): Term => noun('sequence', {
    of: termList(...types.map(type => ink(type, side) === undefined ? noun('piece', { modifier: 'unknown' }) : color(ink(type, side)!))) });
  const reinforcement = (type: number | null, selected = false) => {
    const entry = c.lineup.find(item => item.type === type);
    return noun('reinforcement', { ...(selected ? { modifier: 'selected' as const } : {}),
      ...(entry ? { ink: entry.controlledInk, location: pixel(entry.button) } : {}) });
  };
  const plan = (type: number | null) => noun('route', { with: reinforcement(type) });
  const finalCount = (subject: Term, survivors: number) => action('project', { subject,
    object: count('piece', survivors, undefined, 'remaining'), destination: { preposition: 'after', term: noun('encounter', { modifier: 'final' }) } });
  const chosen = reinforcement(f.selectedType, true);

  why.push(action('use', { subject: model, object: pair(noun('legend', { modifier: 'visible' }), noun('order', { of: queue('controlled') })) }));
  if (f.engage) {
    why.push(action('compare', { subject: noun('encounter', { modifier: 'current', location: room(c.room) }),
      object: pair(count('piece', f.own.length, undefined, 'controlled'), count('piece', f.enemy.length, undefined, 'opposing')) }));
    if (f.final) why.push(action('be', { subject: noun('encounter', { modifier: 'current' }), object: noun('encounter', { modifier: 'last', of: noun('route', { modifier: 'visible' }) }) }));
    else if (f.forecast) why.push(action('project', { subject: model,
      object: count('piece', f.forecast.queue.length, undefined, 'remaining'), destination: { preposition: 'for', term: noun('stage', { modifier: 'next' }) } }));
    why.push(finalCount(noun('plan', { modifier: 'complete' }), f.survivors));
  } else {
    if (f.quota !== null) why.push(action('permit', { subject: noun('allowance', { modifier: 'visible' }), object: count('reinforcement', f.quota) }));
    const other = f.candidates.find(candidate => candidate.kind === 'assign' && candidate.type !== f.selectedType);
    why.push(action('require', { subject: plan(f.selectedType), object: count('command', f.cost) }), finalCount(plan(f.selectedType), f.survivors));
    if (other) {
      why.push(action('require', { subject: plan(other.type), object: count('command', other.cost) }), finalCount(plan(other.type), other.survivors));
      if (f.cost < other.cost) why.push(relate('because', action('rank', { subject: plan(f.selectedType), state: 'first',
        destination: { preposition: 'before', term: plan(other.type) } }), compareTerms(count('command', f.cost), 'is less than', count('command', other.cost))));
      else if (f.cost === other.cost && f.survivors > other.survivors) why.push(relate('because',
        action('rank', { subject: plan(f.selectedType), state: 'first', destination: { preposition: 'before', term: plan(other.type) } }),
        relate('and', compareTerms(count('command', f.cost), 'equals', count('command', other.cost)),
          compareTerms(count('piece', f.survivors, undefined, 'remaining'), 'exceeds', count('piece', other.survivors, undefined, 'remaining')))));
    } else if (f.buttons > 1) why.push(action('find', { subject: noun('search', { of: model }), object: count('reinforcement', 1, undefined, 'viable'),
      destination: { preposition: 'within', term: count('command', f.remaining, undefined, 'available') } }),
    action('preserve', { subject: chosen, object: noun('route', { modifier: 'modeled', of: noun('encounter', { modifier: 'visible', plural: true }) }) }));
  }

  const encounter = c.nextEncounter;
  const end = f.trace.findIndex((duel, index) => index > 0 && duel.duel_cursor === 0);
  const firstTrace = end < 0 ? f.trace : f.trace.slice(0, end);
  // Read the retained first encounter in order. Group only consecutive identical
  // outcomes with the same surviving occurrence (or matching pairs removed).
  // This describes the selected trace; it does not reduce queues or search again.
  const groups: { outcome: string; left: number[]; right: number[]; key: string }[] = [];
  const completeTrace = f.engage && encounter && firstTrace.length > 0 && firstTrace.every(item => {
    const left = Number(item.left_head_ref.split(':')[1]), right = Number(item.right_head_ref.split(':')[1]);
    return ['LEFT', 'RIGHT', 'BOTH'].includes(item.outcome) && Number.isInteger(left) && Number.isInteger(right)
      && encounter.queue[left] !== undefined && encounter.enemy[right] !== undefined;
  });
  if (completeTrace && encounter) {
    for (const item of firstTrace) {
      const left = Number(item.left_head_ref.split(':')[1]), right = Number(item.right_head_ref.split(':')[1]);
      const key = item.outcome + ':' + (item.outcome === 'LEFT' ? left + ':' + encounter.enemy[right]
        : item.outcome === 'RIGHT' ? right + ':' + encounter.queue[left] : encounter.queue[left] + ':' + encounter.enemy[right]);
      const previous = groups.at(-1);
      if (previous?.key === key) { previous.left.push(left); previous.right.push(right); }
      else groups.push({ outcome: item.outcome, left: [left], right: [right], key });
    }
    const participants = (indices: readonly number[], side: 'controlled' | 'opposing'): Term => {
      const unique = [...new Set(indices)], types = side === 'controlled' ? encounter.queue : encounter.enemy;
      const locations = side === 'controlled' ? c.ownSites : c.enemySites;
      if (unique.length === 1) return piece(types[unique[0]!]!, side, locations[unique[0]!]);
      const value = ink(types[unique[0]!]!, side);
      return { ...count('piece', unique.length, undefined, side), ...(value === undefined ? {} : { ink: value }) };
    };
    for (const [index, group] of groups.entries()) {
      const left = participants(group.left, 'controlled'), right = participants(group.right, 'opposing');
      const comparison = noun('comparison', { modifier: index === 0 ? 'first' : 'following',
        ...(group.left.length > 1 ? { plural: true as const } : {}) });
      const removal = action('remove', { subject: comparison, object: group.outcome === 'BOTH' ? pair(left, right)
        : group.outcome === 'LEFT' ? right : left, tense: 'would' });
      why.push(group.outcome === 'BOTH' ? removal : relate('while', removal, action('remain', {
        subject: group.outcome === 'LEFT' ? left : right, tense: 'would',
        destination: { preposition: 'in', term: queue(group.outcome === 'LEFT' ? 'controlled' : 'opposing') } })));
    }
  }
  const duel = f.engage ? firstTrace[0] : firstTrace.find(item => item.left_head_ref === `ally:${f.own.length}`);
  if (!completeTrace && encounter && duel && duel.outcome !== 'STOP') {
    const leftIndex = Number(duel.left_head_ref.split(':')[1]), rightIndex = Number(duel.right_head_ref.split(':')[1]);
    const leftType = encounter.queue[leftIndex], rightType = encounter.enemy[rightIndex];
    if (leftType !== undefined && rightType !== undefined) {
      const left = piece(leftType, 'controlled', f.engage ? c.ownSites[leftIndex] : undefined);
      const right = piece(rightType, 'opposing', f.engage ? c.enemySites[rightIndex] : undefined);
      const result = duel.outcome === 'BOTH' ? noun('removal', { of: pair(left, right) })
        : noun('piece', { modifier: 'remaining', ink: ink(duel.outcome === 'LEFT' ? leftType : rightType, duel.outcome === 'LEFT' ? 'controlled' : 'opposing') });
      why.push(relate('when', action('predict', { subject: model, object: result,
        destination: { preposition: 'after', term: noun('comparison', { article: 'this' }) } }),
        action('meet', { subject: left, object: right, location: noun('front', { of: noun('queue', { plural: true }) }) })));
    }
  } else if (!f.engage && encounter && firstTrace.length && !duel) why.push(action('keep', { subject: model, object: chosen,
    destination: { preposition: 'after', term: noun('encounter', { modifier: 'next' }) } }));
  if (f.offers > 1) why.push(action('agree', { subject: count('plan', f.offers, undefined, 'tied'),
    destination: { preposition: 'on', term: f.engage ? input(5) : input(6, c.lineup.find(item => item.type === f.selectedType)?.button) } }));
  const following = f.followingTypes.map(type => ink(type, 'controlled') === undefined
    ? noun('piece', { modifier: 'unknown' }) : color(ink(type, 'controlled')!));
  if (following.length === 1) why.push(action('be', {
    subject: noun('reinforcement', { modifier: 'next', of: noun('route', { modifier: 'selected' }) }), object: following[0]! }));
  else if (following.length > 1) why.push(action('include', {
    subject: noun('option', { modifier: 'tied', plural: true }), object: termList(...following),
    destination: { preposition: 'for', term: noun('reinforcement', { modifier: 'next' }) } }));

  expected.push(action('begin', { object: noun('comparison'), destination: { preposition: 'at', term: noun('front', { modifier: 'marked' }) } }));
  if (f.final) {
    expected.push(check(action('clear', { subject: queue('opposing', c.room) })));
    if (c.finalTypes) expected.push(check(action('match', { subject: queue('controlled', c.room), object: order(c.finalTypes, 'controlled') })));
    else expected.push(action('identify', { object: count('piece', f.survivors, undefined, 'remaining') }));
  } else if (f.forecast) {
    if (!f.engage && f.selectedType !== null) expected.push(check(action('follow', { subject: piece(f.selectedType, 'controlled'),
      object: noun('queue', { modifier: 'earlier', of: noun('piece', { modifier: 'controlled', plural: true }) }) })));
    expected.push(check(action('match', { subject: queue('controlled', f.forecast.room), object: order(f.forecast.queue, 'controlled') })));
    if (f.forecast.quota !== null) expected.push(check(action('permit', { subject: noun('allowance', { modifier: 'visible' }),
      object: count('reinforcement', f.forecast.quota) })));
    if (f.forecast.phase === 'COMBAT') expected.push(check(action('match', { subject: queue('opposing', f.forecast.room), object: order(f.forecast.enemy, 'opposing') })));
  }
  const criterion = f.engage ? f.final ? 'encounters.clarity_terminal_order' : 'encounters.clarity_immediate_then_final_order'
    : 'encounters.clarity_ranked_reinforcement';
  return choiceRationale(criterion, sentences(...why), { ...f }, evidence, { expected: sentences(...expected) });
}
