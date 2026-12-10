import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { sharedArrivalChoice } from './choice-visual-rationales.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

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
    noun('piece', { ink, location: at([x, y]) }))) : pieces(scene);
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

/** Only refine a launch or a two-route edit with its cited pre-command facts.
 * Gate edits and projections with several possible dates retain the earlier certificate. */
export function sharedArrivalStepChoice(f: Facts, evidence: readonly string[], scene: Scene) {
  const { actors, receiver, edit, launchRef, editRef } = scene;
  if (evidence.length && evidence.every(Boolean) && validPoint(receiver) && f.edited === !!edit
    && (f.timed ? actors.length >= 3 && !f.lengths.length : actors.length === 2 && f.lengths.length === 2
      && f.lengths.every(n => natural(n) && n > 0))
    && actors.every(actor => actor.length === 3 && actor.every(natural))
    && new Set(actors.map(([ink]) => ink)).size === actors.length
    && new Set([...actors.map(([, x, y]) => [x, y].join(',')), receiver.join(',')]).size === actors.length + 1
    && (!editRef || evidence.includes(editRef))) {
    const step = !edit && f.matchingOrders === null && !f.ready ? opening(f, scene, evidence)
      : launchRef && evidence.includes(launchRef) && (!f.timed ? route(f, scene, evidence) : !edit && projected(f, scene, evidence));
    if (step) return step;
  }
  return sharedArrivalChoice(f, evidence);
}
