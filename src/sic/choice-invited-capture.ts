import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import type { CaptureChoiceFacts } from './choice-progress-rationales.ts';
import { action, check, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

type Point = readonly [number, number];
type CaptureMove = { target: Point; focus: Point; victim: Point | null; arrival?: Point };
export interface InvitedCaptureBoardFacts {
  readonly origin: Point;
  readonly pitch: number;
  readonly dimensions: Point;
  readonly cells: readonly Point[];
  readonly bodies: readonly { cell: Point; ink: number | null }[];
  readonly click: Point;
  readonly untriedLandings: readonly Point[];
}
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const valid = (point: unknown): point is Point => Array.isArray(point) && point.length === 2
  && point.every(value => Number.isSafeInteger(value) && value >= 0);
const unique = (points: readonly Point[]) => points.every(valid)
  && new Set(points.map(point => point.join(','))).size === points.length;
const contains = (points: readonly Point[], target: Point) => points.some(point => same(point, target));
const point = (board: InvitedCaptureBoardFacts, cell: Point): NativePoint =>
  [board.origin[0] + cell[0] * board.pitch + Math.floor(board.pitch / 2),
    board.origin[1] + cell[1] * board.pitch + Math.floor(board.pitch / 2)];
const between = (from: Point, over: Point, to: Point) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], ox = over[0] - from[0], oy = over[1] - from[1];
  return ox * dy === oy * dx && ox * dx + oy * dy > 0 && ox * dx + oy * dy < dx * dx + dy * dy;
};
const move = (value: unknown): value is CaptureMove => value !== null && typeof value === 'object'
  && valid((value as CaptureMove).target) && valid((value as CaptureMove).focus)
  && ((value as CaptureMove).victim === null || valid((value as CaptureMove).victim))
  && ((value as CaptureMove).arrival === undefined || valid((value as CaptureMove).arrival));

/** The producer supplies its measured grid and the pre-command population.
 * Logical cells are never relabeled as visible pixels. An untested selection
 * cannot receive offered landing identities from its future return. */
export function invitedCaptureChoiceRationale(facts: CaptureChoiceFacts, evidence: readonly string[],
  board: InvitedCaptureBoardFacts): ChoiceRationale | undefined {
  if (!evidence.length || evidence.some(ref => typeof ref !== 'string' || !ref.length)
    || !board || !valid(board.origin) || !valid(board.dimensions) || board.dimensions.some(value => value <= 0)
    || !Number.isSafeInteger(board.pitch) || board.pitch < 1 || !Array.isArray(board.cells) || !unique(board.cells)
    || !Array.isArray(board.bodies) || !unique(board.bodies.map(body => body.cell))
    || !valid(board.click) || !Array.isArray(board.untriedLandings) || !unique(board.untriedLandings)
    || !valid(facts.target) || !valid(facts.focus) || facts.victim !== null && !valid(facts.victim)
    || facts.arrival || !Number.isSafeInteger(facts.index) || facts.index < 0
    || facts.population !== board.bodies.length || !facts.population
    || facts.planned && !facts.known || !['capture_depth', 'command_count'].includes(facts.routeMethod)
    || !Array.isArray(facts.exposed) || !unique(facts.exposed) || !Array.isArray(facts.pending) || !unique(facts.pending)) return;
  const onBoard = (cell: Point) => contains(board.cells, cell);
  const inFrame = (cell: Point) => {
    const [x, y] = point(board, cell);
    return x < board.dimensions[0] && y < board.dimensions[1];
  };
  if (!board.cells.every(inFrame) || !board.bodies.every(body => onBoard(body.cell)
    && (body.ink === null || Number.isSafeInteger(body.ink) && body.ink >= 0))
    || !onBoard(facts.focus) || !onBoard(facts.target) || !same(point(board, facts.target), board.click)
    || !facts.exposed.every(onBoard) || !board.untriedLandings.every(cell => contains(facts.exposed, cell))) return;
  if (facts.goal && (!valid(facts.goal.cell) || !onBoard(facts.goal.cell)
    || !Number.isSafeInteger(facts.goal.color) || facts.goal.color < 0)) return;
  const occupied = board.bodies.map(body => body.cell), source = board.bodies.find(body => same(body.cell, facts.focus));
  if (!source || facts.sourceInk === null || source.ink !== facts.sourceInk || facts.sourceInk < 0) return;
  const at = (cell: Point) => { const [x, y] = point(board, cell); return site(x + 1, y + 1, 'pixel'); };
  const piece = noun('piece', { ink: facts.sourceInk, location: at(facts.focus), ...(!facts.selection ? { modifier: 'selected' as const } : {}) });
  const landing = noun('landing', { modifier: facts.index === 0 && !facts.selection ? 'highlighted' : 'modeled', location: at(facts.target) });
  const staying = action('stay', { subject: count('piece', facts.population, facts.population), manner: 'in place' });
  const route = facts.route;
  if (facts.planned && (!Array.isArray(route) || !route.every(move) || !route[facts.index]
    || route.length > facts.remaining || !same(route[facts.index]!.focus, facts.focus)
    || !same(route[facts.index]!.target, facts.target)
    || (route[facts.index]!.victim === null) !== (facts.victim === null)
    || facts.victim !== null && !same(route[facts.index]!.victim!, facts.victim))) return;
  if (facts.planned && route) {
    let population = [...board.bodies], selected: Point | null = facts.selection ? null : facts.focus;
    for (const step of route.slice(facts.index)) {
      if (!move(step) || !onBoard(step.target) || !onBoard(step.focus)) return;
      const actor = population.find(body => same(body.cell, step.focus));
      if (!actor) return;
      if (!step.victim) {
        if (!same(step.focus, step.target) || step.arrival) return;
        selected = step.focus;
        continue;
      }
      const arrival = step.arrival ?? step.target;
      if (!selected || !same(selected, step.focus) || !onBoard(arrival)
        || !population.some(body => same(body.cell, step.victim!))
        || population.some(body => same(body.cell, step.target))
        || !between(step.focus, step.victim, step.target)
        || population.some(body => same(body.cell, arrival) && !same(body.cell, step.focus) && !same(body.cell, step.victim!))) return;
      population = population.filter(body => !same(body.cell, step.focus) && !same(body.cell, step.victim!));
      population.push({ cell: arrival, ink: facts.goal && same(arrival, facts.goal.cell) ? facts.goal.color : actor.ink });
      selected = arrival;
    }
    if (facts.goal ? !population.length || population.some(body => body.ink !== facts.goal!.color) : population.length !== 1) return;
  }
  let criterion: string, clauses: Clause[], expected: Clause;
  if (facts.selection) {
    if (!same(facts.target, facts.focus) || facts.victim !== null) return;
    if (facts.planned) {
      const next = route?.[facts.index + 1];
      if (!move(next) || !next.victim || next.arrival || !same(next.focus, facts.focus)
        || !onBoard(next.target) || contains(occupied, next.target) || !contains(occupied, next.victim)
        || !between(next.focus, next.victim, next.target)) return;
      const required = noun('landing', { modifier: 'required', location: at(next.target) });
      criterion = 'select_required_source';
      clauses = [action('move', { subject: noun('capture', { modifier: 'modeled' }), object: piece,
        destination: { preposition: 'to', term: required }, extent: noun('piece', { location: at(next.victim) }), tense: 'may' }),
      action('select', { object: piece, purpose: action('reveal', { object: required }) })];
      expected = check(relate('while', action('appear', { subject: noun('highlight', { location: at(next.target) }) }), staying));
    } else {
      if (facts.index !== 0 || !facts.pending.length || !same(facts.pending[0]!, facts.target)
        || !facts.pending.every(cell => contains(occupied, cell))) return;
      criterion = 'reveal_first_untried_source';
      clauses = [action('be', { subject: noun('effect', { of: noun('selection', { of: piece }) }), state: 'unknown',
        destination: { preposition: 'in', term: noun('arrangement', { modifier: 'current' }) } }),
      action('rank', { subject: piece, state: 'first',
        destination: { preposition: 'among', term: count('piece', facts.pending.length, undefined, 'untested') }, instrument: noun('scan', { modifier: 'fixed' }) }),
      action('select', { object: piece, purpose: action('reveal', { object: noun('landing', { modifier: 'highlighted', plural: true }) }) })];
      expected = check(relate('while', action('appear', { subject: noun('landing', { modifier: 'highlighted', plural: true }) }), staying));
    }
  } else {
    if (same(facts.target, facts.focus) || contains(occupied, facts.target)
      || facts.index === 0 && !contains(facts.exposed, facts.target)) return;
    if (!facts.victim) {
      if (facts.planned || facts.goal || facts.index !== 0 || !board.untriedLandings.length
        || !same(board.untriedLandings[0]!, facts.target)) return;
      criterion = 'test_offered_landing';
      clauses = [action('reveal', { subject: noun('selection', { modifier: 'earlier', of: piece }),
        object: count('landing', facts.exposed.length, undefined, 'highlighted'),
        location: termList(...facts.exposed.map(at)), tense: 'past' }),
      action('rank', { subject: landing, state: 'first', destination: { preposition: 'among', term: count('landing', board.untriedLandings.length, undefined, 'untested') },
        instrument: noun('scan', { modifier: 'fixed' }) }),
      action('test', { subject: input(6, board.click), object: noun('capture', { modifier: 'unknown' }),
        purpose: action('identify', { object: noun('piece', { modifier: 'affected', plural: true }) }) })];
      expected = sentences(check(action('reach', { subject: piece, object: landing })),
        action('compare', { object: noun('count', { of: noun('piece', { modifier: 'remaining', plural: true }) }),
          destination: { preposition: 'with', term: noun('count', { modifier: 'initial', of: count('piece', facts.population) }) } }));
    } else {
      if (!facts.known || !contains(occupied, facts.victim) || !between(facts.focus, facts.victim, facts.target)) return;
      const victim = noun('piece', { location: at(facts.victim) });
      clauses = [action('move', { subject: noun('capture', { modifier: 'modeled' }), object: piece,
        destination: { preposition: 'to', term: landing }, extent: victim, tense: 'may' }),
      action('remove', { subject: noun('capture', { modifier: 'modeled' }), object: victim, tense: 'may' })];
      const checks = [check(action('reach', { subject: piece, object: landing })), check(action('disappear', { subject: victim }))];
      criterion = 'preserve_complete_reduction';
      if (facts.goal) {
        const recolors = same(facts.target, facts.goal.cell), color = recolors ? facts.goal.color : facts.sourceInk;
        const matching = color === facts.goal.color && board.bodies.every(body => same(body.cell, facts.focus)
          || same(body.cell, facts.victim!) || body.ink === facts.goal!.color);
        if (matching !== facts.goalMatch) return;
        if (recolors) {
          criterion = facts.goalMatch ? 'complete_survivor_recoloring' : facts.goal.confirmed ? 'reuse_recoloring_square' : 'test_recoloring_square';
          clauses.push(action('recolor', { subject: landing, object: piece, tense: 'may',
            destination: { preposition: 'with', term: noun('color', { modifier: 'displayed', ink: facts.goal.color }) } }));
          checks.push(check(action('match', { subject: noun('color', { of: noun('piece', { location: at(facts.target) }) }),
            object: noun('color', { modifier: 'displayed', ink: facts.goal.color }) })),
          check(action('preserve', { subject: noun('piece', { location: at(facts.target) }), object: noun('shape') })));
        } else if (facts.goalMatch) {
          criterion = 'preserve_matching_survivors';
          clauses.push(action('preserve', { subject: noun('capture', { modifier: 'modeled' }), object: noun('color', { ink: facts.sourceInk }), tense: 'may' }));
        } else if (same(facts.focus, facts.goal.cell)) {
          if (facts.sourceInk !== facts.goal.color) return;
          criterion = 'free_recoloring_square';
          clauses.push(action('free', { subject: noun('capture', { modifier: 'modeled' }),
            object: noun('square', { of: noun('recoloring'), location: at(facts.goal.cell) }), tense: 'may',
            purpose: action('recolor', { object: noun('piece', { modifier: 'next' }) }) }));
          checks.push(check(action('be', { subject: noun('square', { of: noun('recoloring'), location: at(facts.goal.cell) }), state: 'empty' })),
            check(action('preserve', { subject: noun('piece', { location: at(facts.target) }), object: noun('color', { ink: facts.sourceInk }) })));
        }
        if (facts.goalMatch) {
          clauses.push(action('project', { subject: noun('model'), object: count('piece', facts.population - 1, undefined, 'remaining'),
            purpose: action('match', { object: noun('color', { modifier: 'displayed', ink: facts.goal.color }) }) }));
          checks.push(action('compare', { object: facts.population === 2 ? noun('piece', { modifier: 'remaining' })
            : count('piece', facts.population - 1, facts.population - 1, 'remaining'),
            destination: { preposition: 'with', term: noun('color', { modifier: 'displayed', ink: facts.goal.color }) } }));
        }
      } else if (facts.goalMatch) return;
      expected = sentences(...checks);
    }
  }
  if (facts.planned && facts.index === 0 && route) {
    const captures = route.filter(value => move(value) && value.victim).length;
    const unit = facts.routeMethod === 'command_count' ? 'command' : 'capture';
    clauses.push(action('minimize', { subject: noun('search'), object: noun('count', { of: noun(unit, { plural: true }) }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'searched', plural: true }) } }),
    action('use', { subject: noun('route', { modifier: 'selected' }), object: count(unit, unit === 'command' ? route.length : captures, undefined, 'modeled'),
      purpose: facts.goal ? action('leave', { object: noun('piece', { modifier: 'remaining', plural: true }),
        destination: { preposition: 'with', term: noun('color', { modifier: 'displayed', ink: facts.goal.color }) } })
        : action('leave', { object: count('piece', 1) }) }));
  }
  return choiceRationale(`invited-capture.bound-${criterion}.v1`, sentences(...clauses),
    { ...facts, board }, evidence, { expected });
}
