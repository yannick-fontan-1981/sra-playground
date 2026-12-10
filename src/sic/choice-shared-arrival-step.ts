import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { sharedArrivalChoice } from './choice-visual-rationales.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Facts = Parameters<typeof sharedArrivalChoice>[0];
type Scene = {
  actors: readonly (readonly [number, number, number])[];
  receiver: NativePoint;
  edit: NativePoint | null;
  launchRef: string | null;
  editRef: string | null;
  delays: readonly number[];
  clocks: readonly (readonly boolean[])[];
};

const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const validPoint = (p: NativePoint) => p.length === 2 && p.every(natural);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const receiver = (scene: Scene) => noun('receiver', { location: at(scene.receiver) });
const pieces = (scene: Scene) => count('piece', scene.actors.length, scene.actors.length);

// A frame marks the visible approach. The planner counts motion steps up to
// the receiver itself. Neither observation establishes official completion.
function launchCheck(scene: Scene, step?: number) {
  const compare = relate('when', action('compare', { object: noun('frame', { plural: true, of: noun('animation') }) }),
    action('reach', { subject: noun('piece', { article: 'each' }), object: noun('cell', { article: 'a' }),
      destination: { preposition: 'beside', term: receiver(scene) } }));
  const timing = step === undefined ? check(action('reach', { subject: pieces(scene), object: such('it'), state: 'together' }))
    : check(action('bring', { subject: noun('motion', { location: reference('step', step) }), object: pieces(scene),
      state: 'together', location: noun('receiver') }));
  return sentences(compare, timing, check(action('advance', { subject: noun('game') })));
}

function opening(f: Facts, scene: Scene, evidence: readonly string[]) {
  if (scene.launchRef || scene.editRef || f.ready || f.edits || f.observed.length || f.ticks.length
    || f.baselineMatching !== null || f.orders !== null || f.launchTie || scene.delays.length || scene.clocks.length) return;
  const actors = scene.actors.length === 2 ? termList(...scene.actors.map(([ink, x, y]) =>
    noun('piece', { distinguishTint: true, ink, location: at([x, y]) }))) : pieces(scene);
  const why: Clause[] = [action('share', { subject: actors, object: receiver(scene) })];
  if (!f.timed && f.lengths[0] !== f.lengths[1]) why.push(action('differ', {
    subject: noun('route', { article: 'their', plural: true }), destination: { preposition: 'in', term: noun('length', { article: undefined }) } }));
  const goal = action('keep', { object: noun(f.timed ? 'setting' : 'route', { plural: true }), state: 'unchanged',
    destination: { preposition: 'for', term: noun('launch', { article: 'this' }) },
    purpose: action('compare', { object: noun('timing', { of: pieces(scene) }) }) });
  return choiceRationale('shared-arrival.measure', sentences(...why, goal), { ...f, scene }, evidence, { goal, expected: launchCheck(scene) });
}

function route(f: Facts, scene: Scene, evidence: readonly string[]) {
  if (f.timed || f.orders !== null || f.ticks.length || f.baselineMatching !== null || f.launchTie
    || scene.delays.length || scene.clocks.length || f.observed.length !== 2) return;
  const [a, b] = f.observed;
  if (a == null || b == null || !natural(a) || !natural(b) || a === b) return;
  const routes = noun('route', { modifier: 'both' });
  if (scene.edit) {
    if (scene.editRef || f.edits !== 1 || f.ready || f.lengths[0] === f.lengths[1] || f.eligibleEdits !== 1
      || !f.projectedLength || !natural(f.projectedLength) || !validPoint(scene.edit)) return;
    const cell = noun('cell', { modifier: 'marked', location: at(scene.edit) });
    const lengths = count('step', f.projectedLength);
    const goal = action('test', { object: noun('removal', { of: cell }) });
    // The unclocked branch stores zero-based approach-frame indices.
    const why = sentences(action('approach', { subject: pieces(scene), object: receiver(scene), tense: 'past',
      destination: { preposition: 'in', term: pair(reference('frame', a + 1), reference('frame', b + 1)) } }),
    action('find', { subject: noun('search'), object: count('edit', f.eligibleEdits, undefined, 'eligible'), tense: 'past' }),
    relate('if', action('have', { subject: routes, object: lengths, tense: 'would' }),
      action('remove', { subject: such('SIC'), object: cell, tense: 'past' })));
    const expected = check(relate('and', action('leave', { subject: cell, object: noun('route') }),
      action('have', { subject: routes, object: lengths, destination: { preposition: 'in', term: noun('model') } })));
    return choiceRationale('shared-arrival.equalize', why, { ...f, scene }, evidence, { goal, expected });
  }
  if (!scene.editRef || !f.ready || f.edits || f.lengths[0] !== f.lengths[1]) return;
  const goal = action('use', { object: noun('launch', { article: 'this' }), purpose: check(action('reach', {
    subject: pieces(scene), object: receiver(scene), state: 'together' })) });
  const why = sentences(action('have', { subject: routes, object: count('step', f.lengths[0]!),
    destination: { preposition: 'after', term: noun('edit') } }), goal);
  return choiceRationale('shared-arrival.test-lengths', why, { ...f, scene }, evidence, { goal, expected: launchCheck(scene) });
}

function projected(f: Facts, scene: Scene, evidence: readonly string[]) {
  const [step] = f.ticks;
  if (!f.ready || f.edits !== 0 || f.launchTie || !f.orders || !natural(f.orders) || f.matchingOrders !== f.orders
    || f.baselineMatching !== f.orders || f.ticks.length !== 1 || !step || !natural(step)
    || f.observed.length !== scene.actors.length || !f.observed.some(t => t !== null)
    || f.observed.some(t => t !== null && !natural(t)) || !scene.delays.every(natural)
    || scene.clocks.some(cycle => !cycle.includes(true) || !cycle.includes(false))) return;
  const models = f.orders === 1 ? noun('model', { modifier: 'compatible' }) : count('model', f.orders, f.orders, 'compatible');
  const why: Clause[] = [action('predict', { subject: models, content: action('reach', {
    subject: pieces(scene), object: receiver(scene), state: 'together', location: reference('step', step) }) })];
  const waits: Term[] = [];
  if (scene.delays.some(delay => delay > 0)) waits.push(noun('pause', { article: undefined, modifier: 'measured', plural: true }));
  if (scene.clocks.length) waits.push(noun('opening', { article: undefined, modifier: 'periodic', plural: true }));
  if (waits.length) why.push(action('include', { subject: noun('motion', { modifier: 'predicted' }), object: termList(...waits) }));
  const goal = action('use', { object: noun('launch', { article: 'this' }), purpose: action('test', { object: noun('prediction'),
    destination: { preposition: 'without', term: noun('change', { article: undefined, modifier: 'additional', plural: true }) } }) });
  return choiceRationale('shared-arrival.test-timing', sentences(...why, goal), { ...f, scene }, evidence, { goal, expected: launchCheck(scene, step) });
}

type Gate = { point: NativePoint; open: boolean };
export type TimingProof = {
  start: Scene['actors'];
  receiver: NativePoint;
  orderCount: number;
  gates: readonly Gate[];
  plan: readonly { point: NativePoint; toggles: readonly NativePoint[] }[];
  options: readonly { first: string; edits: number; matches: number }[];
  previous?: { ref: string; changes: readonly Gate[] };
};
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const passage = (point: NativePoint) => noun('passage', { location: at(point) });

// Scope an edit to the scene measured on launch. A prior change must come
// from the immediately preceding return, never from the current forecast.
function timedChoice(f: Facts, scene: Scene, evidence: readonly string[], proof: TimingProof) {
  const { edit, editRef, launchRef } = scene, { plan, gates, options, previous } = proof;
  const { orders, matchingOrders: matches, baselineMatching: baseline } = f;
  const [step] = f.ticks;
  if (!launchRef || !f.timed || f.ready || !orders || !natural(orders) || proof.orderCount !== orders
    || !matches || !natural(matches) || matches > orders || baseline == null || !natural(baseline)
    || f.ticks.length !== 1 || !step || !natural(step) || !same(proof.receiver, scene.receiver)
    || JSON.stringify(proof.start) !== JSON.stringify(scene.actors) || plan.length !== f.edits
    || f.observed.length !== scene.actors.length || !f.observed.some(t => t !== null)
    || f.observed.some(t => t !== null && !natural(t)) || !scene.delays.every(natural)
    || scene.clocks.some(cycle => !cycle.includes(true) || !cycle.includes(false))
    || (editRef ?? launchRef) !== evidence[0] || !!previous !== !!editRef
    || !gates.length || new Set(gates.map(g => String(g.point))).size !== gates.length
    || gates.some(g => !validPoint(g.point) || typeof g.open !== 'boolean')
    || options.some(o => !natural(o.matches) || !natural(o.edits) || !o.edits || o.matches > matches
      || o.matches === matches && o.edits < f.edits || !gates.some(g => String(g.point) === o.first))) return;
  const why: Clause[] = [];
  if (previous) {
    if (previous.ref !== editRef || !previous.changes.length || previous.changes.some(change =>
      !gates.some(g => same(g.point, change.point) && g.open === change.open))) return;
    if (previous.changes.length > 2 || new Set(previous.changes.map(c => String(c.point))).size !== previous.changes.length) return;
    const observed = (g: Gate, first: boolean) => action(g.open ? 'open' : 'close', {
      subject: first ? noun('click', { modifier: 'earlier', evidenceActionRef: previous.ref }) : undefined,
      object: passage(g.point), tense: 'past' });
    const [a, b] = previous.changes;
    why.push(b ? relate('and', observed(a!, true), observed(b, false)) : observed(a!, true));
  }
  const models = count('model', matches, orders, 'compatible');
  const motion: Term[] = [];
  if (scene.delays.some(delay => delay > 0)) motion.push(noun('pause', { article: undefined, modifier: 'measured', plural: true }));
  if (scene.clocks.length) motion.push(noun('opening', { article: undefined, modifier: 'periodic', plural: true }));
  if (edit) {
    if (f.launchTie || baseline !== 0 || !plan.length || !same(plan[0]!.point, edit)
      || !options.some(o => o.first === String(edit) && o.edits === plan.length && o.matches === matches)
      || plan.some(e => !e.toggles.some(p => same(p, e.point)) || e.toggles.some(p => !gates.some(g => same(g.point, p))))
      || new Set(plan.map(e => String(e.point))).size !== plan.length) return;
    why.push(action('predict', { subject: noun('model', { article: 'no', modifier: 'compatible' }),
      object: noun('arrival', { article: 'a', modifier: 'shared' }), instrument: noun('setting', { modifier: 'current', plural: true }) }));
  } else if (!previous || plan.length || matches >= orders || !f.launchTie || baseline !== matches
    || !options.some(o => o.matches === matches)) return;
  why.push(action('predict', { subject: models, object: noun('arrival', { article: 'a', modifier: 'shared', location: reference('step', step) }),
    ...(edit ? { destination: { preposition: 'after' as const, term: count('change', plan.length) } }
      : { instrument: noun('setting', { modifier: 'current', plural: true }) }) }));
  if (motion.length && (!previous || !edit)) why.push(action('include', { subject: noun('motion', { modifier: 'predicted' }), object: termList(...motion) }));
  if (!edit) {
    const goal = action('use', { object: input(5), purpose: action('test', { object: noun('prediction'),
      destination: { preposition: 'without', term: noun('change', { article: undefined, modifier: 'additional', plural: true }) } }) });
    why.push(action('give', { subject: noun('setting', { article: undefined, modifier: 'other', plural: true }), object: noun('support', { modifier: 'same' }) }));
    return choiceRationale('shared-arrival.test-tied-timing', sentences(...why, goal), { ...f, scene, proof },
      evidence, { goal, expected: launchCheck(scene, step) });
  }
  const toggles = plan[0]!.toggles;
  if (toggles.length > 2 || new Set(toggles.map(String)).size !== toggles.length) return;
  const projected = [edit, ...toggles.filter(p => !same(p, edit))].map(p => gates.find(g => same(g.point, p))!);
  const effect = (g: Gate) => action(g.open ? 'close' : 'open', { subject: passage(g.point) });
  const [first, second] = projected;
  const change = second ? relate('and', effect(first!), effect(second)) : effect(first!);
  const others = options.filter(o => o.first !== String(edit));
  const tie = others.filter(o => o.matches === matches);
  if (tie.length === 1 && tie[0]!.edits > plan.length) {
    why.push(action('need', { subject: noun('plan', { article: 'a', modifier: 'tied' }),
      object: count('change', tie[0]!.edits), destination: { preposition: 'for', term: noun('support', { modifier: 'same' }) } }));
  } else if (!previous) {
    why.push(action('find', { subject: noun('search'), object: noun('support', { modifier: 'most' }), tense: 'past',
      instrument: noun('change', { plural: true, modifier: 'fewest' }) }));
  }
  const goal = action(first!.open ? 'close' : 'open', { object: passage(edit),
    purpose: action('synchronize', { object: pieces(scene), location: receiver(scene) }) });
  why.push(goal);
  if (second) why.push(action(second.open ? 'close' : 'open', {
    subject: noun('click', { modifier: 'same' }), tense: 'would', object: passage(second.point) }));
  const expected = check(relate('while', change, action('stay', { subject: pieces(scene),
    location: termList(...scene.actors.map(([, x, y]) => at([x, y]))) })));
  return choiceRationale('shared-arrival.prepare-timing', sentences(...why), { ...f, scene, proof }, evidence, { goal, expected });
}

export function sharedArrivalStepChoice(f: Facts, evidence: readonly string[], scene: Scene, proof?: TimingProof) {
  const { actors, receiver, edit, launchRef, editRef } = scene;
  if (evidence.length && evidence.every(Boolean) && validPoint(receiver) && f.edited === !!edit
    && (f.timed ? actors.length >= 3 && !f.lengths.length : actors.length === 2 && f.lengths.length === 2
      && f.lengths.every(n => natural(n) && n > 0))
    && actors.every(actor => actor.length === 3 && actor.every(natural))
    && new Set(actors.map(([ink]) => ink)).size === actors.length
    && new Set([...actors.map(([, x, y]) => [x, y].join(',')), receiver.join(',')]).size === actors.length + 1
    && (!editRef || evidence.includes(editRef))) {
    const step = !edit && f.matchingOrders === null && !f.ready ? opening(f, scene, evidence)
      : launchRef && evidence.includes(launchRef) && (!f.timed ? route(f, scene, evidence) : proof && (edit || !f.ready)
        ? timedChoice(f, scene, evidence, proof) : !edit && projected(f, scene, evidence));
    if (step) return step;
  }
  return sharedArrivalChoice(f, evidence);
}
