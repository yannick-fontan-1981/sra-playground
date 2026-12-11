import type { NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import { coupledPiecesKey, settleCoupledPieces, type CoupledPiece } from './coupled-piece-settling.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Term } from './reasoning-english.ts';

type Body = { point: NativePoint; direction: NativePoint; selected: boolean };
type Scene = { goal: NativePoint; bodies: Body[] };
type PairStep = { action: NativeCommand; expected: Scene | null };
const at = ([x, y]: NativePoint, unit: 'pixel' | 'cell' = 'cell') => site(x + 1, y + 1, unit);
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const point = (a: NativePoint) => a.length === 2 && a.every(v => Number.isSafeInteger(v) && v >= 0);
const faces = (piece: Term) => noun('face', { modifier: 'marked', plural: true, of: piece });
const selection = noun('mark', { modifier: 'selection' });
const quarter = noun('turn', { modifier: 'quarter', article: 'a' });
const unchanged = (modifier: 'both' | 'all') => check(action('keep', {
  subject: noun('piece', { modifier }), object: pair(noun('position', { article: 'their', plural: true }),
    noun('orientation', { article: 'their', plural: true })),
}));
const selectionCheck = (piece: Term, modifier: 'both' | 'all') => sentences(
  check(action('appear', { subject: selection, destination: { preposition: 'on', term: piece } })), unchanged(modifier));

/** The geometric trial uses its own planned selection, before any command has
 * taught SIC a turn direction. Step two is released only by the native guard
 * matching the complete marked scene, including both positions and facings. */
export function geometricPairChoice(scene: Scene, route: readonly PairStep[], step: number, evidence: readonly string[]) {
  const [click, turn] = route;
  if (!evidence.length || !click?.expected || !turn || route.length !== 2 || (step !== 0 && step !== 1)
    || click.action.action_ref !== 'ACTION6' || turn.expected !== null || !/^ACTION[34]$/.test(turn.action.action_ref)
    || !point(scene.goal) || !same(scene.goal, click.expected.goal) || scene.bodies.length !== 2
    || click.expected.bodies.length !== 2 || scene.bodies.some(b => b.selected || !point(b.point)
      || !b.direction.every(Number.isInteger) || Math.abs(b.direction[0]) + Math.abs(b.direction[1]) !== 1)) return;
  const body = scene.bodies.find(b => b.point[0] === click.action.data.x && b.point[1] === click.action.data.y);
  const peer = scene.bodies.find(b => b !== body);
  if (!body || !peer || !scene.bodies.every(b => click.expected!.bodies.some(c =>
    same(b.point, c.point) && same(b.direction, c.direction) && c.selected === (b === body)))) return;
  const axis = body.point[1] === peer.point[1] ? 0 : 1, cross = axis === 0 ? 1 : 0;
  if (body.point[cross] !== peer.point[cross] || scene.goal[cross] !== body.point[cross]
    || (scene.goal[axis] - body.point[axis]) * (scene.goal[axis] - peer.point[axis]) >= 0
    || body.direction[axis] !== 0 || peer.direction[cross] !== 0) return;
  const [dx, dy] = body.direction;
  if (!same(turn.action.action_ref === 'ACTION4' ? [-dy, dx] : [dy, -dx], peer.direction)) return;
  const piece = noun('piece', { location: at(body.point, 'pixel') });
  const other = noun('piece', { location: at(peer.point, 'pixel') });
  const target = noun('cell', { modifier: 'marked', location: at(scene.goal, 'pixel') });
  const line = noun('line', { modifier: axis === 0 ? 'horizontal' : 'vertical', article: 'a' });
  const goal = action('occupy', { subject: noun('piece', { article: 'a' }), object: target });
  const why = step === 0 ? sentences(
    action('share', { subject: pair(count('piece', 2, 2), target), object: line }),
    action('align', { subject: faces(other), destination: { preposition: 'with', term: noun('line', { article: 'this' }) } }),
    relate('so', action('select', { object: piece }), action('align', { subject: quarter, tense: 'can',
      object: noun('face', { article: 'its', modifier: 'marked', plural: true }),
      destination: { preposition: 'with', term: noun('line', { modifier: 'same' }) } })))
    : sentences(action('have', { subject: piece, object: selection }),
      action('rotate', { subject: input(Number(turn.action.action_ref.slice(6))), tense: 'may',
        object: noun('face', { article: 'its', modifier: 'marked', plural: true }), destination: { preposition: 'by', term: quarter },
        purpose: action('match', { object: noun('orientation', { of: other }) }) }),
      action('move', { subject: noun('alignment', { article: 'this' }), tense: 'may',
        object: noun('piece', { article: 'a' }), destination: { preposition: 'onto', term: target } }));
  const expected = step === 0 ? selectionCheck(piece, 'both')
    : check(relate('and', goal, action('record', { subject: noun('game'), object: such('level completion') })));
  return choiceRationale(step === 0 ? 'orientation.select_across_axis.v1' : 'orientation.test_marked_alignment.v1', why,
    { learned: false, step, scene, command: route[step]!.action, expected: route[step]!.expected,
      plannedSelection: click.expected, turn: turn.action, axis, focus: body.point, peer: peer.point }, evidence, { expected, goal });
}

type NetworkStep = { action: NativeCommand; focus: NativePoint; expected: CoupledPiece[]; probe?: unknown };
interface ContinuationFacts {
  pieces: CoupledPiece[]; step: NetworkStep; next?: NetworkStep; arrangement?: string;
  turns: [string, number][]; goal: NativePoint; remaining: number; grid: { x: number; y: number; pitch: number };
}

/** Use the retained route only when the selected piece itself is projected
 * onto the empty mark by alignment with identifiable, equally oriented peers.
 * A trial, a different occupant or a stale arrangement keeps the shared text. */
export function projectedPoleChoice(f: ContinuationFacts, evidence: readonly string[]) {
  const { pieces, step, turns, goal, arrangement } = f;
  const selecting = step.action.action_ref === 'ACTION6', turn = selecting ? f.next : step;
  if (new Set(evidence).size < 2 || !point(goal) || !turn || step.probe || turn.probe
    || f.remaining < (selecting ? 2 : 1) || !same(turn.focus, step.focus)
    || pieces.length < 3 || pieces.some(p => !point(p.point) || same(p.point, goal)
      || !Number.isInteger(p.direction) || p.direction < 0 || p.direction > 3)
    || arrangement !== coupledPiecesKey(pieces) || !/^ACTION[1-4]$/.test(turn.action.action_ref)) return;
  const selected = pieces.find(p => same(p.point, step.focus));
  if (!selected || selected.selected === selecting || pieces.filter(p => p.selected).length > 1) return;
  if (selecting && (step.action.data.x !== f.grid.x + step.focus[0] * f.grid.pitch
    || step.action.data.y !== f.grid.y + step.focus[1] * f.grid.pitch
    || coupledPiecesKey(step.expected) !== coupledPiecesKey(pieces.map(p => ({ ...p, selected: p === selected }))))) return;
  const command = turn.action.action_ref;
  const matching = turns.filter(([key]) => key === command);
  const delta = matching[0]?.[1];
  if (matching.length !== 1 || (delta !== 1 && delta !== -1)) return;
  const direction = (selected.direction + delta + 4) % 4;
  const projected = pieces.map(p => p === selected ? { ...p, selected: true, point: goal, direction } : { ...p, selected: false });
  if (coupledPiecesKey(projected) !== coupledPiecesKey(turn.expected)) return;
  const cross = direction % 2 === 0 ? 0 : 1, axis = cross === 0 ? 1 : 0;
  if (goal[cross] !== step.focus[cross]) return;
  const peers = pieces.filter(p => p !== selected && p.point[cross] === step.focus[cross] && p.direction % 2 === direction % 2);
  if (!peers.length || peers.some(p => p.direction !== direction
    || (p.point[axis] - goal[axis]) * (goal[axis] - step.focus[axis]) <= 0)) return;
  const piece = noun('piece', { location: at(step.focus), ...(!selecting ? { modifier: 'selected' as const } : {}) });
  const partners = peers.map(p => noun('piece', { location: at(p.point) }));
  const target = noun('cell', { modifier: 'marked', location: at(goal) });
  const rotation = noun('turn', { modifier: delta === 1 ? 'clockwise' : 'counterclockwise' });
  const arrival = action('move', { subject: noun('piece', { modifier: 'selected' }), destination: { preposition: 'onto', term: target } });
  const why = sentences(
    action('match', { subject: noun('arrangement', { modifier: 'visible' }), object: noun('prediction', { modifier: 'earlier' }) }),
    selecting ? action('select', { object: piece, purpose: action('prepare', { object: quarter }) })
      : action('rotate', { subject: input(Number(command.slice(6))), object: piece, tense: 'should', destination: { preposition: 'by', term: quarter } }),
    action('match', { subject: noun('face', { modifier: 'marked', article: 'its', plural: true }),
      object: noun('orientation', { of: termList(...partners) }), tense: 'should', destination: { preposition: 'after', term: rotation } }),
    action('predict', { subject: noun('model'), content: selecting
      ? action('reach', { subject: piece, object: target, destination: { preposition: 'after', term: noun('turn') } }) : arrival }));
  const expected = selecting ? selectionCheck(piece, 'all') : sentences(
    check(arrival), check(action('keep', { subject: noun('piece', { modifier: 'other', plural: true }),
      object: pair(noun('position', { article: 'their', plural: true }), noun('orientation', { article: 'their', plural: true })) })),
    check(action('share', { subject: termList(noun('piece', { modifier: 'selected' }), ...partners),
      object: noun('orientation', { modifier: 'same' }) })));
  return choiceRationale(selecting ? 'poles.prepare_marked_arrival.v1' : 'poles.project_marked_arrival.v1', why,
    { basis: 'continuation', selecting, probe: false, focus: step.focus, pieces, expected: step.expected, turns, remaining: f.remaining,
      goal, arrangement, grid: f.grid, command: step.action, projectedTurn: turn, peers, delta }, evidence, { expected, goal: arrival });
}

type NetworkProjection = {
  basis: 'continuation' | 'direct' | 'measurement' | 'approach';
  length?: number; alternatives: number; arrangement?: string;
  layout: { grid: { x: number; y: number; pitch: number; width: number; height: number };
    goal: NativePoint; floor: string[] };
  turns: [string, number][]; pieces: CoupledPiece[]; step: NetworkStep; remaining: number;
};

/** A settled prediction says nothing about how long the mark stays empty.
 * Keep the endpoints separate from any later animation witnesses. */
export function networkEndpointChoice(f: NetworkProjection, evidence: readonly string[]) {
  const { step, basis, pieces, turns, remaining, layout: { goal, grid, floor } } = f;
  const { focus, action: command, expected } = step;
  const valid = (p: NativePoint) => point(p) && p[0] < grid.width && p[1] < grid.height && floor.includes(p.join(','));
  const aligned = (a: NativePoint, b: NativePoint) => a[0] === b[0] || a[1] === b[1];
  if (new Set(evidence.filter(Boolean)).size < 2 || ![grid.width, grid.height, grid.pitch].every(n => Number.isSafeInteger(n) && n > 0)
    || step.probe || !valid(goal) || !valid(focus)
    || !Number.isSafeInteger(remaining) || remaining < 1 || pieces.length < 3 || pieces.length > 6
    || pieces.length !== expected.length || pieces.some(p => !valid(p.point) || same(p.point, goal)
      || !Number.isInteger(p.direction) || p.direction < 0 || p.direction > 3)
    || new Set(pieces.map(p => p.point.join(','))).size !== pieces.length) return;
  const direct = basis === 'direct', continuing = basis === 'continuation';
  if (direct ? !Number.isSafeInteger(f.length) || f.length! < 1 || f.length! > remaining
    : !continuing || f.arrangement !== coupledPiecesKey(pieces)) return;
  const actor = pieces.find(p => same(p.point, focus));
  const selecting = command.action_ref === 'ACTION6';
  if (!actor || actor.selected === selecting || pieces.filter(p => p.selected).length > 1) return;
  const target = noun('cell', { modifier: 'marked', location: at(goal) });
  const current = noun('piece', { location: at(focus), ...(!selecting ? { modifier: 'selected' as const } : {}) });
  const why = [direct ? action('find', { subject: noun('search'), object: noun('route', { article: 'a',
    with: count('command', f.length!) }), tense: 'past', destination: { preposition: 'to', term: target } })
    : action('match', { subject: noun('arrangement', { modifier: 'visible' }), object: noun('prediction', { modifier: 'earlier' }) })];
  const facts = { basis, selecting, probe: false, focus, length: f.length, alternatives: f.alternatives,
    remaining, pieces, expected, turns, goal, command, grid, arrangement: f.arrangement };
  const purpose = action('occupy', { subject: noun('piece', { article: 'a' }), object: target });
  if (selecting) {
    if ((direct && f.length! < 2) || remaining < 2 || command.data.x !== grid.x + focus[0] * grid.pitch
      || command.data.y !== grid.y + focus[1] * grid.pitch
      || coupledPiecesKey(expected) !== coupledPiecesKey(pieces.map(p => ({ ...p, selected: p === actor })))) return;
    why.push(action('select', { object: current, purpose: action('prepare', { object: noun('turn', { of: noun('face', { article: 'its', modifier: 'marked', plural: true }) }) }) }));
    return choiceRationale('poles.select_for_turn.v1', sentences(...why), facts, evidence,
      { goal: purpose, expected: selectionCheck(current, 'all') });
  }
  const known = turns.filter(([id]) => id === command.action_ref), delta = known[0]?.[1];
  if (known.length !== 1 || (delta !== 1 && delta !== -1) || !/^ACTION[1-4]$/.test(command.action_ref)) return;
  const turned = pieces.map(p => p === actor ? { ...p, direction: (p.direction + delta + 4) % 4 } : p);
  const settled = settleCoupledPieces(turned, new Set(floor), grid.width, grid.height);
  if (!settled || coupledPiecesKey(settled) !== coupledPiecesKey(expected)) return;
  const occupied = settled.some(p => same(p.point, goal));
  if (direct && (f.length === 1) !== occupied) return;
  const rotation = action('rotate', { subject: current, manner: delta === 1 ? 'clockwise' : 'counterclockwise',
    destination: { preposition: 'by', term: quarter } });
  why.push(action('rotate', { subject: input(Number(command.action_ref.slice(6))), object: current,
    manner: rotation.manner, destination: rotation.destination, tense: 'should' }));
  const shifted = settled.flatMap((p,i) => same(p.point, pieces[i]!.point) ? [] : [{ from: pieces[i]!, to: p.point }]);
  const newCells = settled.filter(p => !pieces.some(q => same(q.point, p.point))).map(p => p.point);
  const crossing = shifted.filter(({from, to}) => aligned(from.point, goal) && aligned(to, goal)
    && [0,1].some(k => (from.point[k]! - goal[k]!) * (to[k]! - goal[k]!) < 0));
  const checks = [check(rotation), check(action('keep', { subject: noun('piece', { modifier: 'other', plural: true }),
    object: noun('orientation', { article: 'their', plural: true }) }))];
  if (crossing.length === 1) {
    const { from, to } = crossing[0]!;
    why.push(action('cross', { subject: from.selected ? noun('piece', { modifier: 'selected' })
      : noun('piece', { modifier: 'unselected', location: at(from.point) }),
      object: target, tense: 'should', destination: { preposition: 'before', term: noun('stop', { article: 'its', modifier: 'projected', location: at(to) }) } }));
  } else {
    why.push(action('change', { subject: noun('turn', { article: 'this' }), object: noun('connection', {
      of: noun('piece', { plural: true }) }), tense: 'can' }));
  }
  if (newCells.length) checks.push(check(action('occupy', { subject: noun('piece', { plural: true }),
    object: count('cell', newCells.length, undefined, 'new'), location: termList(...newCells.map(p => at(p))),
    destination: { preposition: 'on', term: noun('board', { modifier: 'settled' }) } })));
  else checks.push(check(action('be', { subject: noun('cell', { plural: true, modifier: 'occupied' }), state: 'unchanged',
    destination: { preposition: 'on', term: noun('board', { modifier: 'settled' }) } })));
  checks.push(check(action('be', { subject: target, state: occupied ? 'occupied' : 'empty',
    destination: { preposition: 'after', term: noun('motion') } })));
  return choiceRationale('poles.check_settled_turn.v1', sentences(...why), { ...facts, delta, shifted, newCells, crossing, occupied },
    evidence, { goal: purpose, expected: sentences(...checks) });
}
