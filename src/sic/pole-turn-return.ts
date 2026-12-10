import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { coupledPiecesKey, type CoupledPiece as Piece } from './coupled-piece-settling.ts';
import { action, count, noun, pair, reference, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

export type PoleTurnEvidence = {
  schema: 'sic.pole-turn-return.v1';
  beforeRef: string;
  afterRef: string;
  goal: NativePoint;
  focus: NativePoint;
  before: Piece[];
  frames: Piece[][];
  expected: Piece[];
  completion?: { level: number; frameIndex: number };
};

const point = (p: NativePoint) => Array.isArray(p) && p.length === 2 && p.every(n => Number.isSafeInteger(n) && n >= 0);
const same = (p: NativePoint, q: NativePoint) => p[0] === q[0] && p[1] === q[1];
const valid = (scene: Piece[], size: number) => Array.isArray(scene) && scene.length === size
  && scene.every(p => p && point(p.point) && [0, 1, 2, 3].includes(p.direction) && typeof p.selected === 'boolean')
  && scene.filter(p => p.selected).length === 1 && new Set(scene.map(p => p.point.join(','))).size === size;
const at = ([x, y]: NativePoint) => site(x + 1, y + 1);

/** Match only one unambiguous occupant per frame. Repeated contact or a change
 * of occupant cannot be described as one continuous visit. */
export function readPoleTurnReturn(value: unknown, beforeRef: string, afterRef: string) {
  if (!value || typeof value !== 'object' || !beforeRef || !afterRef || beforeRef === afterRef) return;
  const f = value as PoleTurnEvidence;
  if (f.schema !== 'sic.pole-turn-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !point(f.goal) || !point(f.focus) || !Array.isArray(f.before) || f.before.length < 3 || f.before.length > 6
    || !valid(f.before, f.before.length) || !valid(f.expected, f.before.length)
    || !Array.isArray(f.frames) || f.frames.length < 2 || !f.frames.every(s => valid(s, f.before.length))
    || f.before.some(p => same(p.point, f.goal))) return;

  const selected = f.before.find(p => p.selected)!;
  const turn = f.frames[0]!, rotated = turn.find(p => p.selected)!;
  const delta = (rotated.direction - selected.direction + 4) % 4;
  if (!same(selected.point, f.focus) || !same(rotated.point, selected.point) || (delta !== 1 && delta !== 3)
    || !f.before.every(p => p.selected || turn.some(t => !t.selected && same(t.point, p.point) && t.direction === p.direction))) return;

  // The selected piece keeps its mark. Only follow unselected pieces along
  // their measured axis, without swapping indistinguishable neighbours.
  const tracks = f.before.map(p => [p]);
  for (const scene of f.frames) {
    const used = new Set<Piece>();
    for (const path of tracks) {
      const prev = path.at(-1)!;
      const direction = prev.selected ? rotated.direction : prev.direction;
      const axis = direction % 2 ? 0 : 1, cross = axis === 1 ? 0 : 1;
      const candidates = scene.filter(p => p.selected === prev.selected && p.direction === direction
        && p.point[cross] === prev.point[cross] && Math.abs(p.point[axis] - prev.point[axis]) <= 1);
      const match = candidates.length === 1 ? candidates[0] : candidates.find(p => same(p.point, prev.point));
      if (!match || used.has(match)) return;
      path.push(match);
      used.add(match);
    }
  }
  const end = f.frames.length;
  const final = f.frames.at(-1)!;
  if (coupledPiecesKey(final) !== coupledPiecesKey(f.expected)) return;
  const visitors = tracks.filter(path => path.some(p => same(p.point, f.goal)));
  if (visitors.length !== 1) return;
  const visitor = visitors[0]!;
  const first = visitor.findIndex(p => same(p.point, f.goal));
  const last = end - [...visitor].reverse().findIndex(p => same(p.point, f.goal));
  if (!visitor.slice(first, last + 1).every(p => same(p.point, f.goal))) return;
  if (f.completion !== undefined) {
    if (!f.completion || !Number.isSafeInteger(f.completion.level) || f.completion.level < 1
      || f.completion.frameIndex !== first - 1 || last !== end || first === end || !visitor[0]!.selected) return;
  } else if (last === end) return;
  const newCells = final.filter(p => !f.before.some(q => same(p.point, q.point))).map(p => p.point);
  const otherStill = tracks.every(path => path[0]!.selected || path.every(p => same(p.point, path[0]!.point)));
  const peers = final.filter(p => !p.selected && p.direction === rotated.direction
    && p.point[p.direction % 2] === f.goal[p.direction % 2]).map(p => p.point);
  return { focus: f.focus, goal: f.goal, delta, first, last, end, selected: visitor[0]!.selected,
    stop: visitor.at(-1)!.point, newCells, otherStill, peers, completion: f.completion };
}

export function composePoleTurnReturn(f: NonNullable<ReturnType<typeof readPoleTurnReturn>>): Clause {
  const clauses: Clause[] = [action('rotate', { subject: noun('piece', { modifier: 'selected', location: at(f.focus) }),
    manner: f.delta === 1 ? 'clockwise' : 'counterclockwise', tense: 'past',
    destination: { preposition: 'by', term: noun('turn', { article: 'a', modifier: 'quarter' }) } }),
    action('occupy', { subject: f.selected ? such('it') : noun('piece', { article: 'a', modifier: 'different' }),
      object: noun('cell', { modifier: 'marked', location: at(f.goal) }), tense: 'past',
      ...(f.last === f.first ? { destination: { preposition: 'in' as const, term: reference('frame', f.first) } }
        : { origin: reference('frame', f.first), destination: { preposition: 'through' as const, term: reference('frame', f.last) } }) })];
  if (f.last < f.end) {
    clauses.push(action('stop', { subject: noun('piece', { article: 'this' }), location: at(f.stop), tense: 'past' }),
      action('be', { subject: noun('cell', { modifier: 'marked' }), state: 'empty', tense: 'past',
        destination: { preposition: 'in', term: reference('frame', f.end) } }));
    if (f.newCells.length) clauses.push(action('occupy', { subject: noun('piece', { plural: true }),
      object: count('cell', f.newCells.length, undefined, 'new'), location: termList(...f.newCells.map(at)), tense: 'past' }));
  } else {
    if (f.peers.length) clauses.push(action('share', { subject: termList(noun('piece', { modifier: 'selected' }),
      ...f.peers.map(p => noun('piece', { location: at(p) }))), object: noun('orientation', { modifier: 'same' }), tense: 'past' }));
    if (f.otherStill) clauses.push(action('keep', { subject: noun('piece', { modifier: 'other', plural: true }),
      object: pair(noun('position', { article: 'their', plural: true }), noun('orientation', { article: 'their', plural: true })), tense: 'past' }));
  }
  if (f.completion) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completion.level), tense: 'past' }));
  return sentences(...clauses);
}

type Adjustment = Omit<PoleTurnEvidence, 'schema' | 'completion'> & {
  schema: 'sic.pole-adjustment.v1';
  selecting: boolean;
};

/** Keep a non-scoring selection or turn separate from a target visit. Every
 * image must show the goal unoccupied and the final pose must be checked. */
export function observedPoleAdjustment(value: unknown, beforeRef: string, afterRef: string, frames: number, click: boolean) {
  const f = value as Adjustment;
  if (!f || f.schema !== 'sic.pole-adjustment.v1' || f.selecting !== click || f.beforeRef !== beforeRef
    || f.afterRef !== afterRef || !beforeRef || !afterRef || beforeRef === afterRef || !point(f.focus) || !point(f.goal)
    || !Array.isArray(f.before) || f.before.length < 3 || f.before.length > 6 || !Array.isArray(f.frames)
    || !frames || f.frames.length !== frames || !valid(f.expected, f.before.length)
    || !f.frames.every(ps => valid(ps, f.before.length) && !ps.some(p => same(p.point, f.goal)))
    || !f.before.every(p => p && point(p.point) && !same(p.point, f.goal) && typeof p.selected === 'boolean')
    || f.before.filter(p => p.selected).length > 1) return;
  const actor = f.before.find(p => same(p.point, f.focus));
  if (!actor || actor.selected === click) return;
  const final = f.frames.at(-1)!;
  if (coupledPiecesKey(final) !== coupledPiecesKey(f.expected)) return;
  const oriented = f.before.map(p => ({ ...p, selected: p === actor }));
  if (!valid(oriented, f.before.length)) return;
  if (click) {
    if (!f.frames.every(ps => coupledPiecesKey(ps) === coupledPiecesKey(oriented))) return;
    return sentences(action('appear', { subject: noun('mark', { modifier: 'selection' }), tense: 'past',
      destination: { preposition: 'on', term: noun('piece', { location: at(f.focus) }) } }),
      action('keep', { subject: noun('piece', { modifier: 'all' }), tense: 'past', object:
        pair(noun('position', { plural: true, article: 'their' }), noun('orientation', { plural: true, article: 'their' })) }));
  }
  const turn = f.frames[0]!.find(p => p.selected)!;
  const delta = (turn.direction - actor.direction + 4) % 4;
  if (frames < 2 || (delta !== 1 && delta !== 3) || coupledPiecesKey(f.frames[0]!) !== coupledPiecesKey(
    oriented.map(p => p.selected ? { ...p, direction: turn.direction } : p))) return;
  // Along a shared axis, equal unselected pieces cannot overtake one
  // another. A missing intermediate image may hide a visit to the mark.
  const sorted = (scene: Piece[]) => [...scene].sort((a, b) => {
    const axis = a.direction % 2 ? 0 : 1, fixed = axis === 0 ? 1 : 0;
    return Number(a.selected) - Number(b.selected) || a.direction - b.direction
      || a.point[fixed] - b.point[fixed] || a.point[axis] - b.point[axis];
  });
  let previous = sorted(f.frames[0]!);
  for (const frame of f.frames.slice(1)) {
    const current = sorted(frame);
    if (current.some((p, i) => {
      const b = previous[i]!, axis = b.direction % 2 ? 0 : 1, fixed = axis === 0 ? 1 : 0;
      return b.selected !== p.selected || b.direction !== p.direction || p.point[fixed] !== b.point[fixed]
        || Math.abs(p.point[axis] - b.point[axis]) > 1;
    })) return;
    previous = current;
  }
  const newCells = final.filter(p => !f.before.some(b => same(b.point, p.point))).map(p => p.point);
  return sentences(action('rotate', { subject: noun('piece', { modifier: 'selected', location: at(f.focus) }),
    manner: delta === 1 ? 'clockwise' : 'counterclockwise', tense: 'past',
    destination: { preposition: 'by', term: noun('turn', { article: 'a', modifier: 'quarter' }) } }),
    newCells.length ? action('occupy', { subject: newCells.length === 1 ? noun('piece', { article: 'a' }) : noun('piece', { plural: true }),
      object: count('cell', newCells.length, undefined, 'new'), location: termList(...newCells.map(at)), tense: 'past' })
      : action('be', { subject: noun('cell', { plural: true, modifier: 'occupied' }), state: 'unchanged', tense: 'past',
        destination: { preposition: 'on', term: noun('board', { modifier: 'settled' }) } }),
    action('be', { subject: noun('cell', { modifier: 'marked', location: at(f.goal) }), state: 'empty', tense: 'past',
      destination: { preposition: 'in', term: count('frame', frames, frames, 'observed') } }));
}
