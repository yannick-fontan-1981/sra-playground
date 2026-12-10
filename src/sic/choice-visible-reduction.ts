import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

type Jump = { readonly source: NativePoint; readonly crossed: NativePoint; readonly landing: NativePoint };
export interface VisibleReductionChoiceFacts {
  readonly stage: 'select' | 'jump';
  readonly pieceInk: number;
  readonly occupiedBefore: readonly NativePoint[];
  readonly selectedBefore: NativePoint | null;
  readonly expectedOccupied: readonly NativePoint[];
  readonly expectedSelected: NativePoint | null;
  readonly route: readonly Jump[];
}
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const has = (points: readonly NativePoint[], point: NativePoint) => points.some(other => same(other, point));
const valid = (point: NativePoint) => Array.isArray(point) && point.length === 2
  && point.every(value => Number.isSafeInteger(value) && value >= 0);
const unique = (points: readonly NativePoint[]) => points.every(valid)
  && new Set(points.map(point => point.join(','))).size === points.length;
const samePoints = (a: readonly NativePoint[], b: readonly NativePoint[]) => a.length === b.length && a.every(point => has(b, point));
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');

function supported(facts: VisibleReductionChoiceFacts) {
  if (!['select', 'jump'].includes(facts.stage) || !Number.isSafeInteger(facts.pieceInk) || facts.pieceInk < 0
    || facts.occupiedBefore.length < 2 || !unique(facts.occupiedBefore) || !unique(facts.expectedOccupied)
    || !facts.route.length || facts.route.length !== facts.occupiedBefore.length - 1
    || facts.selectedBefore !== null && (!valid(facts.selectedBefore) || !has(facts.occupiedBefore, facts.selectedBefore))
    || facts.expectedSelected !== null && !valid(facts.expectedSelected)) return false;
  let occupied = [...facts.occupiedBefore];
  let firstReturn: NativePoint[] = [];
  for (const [index, { source, crossed, landing }] of facts.route.entries()) {
    if (![source, crossed, landing].every(valid) || !has(occupied, source) || !has(occupied, crossed)
      || has(occupied, landing) || same(source, crossed)
      || source[0] + landing[0] !== 2 * crossed[0] || source[1] + landing[1] !== 2 * crossed[1]
      || source[0] !== landing[0] && source[1] !== landing[1]) return false;
    occupied = [...occupied.filter(point => !same(point, source) && !same(point, crossed)), landing];
    if (index === 0) firstReturn = occupied;
  }
  if (occupied.length !== 1) return false;
  const source = facts.route[0]!.source;
  return facts.stage === 'select'
    ? (facts.selectedBefore === null || !same(facts.selectedBefore, source))
      && facts.expectedSelected !== null && same(facts.expectedSelected, source)
      && samePoints(facts.expectedOccupied, facts.occupiedBefore)
    : facts.selectedBefore !== null && same(facts.selectedBefore, source) && facts.expectedSelected === null
      && samePoints(facts.expectedOccupied, firstReturn);
}

/** Only the route and arrangements already used by the native producer enter
 * this certificate. The current command's return and legacy prose are absent.
 * Public pixel locations use the same one-based convention as input rendering. */
export function visibleReductionChoiceRationale(facts: VisibleReductionChoiceFacts, evidence: readonly string[]): ChoiceRationale | undefined {
  if (!evidence.length || evidence.some(ref => typeof ref !== 'string' || !ref.length) || !supported(facts)) return;
  const jump = facts.route[0]!, selecting = facts.stage === 'select';
  const piece = noun('piece', { ink: facts.pieceInk, location: at(jump.source), ...(!selecting ? { modifier: 'selected' as const } : {}) });
  const crossed = noun('piece', { ink: facts.pieceInk, location: at(jump.crossed) });
  const landing = noun('landing', { modifier: 'open', location: at(jump.landing) });
  const modeledJump = action('move', { subject: noun('jump', { modifier: 'modeled' }), object: piece,
    destination: { preposition: 'to', term: landing }, extent: crossed, tense: 'may' });
  const clause = sentences(modeledJump, selecting
    ? action('select', { object: piece, purpose: action('prepare', { object: noun('jump', { modifier: 'next' }) }) })
    : action('remove', { subject: noun('jump', { modifier: 'modeled' }), object: crossed, tense: 'may',
      purpose: action('reduce', { object: count('piece', facts.occupiedBefore.length),
        destination: { preposition: 'to', term: count('piece', facts.expectedOccupied.length) } }) }),
    action('use', { subject: noun('route', { modifier: 'shortest' }), object: count('jump', facts.route.length, undefined, 'modeled'),
      purpose: action('leave', { object: count('piece', 1) }) }));
  const expected = selecting
    ? check(relate('while', action('appear', { subject: noun('outline', { modifier: 'selection' }),
      destination: { preposition: 'around', term: piece } }),
    action('stay', { subject: count('piece', facts.occupiedBefore.length, facts.occupiedBefore.length), manner: 'in place' })))
    : sentences(check(action('move', { subject: piece, destination: { preposition: 'to', term: at(jump.landing) } })),
      check(action('disappear', { subject: crossed })));
  return choiceRationale(`visible_reduction.${selecting ? 'select_route_source' : 'execute_route_jump'}`,
    clause, { ...facts }, evidence, { expected, goal: action('leave', { object: count('piece', 1) }) });
}
