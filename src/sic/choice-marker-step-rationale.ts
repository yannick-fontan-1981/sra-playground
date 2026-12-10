import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { LatticeChoiceFacts } from './choice-route-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { markerDirections } from './observed-marker-field.ts';
import { action, check, count, input, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

export interface MarkerStepFacts extends LatticeChoiceFacts {
  command: string;
  pitch: number;
  preparationSlots?: number;
  preparation?: { point: NativePoint; changed: number; evidence: string };
}

const same = (p: NativePoint, q: NativePoint) => p[0] === q[0] && p[1] === q[1];
const valid = (p: NativePoint) => p.length === 2 && p.every(v => Number.isSafeInteger(v) && v >= 0);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1);
const cursor = noun('cursor'), mark = noun('mark');
const tieBreak = action('compare', { subject: noun('search'), tense: 'past',
  object: noun('row', { plural: true, of: noun('mark', { modifier: 'tied', plural: true }) }),
  destination: { preposition: 'before', term: noun('column', { plural: true }) } });

/** Only the chosen leg and the retained pre-command measurements enter this
 * certificate. A field route can bend, so its length comes from the search. */
export function markerStepChoiceRationale(f: MarkerStepFacts, evidence: readonly string[]) {
  const { command, pitch, at: from, landing, target } = f;
  if (!evidence.length || !valid(from) || !valid(target) || !Number.isSafeInteger(pitch) || pitch <= 0) return;
  if (landing) {
    const direction = markerDirections.find(([id]) => id === command);
    if (!direction || !valid(landing) || same(from, target)
      || !same(landing, [from[0] + pitch * direction[1], from[1] + pitch * direction[2]])) return;
  } else if (command !== 'ACTION5' || !same(from, target)) return;

  const button = input(Number(command.slice(6)));
  const selected = noun('mark', { location: at(target) });
  const move = landing && action('move', { subject: button, object: cursor, tense: 'would',
    destination: { preposition: 'to', term: at(landing) } });
  const why: Clause[] = [];
  if (f.phase === 'legacy') {
    const { candidates, distanceBefore, distanceAfter } = f;
    const distance = (a: NativePoint, b: NativePoint) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) / pitch;
    if (f.prepared || !candidates?.length || !same(candidates[0]!.point, target)
      || distanceBefore !== distance(from, target) || distanceAfter !== (landing ? distance(landing, target) : 0)
      || candidates.some(c => !valid(c.point) || !Number.isSafeInteger(c.distance)
        || c.distance !== distance(from, c.point) || c.distance < distanceBefore
        || c.distance === distanceBefore && (c.point[1] < target[1] || c.point[1] === target[1] && c.point[0] < target[0]))) return;
    if (!landing || !move) {
      return choiceRationale('lattice.test_reached_marker', relate('so',
        action('be', { subject: cursor, destination: { preposition: 'on', term: noun('mark', { modifier: 'untested', location: at(target) }) } }),
        action('use', { object: button, purpose: action('test', { object: mark }) }), 'comma'),
      { ...f }, evidence, { expected: check(relate('while', action('change', { subject: selected }),
        action('stay', { subject: cursor, manner: 'in place' }))) });
    }
    if (distanceBefore - distanceAfter !== 1) return;
    why.push(candidates.length > 1
      ? action('be', { subject: selected, object: noun('target', { modifier: 'nearest' }),
        destination: { preposition: 'among', term: count('mark', candidates.length, undefined, 'untested') } })
      : action('be', { subject: noun('mark', { modifier: 'untested', location: at(target) }), object: noun('target', { modifier: 'last' }) }));
    if (candidates[1]?.distance === distanceBefore) why.push(tieBreak);
    why.push(relate('and', move, action('reduce', { object: noun('distance'), origin: count('cell', distanceBefore),
      destination: { preposition: 'to', term: count('cell', distanceAfter) } })),
    relate('when', action('reveal', { subject: noun('press', { article: 'a' }), object: noun('effect', { of: mark }), tense: 'can' }),
      action('reach', { subject: cursor, object: such('it') })));
    return choiceRationale('lattice.nearest_untested_marker', sentences(...why), { ...f }, evidence,
      { expected: check(action('move', { subject: cursor, origin: at(from), destination: { preposition: 'to', term: at(landing) } }), 'that') });
  }

  const { markerChoice: route, movesCompleted: done, slots, filled, preparation } = f;
  if (f.phase !== 'field' || f.targetKind !== 'marker' || f.followsMobile || !route || route.retained && route.tie
    || done === undefined || !Number.isSafeInteger(done) || done < 0 || !Number.isSafeInteger(route.moves)
    || slots === undefined || filled === undefined || !Number.isSafeInteger(slots) || !Number.isSafeInteger(filled)
    || filled < 0 || filled >= slots || f.prepared !== !!preparation) return;
  const left = route.moves - done;
  const slot = slots - filled === 1 ? noun('slot', { modifier: 'last' }) : noun('slot', { article: 'a', modifier: 'empty' });
  const unchanged = action('stay', { subject: noun('counter'), state: 'unchanged' });
  const criterion = route.retained ? 'lattice.retain_reachable_marker_test' : 'lattice.shortest_marker_test';
  if (landing && move) {
    if (left < 1 || (left === 1) !== same(landing, target) || preparation) return;
    why.push(route.retained
      ? relate('because', action('keep', { subject: such('SIC'), object: selected }),
        relate('and', action('have', { subject: such('it'), object: noun('route', { modifier: 'available' }) }),
          action('remain', { subject: noun('effect', { article: 'its' }), state: 'unknown' })))
      : action('have', { subject: selected, object: noun('route', { modifier: 'shortest' }), tense: 'past',
        destination: { preposition: 'among', term: noun('candidate', { modifier: 'reachable', plural: true }) } }));
    if (route.tie) why.push(tieBreak);
    why.push(action('remain', { subject: count('move', left) }), move,
      relate('when', action('fill', { subject: noun('press', { article: 'a' }), object: slot, tense: 'may' }),
        action('reach', { subject: cursor, object: mark })));
    return choiceRationale(criterion, sentences(...why), { ...f }, evidence,
      { expected: sentences(check(relate('while', action('reach', { subject: cursor, object: at(landing) }), unchanged), 'that'),
        check(action('remain', { subject: count('slot', filled, slots), state: 'filled' }), 'that')) });
  }

  if (left !== 0 || done !== 0 || route.tie) return;
  const indicator = noun('indicator', { modifier: 'preparatory', article: 'a' });
  if (preparation) {
    if (!route.retained || !same(preparation.point, target) || !preparation.evidence || !evidence.includes(preparation.evidence)
      || !f.preparationSlots || !Number.isSafeInteger(preparation.changed)
      || preparation.changed < 1 || preparation.changed > f.preparationSlots) return;
    why.push(relate('while', action('change', { subject: noun('press', { modifier: 'earlier', evidenceActionRef: preparation.evidence }),
      object: indicator, tense: 'past' }), { ...unchanged, tense: 'past' }));
  }
  const fill = action('fill', { subject: slot });
  const stay = action('stay', { subject: cursor, destination: { preposition: 'on', term: selected } });
  why.push(action('be', { subject: count('slot', filled, slots), state: 'filled' }),
    relate('and', action('keep', { object: cursor, destination: { preposition: 'on', term: selected } }),
      action(preparation ? 'repeat' : 'use', { object: button, purpose: check(fill) })));
  return choiceRationale(preparation ? 'lattice.complete_prepared_contact' : criterion, sentences(...why), { ...f }, evidence,
    { expected: sentences(check(stay, 'that'), check(f.preparationSlots
      ? relate('or', fill, action('change', { subject: indicator })) : fill)) });
}
