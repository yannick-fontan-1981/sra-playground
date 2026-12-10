import type { ActorChoiceFacts } from './choice-actor-rationales.ts';
import { action, check, count, input, noun, pair, sentences, site, type Clause, type Term } from './reasoning-english.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';

type Cell = readonly [number, number];
type Selection = { readonly from: number; readonly to: number };
export type ActorRouteForecast = {
  readonly kind: 'selection';
  readonly guard: 'selected_actor';
  readonly selection: Selection;
} | {
  readonly kind: 'pose';
  readonly guard: 'relay_pose' | 'platform_pose' | 'transport_pose';
  readonly selection?: Selection;
  readonly actors: readonly { readonly ink: number; readonly from: Cell; readonly to: Cell }[];
  readonly groups: readonly { readonly kind: 'load' | 'reflector' | 'subject' | 'support'; readonly before: readonly Cell[]; readonly after: readonly Cell[] }[];
  readonly fields: readonly { readonly kind: 'passage' | 'platform'; readonly at: Cell; readonly before: boolean; readonly after: boolean;
    readonly control?: Cell; readonly heldBefore?: boolean; readonly heldAfter?: boolean }[];
};

const at = (cell: Cell) => site(cell[0] + 1, cell[1] + 1);
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
const sites = (cells: readonly Cell[]): Term => cells.slice(1).reduce((joined, cell) => pair(joined, at(cell)), at(cells[0]!));
const validCell = (cell: Cell) => cell.length === 2 && cell.every(value => Number.isInteger(value) && value >= 0);
const validInk = (ink: number) => Number.isInteger(ink) && ink >= 0;
function locations(cells: readonly Cell[]) {
  for (const axis of [0, 1] as const) {
    const ordered = [...cells].sort((a, b) => a[axis] - b[axis]);
    if (ordered.length > 2 && ordered.every((cell, index) => cell[1 - axis] === ordered[0]![1 - axis]
      && cell[axis] === ordered[0]![axis] + index)) {
      return { destination: { preposition: 'between' as const, term: pair(at(ordered[0]!), at(ordered.at(-1)!)) } };
    }
  }
  return { location: sites(cells) };
}

function selected(selection: Selection): Clause {
  const mark = noun('mark', { modifier: 'selection' });
  const piece = noun('piece', { ink: selection.to });
  return check(selection.from === selection.to ? action('stay', { subject: mark, location: piece })
    : action('move', { subject: mark, destination: { preposition: 'to', term: piece } }));
}

/** These are the native return guard's retained pre-command targets. This
 * composer accepts neither legacy prose nor the current command's return. */
export function actorRouteExpectedClause(forecast: ActorRouteForecast): Clause | undefined {
  if (forecast.selection && (!validInk(forecast.selection.from) || !validInk(forecast.selection.to))) return;
  if (forecast.kind === 'selection') return selected(forecast.selection);
  if (!forecast.actors.length || forecast.actors.some(actor => !validInk(actor.ink) || !validCell(actor.from) || !validCell(actor.to))
    || forecast.groups.some(group => [...group.before, ...group.after].some(cell => !validCell(cell)))
    || forecast.fields.some(field => !validCell(field.at) || field.control && !validCell(field.control))) return;
  const clauses: Clause[] = forecast.selection ? [selected(forecast.selection)] : [];
  for (const actor of forecast.actors) {
    const piece = noun('piece', { ink: actor.ink });
    clauses.push(check(same(actor.from, actor.to) ? action('stay', { subject: piece, location: at(actor.to) })
      : action('move', { subject: piece, origin: at(actor.from), destination: { preposition: 'to', term: at(actor.to) } })));
  }
  for (const group of forecast.groups) {
    const departed = group.before.filter(cell => !group.after.some(other => same(cell, other)));
    const arrived = group.after.filter(cell => !group.before.some(other => same(cell, other)));
    const head = group.kind === 'subject' ? 'pattern' : group.kind === 'support' ? 'foothold' : group.kind === 'load' ? 'object' : 'reflector';
    if (departed.length && arrived.length && departed.length === arrived.length) {
      clauses.push(check(action('move', { subject: count(head, arrived.length), origin: sites(departed), destination: { preposition: 'to', term: sites(arrived) } })));
    } else {
      if (departed.length) clauses.push(check(action('disappear', { subject: count(head, departed.length), location: sites(departed) })));
      if (arrived.length) clauses.push(check(action('appear', { subject: count(head, arrived.length), location: sites(arrived) })));
    }
  }
  const changed = forecast.fields.filter(field => field.before !== field.after);
  for (const kind of ['passage', 'platform'] as const) for (const after of [true, false]) {
    const fields = changed.filter(field => field.kind === kind && field.after === after);
    if (!fields.length) continue;
    const subject = count(kind === 'passage' ? 'passage' : 'support', fields.length, undefined, kind === 'platform' ? 'temporary' : undefined);
    const positions = locations(fields.map(field => field.at));
    clauses.push(check(kind === 'passage' ? action(after ? 'open' : 'close', { subject, ...positions })
      : action(after ? 'become' : 'stay', { subject, state: 'active', ...(!after ? { negative: true as const } : {}), ...positions })));
  }
  return clauses.length ? sentences(...clauses) : undefined;
}

/** A refuted scene does not imply a missed landing. Only name the
 * restored control when the pose forecast ties the supports to it. */
function revisedCrossing(choice: ChoiceRationale, forecast: ActorRouteForecast) {
  const f = choice.facts as unknown as ActorChoiceFacts;
  if (choice.criterion !== 'actors.follow_required_route' || f.kind !== 'prepare_reserved_loads_and_hold_crossing'
    || f.revision?.kind !== 'refuted_effect' || !f.revision.evidence?.length || !f.revision.evidence.every(ref => choice.evidence.includes(ref))
    || forecast.kind !== 'pose' || forecast.guard !== 'relay_pose' || forecast.actors.length !== 2
    || !f.to || !f.from || !/^ACTION[1-4]$/.test(f.command)) return;
  const actor = forecast.actors.find(p => p.ink === f.actor), partner = forecast.actors.find(p => p.ink !== f.actor);
  const loads = forecast.groups.find(g => g.kind === 'load')?.before;
  if (!actor || !partner || !same(partner.from, partner.to) || !loads?.length
    || !same(actor.from, f.from) || !same(actor.to, f.to) || same(actor.from, actor.to)
    || !forecast.fields.some(field => field.kind === 'platform' && !field.before && field.after
      && field.control && same(field.control, actor.to) && field.heldBefore === false && field.heldAfter)) return;
  return sentences(
    action('match', { subject: noun('board'), object: noun('prediction', { modifier: 'earlier' }), negative: true, tense: 'past' }),
    action('move', { subject: input(Number(f.command.slice(6))), object: noun('piece', { ink: actor.ink }), tense: 'should',
      destination: { preposition: 'onto', term: noun('control', { modifier: 'marked', location: at(actor.to) }) } }),
    action('need', { subject: noun('piece', { ink: partner.ink }), object: noun('crossing'), state: 'open',
      purpose: action('reach', { object: count('load', loads.length, loads.length) }) }));
}

/** A changed guard is a prediction, not a measured opening. Do not
 * substitute a passage for the crossing unless both fields share control. */
function releasePrediction(choice: ChoiceRationale, forecast: ActorRouteForecast) {
  const f = choice.facts as unknown as ActorChoiceFacts;
  const held = f.relay?.held, end = f.relayStep?.remaining;
  if (choice.criterion !== 'actors.relay_release' || forecast.kind !== 'pose' || forecast.guard !== 'relay_pose'
    || !held?.before || held.after || !end || !f.to || !same(held.control, f.from)
    || !forecast.actors.some(p => p.ink === f.actor && same(p.from, f.from) && same(p.to, f.to!))) return;
  const linked = forecast.fields.filter(field => field.control && same(field.control, held.control)
    && field.heldBefore && field.heldAfter === false);
  const opening = linked.filter(field => field.kind === 'passage' && !field.before && field.after);
  if (opening.length !== 1 || !linked.some(field => field.kind === 'platform' && field.before && !field.after)) return;
  return sentences(
    action('leave', { subject: noun('piece', { ink: f.actor }), object: noun('control', { modifier: 'marked', location: at(f.from) }),
      destination: { preposition: 'for', term: at(f.to) }, tense: 'would' }),
    action('predict', { subject: noun('model'), content: action('open', { subject: noun('passage', { location: at(opening[0]!.at) }),
      destination: { preposition: 'after', term: noun('release', { of: noun('control') }) } }) }),
    action('require', { subject: noun('route'), object: count('move', end.moves, undefined, 'remaining'),
      purpose: action('reach', { object: noun('destination', { modifier: 'marked', location: at(end.goal) }) }) }));
}

/** Keep the original clause unless the guard clarifies the revised plan. */
export function withActorRouteExpectation(choice: ChoiceRationale | undefined, forecast: ActorRouteForecast | undefined): ChoiceRationale | undefined {
  if (!choice || choice.invalid || !forecast || choice.expected
    || choice.criterion !== 'actors.follow_required_route' && !(choice.criterion.startsWith('actors.relay_')
      && forecast.kind === 'pose' && (forecast.guard === 'relay_pose' || forecast.guard === 'platform_pose'))) return choice;
  const expected = actorRouteExpectedClause(forecast);
  return expected ? choiceRationale(choice.criterion, revisedCrossing(choice, forecast) ?? releasePrediction(choice, forecast) ?? choice.clause, { ...choice.facts, forecast }, choice.evidence,
    { ...(choice.goal ? { goal: choice.goal } : {}), expected }) : choice;
}
