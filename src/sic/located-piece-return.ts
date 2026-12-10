import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { SelectedRigidCell as Cell, SelectedRigidPoses as Poses, SelectedRigidScene as Scene } from '../logos-engine/v6-selected-rigid-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { MaskedPiecesChoice } from './choice-masked-pieces-rationale.ts';
import { action, count, input, noun, sentences, site, type Clause } from './reasoning-english.ts';

type Captured = MaskedPiecesChoice & {
  before: Poses; movingIndex: number; from: Cell; to: Cell;
  dependency?: { pieceIndex: number; routeStep: number; cell: Cell } | null;
};

const pair = (v: unknown): v is Cell => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger);
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
const plus = (a: Cell, b: Cell): Cell => [a[0] + b[0], a[1] + b[1]];
const key = ([x, y]: Cell) => x + ',' + y;
const at = ([x, y]: Cell) => site(x + 1, y + 1);
const matches = (v: Poses, positions: Poses) => Array.isArray(v) && v.length === positions.length &&
  positions.every((cell, i) => pair(v[i]) && same(cell, v[i]!));

// Reconstruct every footprint, including holes and cells in the opening. The
// inset threshold is the same as in selectedRigidBodyVisible. Never infer a
// position by copying the projected endpoint into an incomplete observation.
function measure(rows: NativeRows, scene: Scene): Poses | undefined {
  const { geometry, bodies, receptacle } = scene;
  if (!pair(geometry?.origin) || !pair(geometry.size) || !Array.isArray(bodies) || bodies.length < 3 ||
    !pair(receptacle?.position) || !Array.isArray(receptacle.mask) || !receptacle.mask.every(pair)) return;
  const { origin: [ox, oy], q, size: [width, height] } = geometry;
  if (!Number.isSafeInteger(q) || q < 3 || Math.min(ox, oy) < 0 || Math.min(width, height) < 1 ||
    ox + width * q > (rows[0]?.length ?? 0) || oy + height * q > rows.length) return;
  const cells = Array.from({ length: width * height }, (_, i): Cell => [i % width, Math.floor(i / width)]);
  const access = receptacle.access ?? receptacle.mask.map(c => plus(c, receptacle.position));
  if (!Array.isArray(access) || !access.every(pair)) return;
  cells.push(...access);
  if (new Set(cells.map(key)).size !== cells.length) return;
  const byColor = new Map(bodies.map((body, i) => [body.color, i]));
  if (byColor.size !== bodies.length) return;
  const filled = bodies.map((): Cell[] => []);
  for (const [x, y] of cells) {
    const counts = new Map<number, number>();
    for (let i = 1; i < q - 1; i++) for (let j = 1; j < q - 1; j++) {
      const ink = rows[oy + y * q + i]?.[ox + x * q + j];
      if (ink === undefined) return;
      counts.set(ink, (counts.get(ink) ?? 0) + 1);
    }
    const winner = [...counts].find(([, n]) => n >= (q - 2) ** 2 * 0.55);
    if (!winner) return;
    const index = byColor.get(winner[0]);
    if (index !== undefined) filled[index]!.push([x, y]);
  }
  const positions: Cell[] = [];
  for (const [i, body] of bodies.entries()) {
    const actual = filled[i]!;
    if (!actual.length || !Array.isArray(body.mask) || !body.mask.every(pair) || actual.length !== body.mask.length) return;
    const origin: Cell = [Math.min(...actual.map(p => p[0])), Math.min(...actual.map(p => p[1]))];
    const expected = new Set(body.mask.map(offset => key(plus(origin, offset))));
    if (expected.size !== actual.length || actual.some(c => !expected.has(key(c)))) return;
    positions.push(origin);
  }
  return positions;
}

// Read the exposed contour of each mask. A changed bounding rectangle, a
// flashing corner or two simultaneous highlights cannot establish selection.
function edges(rows: NativeRows, scene: Scene, positions: Poses) {
  const { origin: [ox, oy], q } = scene.geometry;
  return scene.bodies.map((body, i) => {
    const ink = new Set<number>(), mask = new Set(body.mask.map(key));
    for (const offset of body.mask) {
      const [x, y] = plus(positions[i]!, offset);
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
        if (mask.has(key(plus(offset, [dx, dy])))) continue;
        for (let k = 0; k < q; k++) {
          const col = ox + x * q + (dx ? (dx < 0 ? 0 : q - 1) : k);
          const row = oy + y * q + (dy ? (dy < 0 ? 0 : q - 1) : k);
          const value = rows[row]?.[col];
          if (value === undefined || value === body.color) return;
          ink.add(value);
        }
      }
    }
    return ink.size === 1 ? [...ink][0] : undefined;
  });
}

// Caller supplies the settled public board only for a continuing level.
export function locatedPieceReturn(choice: CapturedChoiceRationale, command: number,
  before: NativeRows, after: NativeRows): { facts: object; clause: Clause } | undefined {
  if (choice.criterion !== 'masked-pieces.route-vacancy-and-control-test.v1' || choice.invalid) return;
  const f = choice.facts as unknown as Captured;
  const { scene, movingIndex: index, kind, dependency } = f;
  if (!scene || f.command !== 'ACTION' + command || !['select', 'probe', 'move'].includes(kind) ||
    !Array.isArray(f.variants) || !Array.isArray(f.route) || !pair(f.from) || !pair(f.to) ||
    !Number.isSafeInteger(index) || !Number.isSafeInteger(f.stepIndex) || f.stepIndex < 0 ||
    before.length !== after.length || before.some((row, i) => row.length !== after[i]?.length)) return;
  const prior = measure(before, scene), seen = measure(after, scene);
  if (!prior || !seen || !matches(f.before, prior) || !prior[index] || !same(prior[index]!, f.from) ||
    prior.some((p, i) => i !== index && !same(p, seen[i]!))) return;
  const step = f.route[f.stepIndex], body = scene.bodies[index]!, actual = seen[index]!;
  if (step?.[0] !== index || !pair(step[1]) || !pair(step[2]?.[index]) ||
    Math.abs(step[1][0]) + Math.abs(step[1][1]) !== 1 || !same(step[2][index]!, f.to) || !same(plus(f.from, step[1]), f.to)) return;
  const still = same(actual, f.from), onRoute = same(actual, f.to);
  const facts = { prior, seen, index, mask: body.mask, command, intended: f.to };
  // When the top-left corner is hollow, point to the same occupied cell
  // in both views, never to the vacant corner of the bounding rectangle.
  const offset = body.mask[0]!;
  const anchor = (p: Cell) => at(plus(p, offset));
  const other = action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place', tense: 'past' });
  if (kind === 'select') {
    if (!still) return;
    const old = edges(before, scene, prior), current = edges(after, scene, seen);
    const resting = old[index], highlight = current[index];
    if (resting === undefined || highlight === undefined || highlight === resting ||
      current.some((ink, i) => i !== index && ink !== resting) ||
      old.some(ink => ink !== resting && ink !== highlight) || old.filter(ink => ink === highlight).length > 1) return;
    return { facts: { ...facts, old, current }, clause: sentences(
      action('mark', { subject: noun('highlight', { article: 'a', modifier: 'new' }),
        object: noun('piece', { location: anchor(actual), with: count('cell', body.mask.length) }), tense: 'past' }),
      action('stay', { subject: noun('piece', { modifier: 'all' }), manner: 'in place', tense: 'past' }),
      action('confirm', { subject: noun('movement', { modifier: 'next' }), object: noun('selection'), tense: 'can' })) };
  }
  const moved = action('move', { subject: noun('piece', { with: count('cell', body.mask.length) }),
    origin: anchor(f.from), destination: { preposition: 'to', term: onRoute
      ? noun('position', { modifier: 'planned', location: anchor(actual) }) : anchor(actual) }, tense: 'past' });
  if (kind === 'probe') {
    if (f.models !== f.variants.length || !f.variants.every(v => Array.isArray(v) && v.length === prior.length && v.every(pair))) return;
    const compatible = f.variants.filter(v => matches(v, seen)).length;
    if (!compatible || compatible >= f.models) return;
    const movement = still ? action('stay', { subject: noun('piece', { location: anchor(f.from) }),
      manner: 'in place', destination: { preposition: 'after', term: input(command) }, tense: 'past' }) : moved;
    return { facts: { ...facts, compatible, tested: f.models, onRoute }, clause: sentences(movement,
      action('predict', { subject: count('hypothesis', compatible, f.models), object: noun('result', { article: 'this' }), tense: 'past' }),
      ...(onRoute ? [] : [action('reach', { subject: noun('piece'), object: noun('position', { modifier: 'planned', location: anchor(f.to) }),
        tense: 'past', negative: true })])) };
  }
  if (!onRoute || still || !matches(step[2], seen)) return;
  const { receptacle } = scene;
  const opening = new Set((receptacle.access ?? receptacle.mask.map(c => plus(c, receptacle.position))).map(key));
  const entered = body.mask.filter(c => opening.has(key(plus(c, actual)))).length;
  if (entered) {
    const next = f.route[f.stepIndex + 1];
    if (body.key !== receptacle.key || entered === body.mask.length || next?.[0] !== index ||
      !pair(next[1]) || Math.abs(next[1][0]) + Math.abs(next[1][1]) !== 1 || !same(plus(actual, next[1]), receptacle.position) ||
      !pair(next[2]?.[index]) || !same(next[2][index]!, receptacle.position)) return;
    const [dx, dy] = next[1];
    const direction = dx < 0 ? 'leftward' : dx > 0 ? 'rightward' : dy < 0 ? 'upward' : 'downward';
    return { facts: { ...facts, entered, next: next[1], opening: receptacle.position }, clause: sentences(moved,
      action('be', { subject: count('cell', entered, body.mask.length), destination: { preposition: 'in', term: noun('opening') } }),
      action('remain', { subject: count('cell', body.mask.length - entered), destination: { preposition: 'on', term: noun('board') } }),
      action('need', { subject: noun('piece'), object: count('move', 1, undefined, direction),
        purpose: action('fit', { object: noun('outline', { article: 'its', modifier: 'complete' }),
          destination: { preposition: 'into', term: noun('opening') } }) })) };
  }
  const clauses: Clause[] = [moved, other];
  if (dependency) {
    const { cell, pieceIndex, routeStep } = dependency;
    const later = f.route[routeStep - 1], recipient = scene.bodies[pieceIndex];
    if (!pair(cell) || !recipient || !prior[pieceIndex] || pieceIndex === index || routeStep <= f.stepIndex + 1 ||
      later?.[0] !== pieceIndex || !pair(later[2]?.[pieceIndex]) ||
      !body.mask.some(c => same(plus(c, f.from), cell)) || body.mask.some(c => same(plus(c, actual), cell)) ||
      !recipient.mask.some(c => same(plus(c, later[2][pieceIndex]!), cell))) return;
    clauses.push(action('free', { subject: noun('move', { article: 'this' }), object: noun('cell', { location: at(cell) }),
      destination: { preposition: 'for', term: noun('piece', { location: at(plus(prior[pieceIndex]!, recipient.mask[0]!)) }) }, tense: 'past' }));
  }
  return { facts: { ...facts, ...(dependency ? { dependency } : {}) }, clause: sentences(...clauses) };
}
