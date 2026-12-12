import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { FramedChoiceFacts } from './choice-route-rationales.ts';
import type { ManagedFramedPlan } from './managed-framed-access.ts';
import type { GlyphWorkshopState, GlyphWorkshopStep } from './managed-glyph-workshop.ts';
import type { GlyphRouteState, GlyphRouteStep } from './managed-glyph-access.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

const point = (v: unknown): v is NativePoint =>
  Array.isArray(v) && v.length === 2 && v.every(n => Number.isSafeInteger(n) && n >= 0);
const same = (a: unknown, b: unknown) => point(a) && point(b) && a[0] === b[0] && a[1] === b[1];
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const moves = (n: number) => count('move', n);

function ordinaryMove(key: string, from: unknown, to: unknown, pitch: number) {
  if (!point(from) || !point(to) || !Number.isSafeInteger(pitch) || pitch < 1) return false;
  const offsets: Record<string, NativePoint> = {
    ACTION1: [0, -pitch], ACTION2: [0, pitch], ACTION3: [-pitch, 0], ACTION4: [pitch, 0],
  };
  const shift = offsets[key];
  return shift && from[0] + shift[0] === to[0] && from[1] + shift[1] === to[1];
}

function move(key: string, to: NativePoint) {
  return action('move', { subject: input(Number(key.slice(6))), object: noun('piece'),
    tense: 'should', destination: { preposition: 'to', term: pixel(to) } });
}

/** A refill's "before" value is the stock *before* the command of contact.
 * Each preceding ordinary command consumes one unit. Never subtract through
 * a refill or report the next projected reading as a measured balance. */
export function refillApproach(f: FramedChoiceFacts, evidence: readonly string[]): Clause | undefined {
  const r = f.route as ManagedFramedPlan | undefined;
  const body = f.current as { at: NativePoint; pitch: number; evidence: string } | undefined;
  const step = f.step as { from: NativePoint; command: string; landing: NativePoint; remainingReserve: number } | undefined;
  const budget = r?.budget, i = f.index;
  if (f.kind !== 'managed' || f.purpose !== 'recharge' || !r || r.obligation !== f.purpose || r.effect !== null
    || !body || !step || !budget || budget.end !== 'exit' || !point(budget.endAt)
    || !body.evidence || !evidence.includes(body.evidence) || r.meter?.observation_ref !== body.evidence
    || r.meter.steps_before_empty !== r.reserve || f.reserve !== r.reserve || f.distance !== r.steps
    || ![i, r.reserve, r.steps, budget.nextSteps].every(Number.isSafeInteger) || i < 0
    || r.steps <= r.reserve || budget.nextSteps <= i + 1 || budget.nextSteps > r.reserve
    || r.recharges !== budget.refills?.length || r.recharges < 1 || r.recharges > 2) return;
  const first = budget.refills[0], second = budget.refills[1];
  if (!first || first.steps !== budget.nextSteps || !same(r.target, first.at)
    || first.before !== r.reserve - first.steps + 1 || !Number.isSafeInteger(first.after) || first.after <= first.before) return;
  if (second && (!point(second.at) || same(second.at, first.at) || !Number.isSafeInteger(second.steps)
    || second.steps <= first.steps || second.steps >= r.steps || second.before !== first.after - (second.steps - first.steps) + 1
    || second.before < 1 || !Number.isSafeInteger(second.after) || second.after <= second.before)) return;
  const last = second ?? first;
  if (last.after < r.steps - last.steps || step.command !== f.input || step.remainingReserve !== r.reserve - i - 1) return;
  let from = body.at;
  for (let j = 0; j <= i; j++) {
    const leg = r.walk?.[j];
    if (!leg || !same(from, leg.from) || !ordinaryMove(leg.command, from, leg.to, body.pitch)
      || leg.remaining_after !== r.reserve - j - 1 || same(leg.to, first.at)
      || j === i && (leg.command !== f.input || !same(step.from, from) || !same(step.landing, leg.to))) return;
    from = leg.to;
  }
  const exit = noun('exit', { location: pixel(budget.endAt) });
  const clauses: Clause[] = [
    relate('but', action('require', { subject: noun('route'), object: moves(r.steps - i),
      purpose: action('reach', { object: exit }) }), action('cover', { subject: noun('reserve'), object: moves(r.reserve - i) }), 'comma'),
    action('reach', { subject: noun('piece'), tense: 'should', object: noun('refill', { location: pixel(first.at) }),
      destination: { preposition: 'in', term: moves(first.steps - i) } }),
    move(f.input, step.landing),
    action('increase', { subject: noun('contact'), tense: 'should', object: noun('reserve'),
      origin: moves(first.before), destination: { preposition: 'to', term: moves(first.after) } }),
  ];
  if (second) clauses.push(action('include', { subject: noun('route'),
    object: noun('refill', { article: 'a', modifier: 'second', location: pixel(second.at) }) }));
  return sentences(...clauses);
}

/** On a multi-goal board "exit" names the plan, not an observed match.
 * The expectation is for this landing only. No final reserve is inferred. */
export function workshopApproach(f: FramedChoiceFacts, evidence: readonly string[]): Clause | undefined {
  const state = f.model as GlyphWorkshopState | undefined, step = f.step as GlyphWorkshopStep | undefined;
  const layout = state?.layout, i = f.index;
  if (f.kind !== 'cycle' || f.purpose !== 'exit' || f.contact || f.budget || !evidence.length
    || !state || !layout?.goals || !step || !Number.isSafeInteger(step.goal) || step.goal < 0
    || step.goal >= layout.goals.length || layout.goals.length > 30 || !Number.isSafeInteger(state.acquired)
    || state.acquired !== (1 << layout.goals.length) - 1 - (1 << step.goal)
    || !same(state.at, f.current) || step.purpose !== f.purpose || step.effect !== null
    || ![i, step.units, step.distance].every(Number.isSafeInteger) || i < 0 || step.distance <= i + 1 || step.units <= i
    || step.units !== f.reserve || step.distance !== f.distance) return;
  const goal = layout.goals[step.goal];
  if (!goal?.glyph?.mask || !same(goal.at, f.target) || !same(goal.at, step.target) || !step.expected?.mask) return;
  let from = state.at;
  for (let j = 0; j <= i; j++) {
    const leg = step.walk?.[j] ?? (!step.walk && j === 0 ? step : undefined);
    if (!leg || !leg.expected || !same(leg.entry, leg.step) || same(leg.step, goal.at)
      || !ordinaryMove(leg.action, from, leg.step, layout.pitch) || j === i && leg.action !== f.input
      || leg.expected.mask !== step.expected.mask || leg.expected.ink !== step.expected.ink) return;
    from = leg.step;
  }
  const color = step.expected.ink !== goal.glyph.ink, outline = step.expected.mask !== goal.glyph.mask;
  const motif = noun('motif', { modifier: 'predicted' }), exit = noun('exit', { location: pixel(goal.at) });
  const mismatch = color && outline ? pair(noun('color', { article: undefined }), noun('arrangement', { article: undefined }))
    : noun(color ? 'color' : 'arrangement', { article: undefined });
  const fit = color || outline
    ? action('need', { subject: motif, object: noun('change', { article: 'a', of: mismatch }),
        purpose: action('match', { object: exit }) })
    : action('match', { subject: motif, object: exit });
  const stock = step.units - i, cost = step.distance - i;
  return sentences(move(f.input, from), fit, relate(cost > stock ? 'but' : 'and',
    action('require', { subject: noun('route', { modifier: 'planned' }), object: moves(cost) }),
    action('cover', { subject: noun('reserve'), object: moves(stock) }), 'comma'));
}


/** The estimate extends beyond the current command. A later refill only
 * contributes once the route reaches it, and a test is not the exit. */
function routeBalance(f: FramedChoiceFacts, step: GlyphRouteStep, state: GlyphRouteState): Clause | undefined {
  const b = step.budget, stop = b?.refills?.[0], estimate = f.budget?.refills?.[0];
  if (!b || !f.budget || b.nextSteps !== 1 || b.refills.length > 1 || (!!stop !== !!estimate)
    || !point(state.layout.exit) || (b.end === 'exit' && !same(b.endAt, state.layout.exit))) return;
  const cost = step.distance, stock = step.units;
  const goal = b.end === 'exit' ? action('reach', { object: noun('exit', { location: pixel(state.layout.exit) }) })
    : action('test', { object: noun('effect', { modifier: 'unverified', of: noun('station') }) });
  const route = relate(cost > stock ? 'but' : 'and',
    action('require', { subject: noun('route', { modifier: 'projected' }), object: moves(cost), purpose: goal }),
    action('cover', { subject: noun('reserve'), object: moves(stock) }), 'comma');
  if (!stop) return cost <= stock ? route : undefined;
  if (!point(stop.at) || !state.layout.charges?.some(at => same(at, stop.at))
    || ![stop.steps, stop.before, stop.after].every(Number.isSafeInteger)
    || stop.steps !== estimate?.steps || stop.before !== estimate.before || stop.after !== estimate.after
    || stop.steps <= 1 || stop.steps >= cost || stop.steps > stock || stop.before !== stock - stop.steps + 1
    || stop.after <= stop.before || stop.after < cost - stop.steps) return;
  return sentences(route,
    action('reach', { subject: noun('piece'), tense: 'should', object: noun('refill', { location: pixel(stop.at) }),
      destination: { preposition: 'in', term: moves(stop.steps) } }),
    action('increase', { subject: noun('contact'), tense: 'should', object: noun('reserve'),
      origin: moves(stop.before), destination: { preposition: 'to', term: moves(stop.after) } }));
}

type StationReading = { expected: Clause; why?: Clause; support?: readonly string[] };

/** An entry identified by a band is a projected connection. A previous
 * landing at the same entry is stronger evidence, still subject to a test.
 * The edge may outlive the short rolling list of recent observations. */
function transferReading(f: FramedChoiceFacts, step: GlyphRouteStep, state: GlyphRouteState): StationReading | undefined {
  const { entry, step: to, action: key } = step, { layout } = state;
  if (f.index || !f.contact || step.effect !== 'transport' || step.walk?.length || key !== f.input
    || !point(entry) || !same(to, step.target) || same(entry, to) || same(state.at, to)
    || !ordinaryMove(key, state.at, entry, layout.pitch) || !Array.isArray(state.landings)
    || !layout.cells?.some(p => same(p, entry)) || !layout.cells.some(p => same(p, to))
    || state.blocked?.some(edge => same(edge.from, state.at) && same(edge.to, entry))) return;
  const links = state.landings.filter(edge => same(edge.entry, entry)), link = links[0];
  if (links.length !== 1 || !link || !same(link.to, to) || link.evidence?.length !== 1 || !link.evidence[0]) return;
  const balance = routeBalance(f, step, state);
  if (!balance) return;
  const condition = link.evidence[0] === layout.evidence
    ? action('follow', { subject: noun('transfer'), object: noun('map', { modifier: 'earlier' }) })
    : action('repeat', { subject: noun('transfer', { modifier: 'earlier' }) });
  const why = sentences(
    action('bring', { subject: input(Number(key.slice(6))), tense: 'should', object: noun('piece'),
      destination: { preposition: 'to', term: noun('entry', { location: pixel(entry) }) } }),
    relate('if', action('be', { subject: noun('landing'), tense: 'should', location: pixel(to) }), condition), balance);
  const expected = sentences(
    action('verify', { object: noun('landing', { location: pixel(to) }),
      destination: { preposition: 'after', term: noun('entry', { location: pixel(entry) }) } }),
    check(action('remain', { subject: noun('motif', { modifier: 'displayed' }), state: 'unchanged' })),
    action('compare', { object: noun('gauge'),
      destination: { preposition: 'with', term: noun('forecast', { of: count('move', step.units - 1, undefined, 'remaining') }) } }));
  return { why, expected, support: link.evidence };
}

function contactReason(f: FramedChoiceFacts, role: 'shape' | 'color', step: GlyphRouteStep,
  state: GlyphRouteState, evidence: readonly string[]): { why: Clause; support?: string[] } | undefined {
  const shown = f.shown, wanted = state.layout.wanted, balance = routeBalance(f, step, state);
  if (!shown?.mask || !wanted?.mask || !balance || !Number.isSafeInteger(shown.ink) || !Number.isSafeInteger(wanted.ink)
    || shown.ink < 0 || wanted.ink < 0 || !point(step.step)) return;
  const paint = role === 'color', property = paint ? 'ink' : 'mask', other = paint ? 'mask' : 'ink';
  const changes = paint ? state.colorEffects : state.shapeEffects;
  if (!Array.isArray(changes) || f.known[role] !== (changes.length > 0) || shown[property] === wanted[property]) return;
  const previous = changes.at(-1);
  if (previous && (!previous.from || !previous.to || !evidence.includes(previous.evidence)
    || previous.from[property] === previous.to[property] || previous.from[other] !== previous.to[other]
    || previous.to.ink !== shown.ink || previous.to.mask !== shown.mask)) return;
  const reason = paint
    ? action('require', { subject: noun('exit'), object: color(wanted.ink) })
    : action('differ', { subject: noun('shape', { modifier: 'displayed' }), object: noun('shape', { of: noun('exit') }) });
  const display = action('show', { subject: noun('motif', { modifier: 'displayed' }), object: color(shown.ink) });
  const contact = action(previous ? 'repeat' : 'test', { subject: input(Number(step.action.slice(6))),
    object: previous ? noun('contact') : noun('station'), location: pixel(step.step),
    purpose: action('change', { object: noun(role) }) });
  const change = action('change', { subject: noun('contact', { modifier: 'earlier' }), object: noun(role), tense: 'past',
    ...(paint && previous ? { origin: color(previous.from.ink), destination: { preposition: 'to' as const, term: color(shown.ink) } } : {}) });
  const prior = relate('while', change, action('stay', { subject: noun(paint ? 'shape' : 'color'), state: 'unchanged', tense: 'past' }));
  // With a moving station the route planner can reuse an earlier color
  // transition. Require the same initial glyph and a unique matching effect.
  const retained = paint && state.rotation?.period
    ? state.retainedColors?.filter(effect => effect.from.ink === shown.ink) ?? [] : [];
  if (retained.length) {
    const effect = retained[0];
    if (retained.length !== 1 || !effect?.evidence || effect.from.mask !== shown.mask || effect.to.mask !== shown.mask
      || !Number.isSafeInteger(effect.to.ink) || effect.to.ink < 0 || effect.to.ink === shown.ink
      || state.colorEffects.some(change => change.from.ink === shown.ink)) return;
    const transition = relate('if', action('change', { subject: input(Number(step.action.slice(6))),
      object: color(shown.ink), destination: { preposition: 'to', term: color(effect.to.ink) },
      location: pixel(step.step), tense: 'should' }), action('repeat', { subject: noun('effect', { modifier: 'earlier' }) }));
    return { why: sentences(...(previous ? [prior] : []), reason, transition, balance), support: [effect.evidence] };
  }
  const mismatch = paint && !previous ? relate('but', display, reason, 'comma') : reason;
  return { why: sentences(...(previous ? [prior] : []), relate('so', mismatch, contact, 'comma'), balance) };
}


/** A route can end at a station test, well before the exit. The cost per
 * move is itself a prediction, particularly on the first step of a new map.
 * Test it against the gauge rather than treating the balance as observed. */
export function stationReading(f: FramedChoiceFacts, evidence: readonly string[]): StationReading | undefined {
  if (f.kind !== 'cycle' || !evidence.length || !f.budget || f.tracking
    || !['test_shape', 'test_color', 'recharge', 'transport'].includes(f.purpose)) return;
  const state = f.model as GlyphRouteState | undefined, step = f.step as GlyphRouteStep | undefined;
  const layout = state?.layout, budget = step?.budget, i = f.index;
  if (!state || !layout || !step || !budget || !same(state.at, f.current)
    || !same(step.target, f.target) || step.purpose !== f.purpose || step.units !== f.reserve || step.distance !== f.distance
    || !Array.isArray(budget.refills) || !Array.isArray(f.budget.refills)
    || budget.refills.length !== f.budget.refills.length
    || budget.nextSteps !== f.budget.nextSteps || budget.end !== f.budget.end || !layout.reserve
    || ![step.units, step.distance, budget.nextSteps, layout.reserve.cost, i].every(Number.isSafeInteger)
    || layout.reserve.cost < 1 || i < 0 || i >= budget.nextSteps || budget.nextSteps > step.distance
    || budget.nextSteps > step.units || (budget.end !== 'station_test' && budget.end !== 'exit')
    || (budget.end === 'exit' && !same(budget.endAt, layout.exit))) return;
  if (f.purpose === 'transport') return transferReading(f, step, state);
  if (!same(step.entry, step.step)) return;
  const role = f.purpose === 'test_shape' ? 'shape' : f.purpose === 'test_color' ? 'color' : 'charge';
  if (role === 'charge' ? !layout.charges?.some(at => same(at, step.target)) : !same(layout[role], step.target)) return;
  const contact = budget.nextSteps === i + 1;
  if (contact !== f.contact || (contact ? step.effect !== role || i !== 0 : step.effect !== null)) return;
  let to = state.at;
  for (let j = 0; j <= i; ++j) {
    const leg = step.walk?.[j] ?? (j === 0 && !step.walk?.length ? step : undefined);
    if (!leg || !ordinaryMove(leg.action, to, leg.step, layout.pitch)
      || j === 0 && (leg.action !== step.action || !same(leg.step, step.step))
      || j === i && leg.action !== f.input || same(leg.step, step.target) !== (contact && j === i)) return;
    to = leg.step;
  }
  const changes = contact && role !== 'charge';
  const motif = changes
    ? relate('while', check(action('change', { subject: noun(role) })),
      action('remain', { subject: noun(role === 'color' ? 'shape' : 'color'), state: 'unchanged' }))
    : check(action('remain', { subject: noun('motif', { modifier: 'displayed' }), state: 'unchanged' }));
  const stock = step.units - i, cost = step.distance - i;
  let projected = stock - 1, why: Clause | undefined;
  if (role === 'charge') {
    const stop = budget.refills?.[0];
    if (!stop || budget.refills.length !== 1 || f.budget.refills[0]?.steps !== stop.steps
      || f.budget.refills[0]?.before !== stop.before || f.budget.refills[0]?.after !== stop.after || !same(stop.at, step.target) || stop.steps !== budget.nextSteps
      || stop.before !== step.units - stop.steps + 1 || !Number.isSafeInteger(stop.after)
      || stop.after <= stop.before || stop.after < step.distance - stop.steps || stop.steps >= step.distance) return;
    if (contact) projected = stop.after;
    // A refill along a short path need not be necessary for that path.
    if (stock < cost) {
      const goal = budget.end === 'exit' ? action('reach', { object: noun('exit', { location: pixel(layout.exit) }) })
        : action('test', { object: noun('effect', { modifier: 'unverified', of: noun('station') }) });
      const refill = noun('refill', { location: pixel(stop.at) });
      why = sentences(
        relate('but', action('require', { subject: noun('route'), object: moves(cost), purpose: goal }),
          action('cover', { subject: noun('reserve'), object: moves(stock) }), 'comma'),
        contact ? action('reach', { subject: input(Number(f.input.slice(6))), object: refill, tense: 'should' })
          : sentences(move(f.input, to), action('reach', { subject: noun('piece'), object: refill, tense: 'should',
            destination: { preposition: 'in', term: moves(stop.steps - i) } })),
        action('increase', { subject: noun('contact'), tense: 'should', object: noun('reserve'),
          origin: moves(stop.before), destination: { preposition: 'to', term: moves(stop.after) } }));
    }
  }
  const contactProof = contact && role !== 'charge' ? contactReason(f, role, step, state, evidence) : undefined;
  const landing = action('verify', { object: noun('position', { of: noun('piece') }), location: pixel(to) });
  const reserve = action('compare', { object: noun('gauge'),
    destination: { preposition: 'with', term: noun('forecast', { of: count('move', projected, undefined, 'remaining') }) } });
  return { expected: sentences(landing, motif, reserve), ...(why ? { why } : contactProof) };
}
