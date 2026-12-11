import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { FramedChoiceFacts } from './choice-route-rationales.ts';
import type { ManagedFramedPlan } from './managed-framed-access.ts';
import type { GlyphWorkshopState, GlyphWorkshopStep } from './managed-glyph-workshop.ts';
import { action, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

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
