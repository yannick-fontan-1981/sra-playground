import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { LinkedSupportLinkPlan } from './linked-support-route.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

export interface SupportLinkChoiceFacts {
  readonly kind: 'select' | 'place' | 'walk' | 'settle';
  readonly actor: NativeBox; readonly target: NativeBox;
  readonly command: number; readonly point?: NativePoint;
  readonly plan: LinkedSupportLinkPlan;
}

const validBox = (box: NativeBox) => box.length === 4 && box.every(value => Number.isInteger(value) && value >= 0)
  && box[0] <= box[2] && box[1] <= box[3];
const same = (a: NativeBox | null, b: NativeBox) => !!a && a.every((value, index) => value === b[index]);
const middle = ([l, t, r, b]: NativeBox): NativePoint => [(l + r) / 2, (t + b) / 2];
const at = (box: NativeBox) => { const [x, y] = middle(box); return site(Math.floor(x) + 1, Math.floor(y) + 1, 'pixel'); };
const slot = (value: number) => value === 0 || value === 1;
const matchesPoint = (a: NativePoint | undefined, b: NativePoint) => !!a && a.length === 2 && a.every((value, index) => value === b[index]);

/** The selected route and its pending writes are retained at their native
 * selection site. The composer cannot infer a route from old prose or returns. */
export function supportLinkChoiceRationale(facts: SupportLinkChoiceFacts, evidence: readonly string[]) {
  const p = facts.plan;
  const boxes = [facts.actor, facts.target, p.actorRoom, p.destinationRoom, p.entry.box, p.exit.box,
    ...p.emptyPlates, ...p.occupiedPlates, ...p.buttons.map(button => button.button),
    ...p.links.filter((box): box is NativeBox => box !== null), ...p.pending.map(change => change.box)];
  if (!evidence.length || boxes.some(box => !validBox(box)) || !p.emptyPlates.length
    || !slot(p.selected) || !slot(p.entry.slot) || !slot(p.exit.slot) || p.entry.slot === p.exit.slot
    || p.buttons.length !== 2 || p.links.length !== 2 || p.pending.length > 2
    || p.emptyPlates.some(plate => p.occupiedPlates.some(occupied => same(plate, occupied)))
    || !Number.isFinite(p.routeCost) || p.routeCost < 0 || !Number.isInteger(p.eligibleRoutes) || p.eligibleRoutes < 1
    || p.buttons.some(button => !Number.isInteger(button.color) || button.color < 0)
    || !p.carried && (!p.freeLoad || !validBox(p.freeLoad))) return;
  const desired = [p.entry, p.exit];
  const missing = desired.filter(end => !same(p.links[end.slot]!, end.box));
  if (missing.length !== p.pending.length || new Set(p.pending.map(change => change.slot)).size !== p.pending.length
    || p.pending.some(change => !missing.some(end => end.slot === change.slot && end.index === change.index && same(change.box, end.box)))) return;
  const pending = p.pending[0];
  const piece = noun('piece', { modifier: 'moving' });
  const opening = (box: NativeBox, key?: number) => noun('opening', { ...(key === undefined ? {} : { ink: p.buttons[key]!.color }), location: at(box) });
  const symbol = (key: number) => noun('symbol', { ink: p.buttons[key]!.color });
  const current = (key: number) => p.links[key];
  const preserve: Clause[] = [];
  if (p.occupiedPlates.length) preserve.push(action('leave', {
    object: p.occupiedPlates.length === 1 ? noun('load', { modifier: 'placed' }) : noun('load', { modifier: 'placed', plural: true }),
    destination: { preposition: 'on', term: noun('plate', { modifier: 'occupied',
      ...(p.occupiedPlates.length > 1 ? { plural: true as const } : {}),
      location: termList(...p.occupiedPlates.map(at)) }) },
  }));
  // These plates have no deposited load; the actor may already activate one temporarily.
  const platesNeedingLoads = noun('plate', { ...(p.emptyPlates.length > 1 ? { plural: true as const } : {}),
    location: termList(...p.emptyPlates.map(at)) });
  const targetLoad = p.carried ? noun('load', { modifier: 'held' }) : noun('load', { modifier: 'free', location: at(p.freeLoad!) });
  const purpose = relate('so', action('need', { subject: platesNeedingLoads,
    object: noun('load', { article: p.emptyPlates.length > 1 ? undefined : 'a', ...(p.emptyPlates.length > 1 ? { plural: true as const } : {}) }),
    purpose: relate('when', action('stay', { state: 'occupied' }), action('leave', { subject: piece })) }),
    action('use', { subject: noun('plan'), object: targetLoad }), 'comma');
  const targetCompartment = noun('compartment', { containing: p.carried ? platesNeedingLoads : targetLoad });
  const link = action('connect', { subject: noun('transfer', { modifier: 'planned' }),
    object: opening(p.entry.box, p.entry.slot), destination: { preposition: 'to', term: opening(p.exit.box, p.exit.slot) } });
  const why: Clause[] = [purpose, link];
  const expected: Clause[] = [];
  let criterion: string;
  if (facts.kind === 'select' || facts.kind === 'place') {
    if (!pending || facts.command !== 6) return;
    const button = p.buttons[pending.slot]!.button;
    const targetSymbol = symbol(pending.slot);
    const [bx, by] = middle(button);
    if (facts.kind === 'select') {
      if (pending.slot === p.selected || !same(facts.target, button) || !matchesPoint(facts.point, [Math.floor(bx), Math.floor(by)])) return;
      criterion = 'openings.select_control_for_retained_link';
      why.push(action('select', { object: noun('control', { ink: p.buttons[pending.slot]!.color, location: at(button) }),
        purpose: action('prepare', { object: noun('placement', { of: targetSymbol, location: at(pending.box) }) }) }));
      expected.push(check(action('move', { subject: noun('mark', { modifier: 'selection' }),
        destination: { preposition: 'to', term: noun('control', { location: at(button) }) } })));
      for (let key = 0; key < p.links.length; key++) if (current(key)) expected.push(check(action('stay', {
        subject: symbol(key), location: at(current(key)!) })));
    } else {
      if (pending.slot !== p.selected || !same(facts.target, pending.box) || !matchesPoint(facts.point, pending.point)) return;
      criterion = 'openings.reposition_end_for_retained_link';
      const previous = current(pending.slot);
      why.push(previous
        ? action('test', { object: noun('repositioning', { of: targetSymbol }), origin: at(previous),
          destination: { preposition: 'to', term: at(pending.box) } })
        : action('test', { object: noun('placement', { of: targetSymbol }), destination: { preposition: 'on', term: noun('surface', { modifier: 'marked', location: at(pending.box) }) } }));
      if (p.pending.length > 1) why.push(action('require', { subject: noun('route', { modifier: 'planned' }),
        object: count('placement', p.pending.length) }));
      else {
        const other = desired.find(end => end.slot !== pending.slot)!;
        why.push(action('match', { subject: opening(other.box, other.slot), object: noun('position', { modifier: 'planned' }) }));
      }
      expected.push(check(action('appear', { subject: targetSymbol, destination: { preposition: 'on', term: noun('surface', { modifier: 'marked', location: at(pending.box) }) } })));
      const other = current(1 - pending.slot);
      if (other) expected.push(check(action('stay', { subject: symbol(1 - pending.slot), location: at(other) })));
    }
    expected.push(check(action('stay', { subject: piece, location: at(facts.actor) })));
  } else {
    if (pending || !same(facts.target, p.entry.box)) return;
    const [x] = middle(facts.actor);
    if (facts.kind === 'walk') {
      const direction = p.entry.normal[0] ? -p.entry.normal[0] : Math.sign(middle(p.entry.box)[0] - x);
      if (!direction || facts.command !== (direction < 0 ? 3 : 4)) return;
      criterion = 'openings.enter_prepared_link_for_support';
      why.push(action('use', { object: input(facts.command), purpose: action('approach', { object: opening(p.entry.box, p.entry.slot) }) }));
    } else {
      if (facts.command !== 2 || p.entry.normal[0] || x <= p.entry.box[0] + 1 || x >= p.entry.box[2] - 1) return;
      criterion = 'openings.advance_fall_into_prepared_link';
      why.push(action('use', { object: input(facts.command), purpose: action('continue', { object: noun('fall'),
        destination: { preposition: 'toward', term: opening(p.entry.box, p.entry.slot) } }) }));
    }
    expected.push(check(relate('or', action('approach', { subject: piece, object: opening(p.entry.box, p.entry.slot) }),
      action('reach', { subject: piece, object: targetCompartment }))));
    for (let key = 0; key < p.links.length; key++) expected.push(check(action('stay', { subject: symbol(key), location: at(current(key)!) })));
  }
  if (p.carried) expected.push(check(action('stay', { subject: noun('load'), state: 'held' })));
  if (p.occupiedPlates.length) expected.push(check(action('stay', { subject: noun('plate', { modifier: 'occupied',
    ...(p.occupiedPlates.length > 1 ? { plural: true as const } : {}), location: termList(...p.occupiedPlates.map(at)) }), state: 'occupied' })));
  why.push(...preserve);
  return choiceRationale(criterion, sentences(...why), { ...facts }, evidence, { expected: sentences(...expected) });
}
