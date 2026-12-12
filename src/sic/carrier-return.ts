import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { carrierCell, projectedCarrierPair } from './choice-carrier-expectation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CarrierChoiceFacts } from './choice-structure-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, sentences, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows };
type Cell = NonNullable<ReturnType<typeof carrierCell>>;
const fingerprint = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);
const patch = (rows: NativeRows, { x, y }: Cell, size: number) => rows.slice(y, y + size).flatMap(row => row.slice(x, x + size));
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((ink, i) => b[i] === ink);

const points = (value: unknown): value is NativePoint[] => Array.isArray(value)
  && value.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isSafeInteger))
  && new Set(value.map(p => p.join(','))).size === value.length;

// Count the tracked group only when its complete set difference is this
// jump. An unchanged off-screen position belongs to the map, not the image.
function countedRemoval(f: CarrierChoiceFacts, { before, after }: Boards, mid: NativePoint, ink: number): Clause[] {
  const g = f.grid, source = f.source, landing = f.landing;
  const start = Array.isArray(f.current) && f.current[0], end = Array.isArray(f.expected) && f.expected[0];
  if (!g || !source || !landing || !points(start) || !points(end)
    || start.length !== f.beforePieces || end.length !== f.afterPieces
    || !start.some(p => same(p, source)) || !start.some(p => same(p, mid)) || start.some(p => same(p, landing))
    || !end.some(p => same(p, landing)) || end.some(p => same(p, source) || same(p, mid))) return [];
  let hidden = 0;
  for (const p of start) {
    if (same(p, source) || same(p, mid)) continue;
    if (!end.some(q => same(p, q))) return [];
    const cell = carrierCell(g, p);
    if (!cell) { hidden++; continue; }
    for (let dx = 0; dx < g.unit; dx++) for (let dy = 0; dy < g.unit; dy++) {
      if ((dx === 0 || dx === g.unit - 1) && (dy === 0 || dy === g.unit - 1)) continue;
      if (before[cell.y + dy]![cell.x + dx] !== ink || after[cell.y + dy]![cell.x + dx] !== ink) return [];
    }
  }
  const reduction = action('reduce', { subject: noun('jump'), object: noun('group', { modifier: 'tracked' }),
    origin: count('piece', start.length), destination: { preposition: 'to', term: count('piece', end.length) }, tense: 'past' });
  return hidden ? [reduction, action('remain', { subject: count('piece', hidden, undefined, 'tracked'),
    destination: { preposition: 'outside', term: noun('region', { modifier: 'visible' }) }, tense: 'past' })] : [reduction];
}

// Match complete, disjoint rail outlines along the measured vector. Packed
// positions are sets, so their array order cannot establish correspondence.
// Adjacent replacements use the separate follower test below.
function railReturn(f: CarrierChoiceFacts, receipt: DirectionalReturn, { before, after }: Boards) {
  const g = f.grid, d = f.knownVector, a = f.current, b = f.expected;
  if (!g || g.unit < 3 || g.pitch < g.unit + 2 || f.stage !== 'move' || f.reframes || !d
    || !Number.isSafeInteger(d[0]) || !Number.isSafeInteger(d[1]) || Math.abs(d[0]) + Math.abs(d[1]) !== 1
    || ![1, 2, 3, 4].includes(receipt.command) || receipt.nativeCheck?.matched !== true
    || receipt.nativeCheck.reason !== 'carrier_and_population_projection_confirmed'
    || f.beforePieces !== f.afterPieces || !Array.isArray(a) || !Array.isArray(b)) return;
  const start = a[1], end = b[1];
  if (!points(start) || !points(end) || start.length < 1 || start.length > 2 || start.length !== end.length) return;
  const rim = (rows: NativeRows, cell: Cell) => {
    const { x, y } = cell;
    const ink = rows[y - 1]![x - 1];
    for (let i = -1; i <= g.unit; i++) {
      if (rows[y - 1]![x + i] !== ink || rows[y + g.unit]![x + i] !== ink
        || rows[y + i]![x - 1] !== ink || rows[y + i]![x + g.unit] !== ink) return;
    }
    if (patch(rows, cell, g.unit).some(v => v !== ink)) return ink;
  };
  const steps: Clause[] = [];
  for (const p of start) {
    const q: NativePoint = [p[0] + d[0], p[1] + d[1]];
    if (!end.some(t => same(t, q)) || start.some(t => same(t, q))) return;
    const from = carrierCell(g, p), to = carrierCell(g, q);
    if (!from || !to || [from, to].some(c => c.x < 1 || c.y < 2 || c.x + g.unit >= g.width || c.y + g.unit >= g.height)) return;
    const ink = rim(before, from);
    if (ink === undefined || rim(after, to) !== ink || rim(before, to) !== undefined || rim(after, from) !== undefined
      || !same(patch(before, from, g.unit), patch(after, to, g.unit))) return;
    const cargo: number[] = [0, 2, 3].filter(i => points(a[i]) && a[i].some((v: NativePoint) => same(v, p)));
    if (cargo.length) {
      // The packed columns distinguish a token, a portable support and an
      // auxiliary piece. The outline alone cannot distinguish these roles.
      const i = cargo[0]!;
      if (cargo.length !== 1 || !points(b[i]) || b[i].length !== a[i].length
        || a[i].some((v: NativePoint) => same(v, q)) || b[i].some((v: NativePoint) => same(v, p))
        || !b[i].some((v: NativePoint) => same(v, q))
        || [0, 2, 3].some(k => k !== i && points(b[k]) && b[k].some((v: NativePoint) => same(v, q)))) return;
      const half = Math.floor(g.unit / 2), paint = before[from.y + half]![from.x + half]!;
      if (paint === ink || before[to.y + half]![to.x + half] === paint || after[from.y + half]![from.x + half] === paint) return;
      const object = i === 2 ? noun('support', { ink: paint }) : noun('piece', { ink: paint, modifier: i === 3 ? 'auxiliary' : undefined });
      const manner = d[0] === 1 ? 'one cell right' : d[0] === -1 ? 'one cell left' : d[1] === 1 ? 'one cell down' : 'one cell up';
      steps.push(action('carry', { subject: noun('outline', { modifier: 'rail' }), object, manner,
        origin: from.center, destination: { preposition: 'to', term: to.center }, tense: 'past' }));
      const jump: CarrierChoiceFacts['pendingJump'] = f.pendingJump;
      const path: unknown = f.path, remaining: number | undefined = jump?.railMoves;
      if (jump && remaining && Number.isSafeInteger(remaining) && remaining > 0 && Array.isArray(path)
        && path[remaining]?.[0] === 'jump' && points([path[remaining][1], path[remaining][2]])
        && same(path[remaining][1], jump.source) && same(path[remaining][2], jump.landing)
        && path.slice(0, remaining).every(row => row?.[0] === 'move' && points([row[1]])) && same(path[0][1], d)) {
        const source = carrierCell(g, jump.source);
        if (remaining === 1 && same(q, jump.source) && i !== 2) {
          steps.push(action('reach', { subject: object, object: noun('position', { modifier: 'initial', of: noun('jump', { modifier: 'planned' }) }), tense: 'past' }));
        } else if (remaining > 1) {
          steps.push(action('require', { subject: noun('plan'), object: count('move', remaining - 1, undefined, 'rail'),
            destination: { preposition: 'before', term: noun('jump', { modifier: 'next', location: source?.center }) } }));
        }
        if (!source) steps.push(action('be', { subject: noun('source', { of: noun('jump') }),
          destination: { preposition: 'outside', term: noun('region', { modifier: 'visible' }) } }));
      }
    } else {
      steps.push(action('move', { subject: noun('outline', { modifier: steps.length ? 'other' : undefined }),
        manner: 'one cell', origin: from.center, destination: { preposition: 'to', term: to.center }, tense: 'past' }));
    }
  }
  return sentences(...steps);
}

// The click itself establishes neither a selection nor a successful jump.
// Require a new, continuous rim outside the source, a preserved center and
// an independent mark at the still-unoccupied destination.
function selectionReturn(f: CarrierChoiceFacts, receipt: DirectionalReturn, { before, after }: Boards) {
  const g = f.grid, source = f.source && carrierCell(g, f.source), landing = f.landing && carrierCell(g, f.landing);
  if (!g || !source || !landing || receipt.command !== 6 || !receipt.clickPosition
    || receipt.nativeCheck?.matched !== true || receipt.nativeCheck.reason !== 'carrier_and_population_projection_confirmed'
    || f.beforePieces !== f.afterPieces || JSON.stringify(f.current) !== JSON.stringify(f.expected)) return;
  const { x, y } = source, n = g.unit, half = Math.floor(n / 2);
  if (receipt.clickPosition[0] !== x + half || receipt.clickPosition[1] !== y + half
    || x < 1 || y < 2 || x + n >= g.width || y + n >= g.height
    || Math.max(Math.abs(x - landing.x), Math.abs(y - landing.y)) <= n) return;
  if (n < 3) return;
  const ink = after[y - 1]![x]!;
  const rim = (i: number, j: number) => before[j]![i] !== ink && after[j]![i] === ink;
  for (let d = 0; d < n; d++) {
    if (!rim(x + d, y - 1) || !rim(x + d, y + n) || !rim(x - 1, y + d) || !rim(x + n, y + d)) return;
  }
  // A new rim on a vanished piece or a filled landing cannot witness
  // a selection in place. Check both interiors, allowing corner rounding.
  for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) {
    const edgeX = dx === 0 || dx === n - 1, edgeY = dy === 0 || dy === n - 1;
    if (!(edgeX && edgeY) && before[y + dy]![x + dx] !== after[y + dy]![x + dx]) return;
    if (!edgeX && !edgeY && before[landing.y + dy]![landing.x + dx] !== after[landing.y + dy]![landing.x + dx]) return;
  }
  if (same(patch(before, landing, n), patch(after, landing, n))) return;
  return sentences(action('appear', { subject: noun('highlight', { article: 'a', modifier: 'selection' }), tense: 'past',
    destination: { preposition: 'around', term: noun('piece', { location: source.center }) } }),
  action('change', { subject: noun('landing', { location: landing.center }), object: noun('appearance', { article: 'its' }), tense: 'past' }),
  action('stay', { subject: noun('piece', { modifier: 'selected' }), manner: 'in place', tense: 'past' }));
}

// A successful command alone does not establish a capture. Compare the
// selected shape (corners can be highlighted), its old position and the
// independent intermediate square on the same registered board.
function jumpReturn(f: CarrierChoiceFacts, receipt: DirectionalReturn, { before, after }: Boards, removes: boolean) {
  const g = f.grid, a = f.source, b = f.landing;
  if (!g || !a || !b || g.unit < 3 || f.dock || f.reframes || receipt.command !== 6
    || !receipt.clickPosition || receipt.nativeCheck?.matched !== true
    || receipt.nativeCheck.reason !== 'carrier_and_population_projection_confirmed'
    || f.beforePieces - Number(removes) !== f.afterPieces
    || !((a[0] === b[0] && Math.abs(a[1] - b[1]) === 2) || (a[1] === b[1] && Math.abs(a[0] - b[0]) === 2))) return;
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  if (removes ? !!f.intermediate : !f.intermediate || !same(mid, f.intermediate)) return;
  const from = carrierCell(g, a), via = carrierCell(g, mid), to = carrierCell(g, b);
  const n = g.unit, half = Math.floor(n / 2);
  if (!from || !via || !to || !same(receipt.clickPosition, [to.x + half, to.y + half])) return;
  const ink = before[from.y + half]![from.x + half]!;
  // Both ends must change. Require an entire non-corner mask, not just a dot.
  for (let dx = 0; dx < n; dx++) for (let dy = 0; dy < n; dy++) {
    if ((dx === 0 || dx === n - 1) && (dy === 0 || dy === n - 1)) continue;
    if (before[from.y + dy]![from.x + dx] !== ink || after[to.y + dy]![to.x + dx] !== ink
      || after[from.y + dy]![from.x + dx] === ink || before[to.y + dy]![to.x + dx] === ink) return;
    if (removes && (before[via.y + dy]![via.x + dx] !== ink || after[via.y + dy]![via.x + dx] === ink)) return;
  }
  if (!removes && !same(patch(before, via, n), patch(after, via, n))) return;
  return sentences(action('move', { subject: noun('piece', { modifier: 'selected' }), origin: from.center,
    destination: { preposition: 'to', term: to.center }, tense: 'past' }),
  removes ? action('disappear', { subject: noun('piece', { location: via.center }), tense: 'past' })
    : action('stay', { subject: noun('support', { modifier: 'intermediate' }), location: via.center, tense: 'past' }),
  ...(removes ? countedRemoval(f, { before, after }, mid, ink) : []));
}

export function observedCarrierReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean,
  boards?: Boards): Clause | undefined {
  const check = receipt.nativeCheck, at = choice.capturedAt;
  if (!boards || won || receipt.restart || receipt.gameOver || !receipt.sessionId
    || check?.family !== 'sic_transport_and_reduce_visible_population' || !check.boardFingerprint || !choice.expected
    || receipt.sequence !== at.sequence + 1 || receipt.fromLevel !== at.level || receipt.toLevel !== at.level
    || !choice.evidence.includes(at.observationRef) || check.experimentVerdict === 'undecided') return;
  const f = choice.facts as unknown as CarrierChoiceFacts, g = f.grid;
  const select = choice.criterion === 'carriers.select_reachable_jump' && f.stage === 'select';
  const removes = choice.criterion === 'carriers.remove_crossed_piece';
  const jump = f.stage === 'jump' && (removes || choice.criterion === 'carriers.reuse_preserved_support');
  const move = choice.criterion === 'carriers.move_' + f.purpose && f.stage === 'move';
  const pair = move && projectedCarrierPair(f);
  if ((!select && !move && !jump) || !g || f.command !== 'ACTION' + receipt.command || g.pitch <= g.unit
    || ![boards.before, boards.after].every(rows => rows.length === g.height && rows.every(row => row.length === g.width))) return;
  const prefix = receipt.sessionId + ':epoch:' + at.level + ':revision:';
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(at.observationRef)?.[1];
  if (!revision || at.observationRef !== prefix + revision + ':frame:' + fingerprint(boards.before)
    || check.observationRef !== prefix + (Number(revision) + 1) + ':frame:' + check.boardFingerprint
    || check.boardFingerprint !== fingerprint(boards.after)) return;
  if (jump) return jumpReturn(f, receipt, boards, removes);
  if (select) return selectionReturn(f, receipt, boards);
  if (move && !pair) return railReturn(f, receipt, boards);
  if (!pair || ![1, 2, 3, 4].includes(receipt.command)) return;
  const { from, to, follower, follows } = pair;
  if (follows ? check.matched !== true || check.reason !== 'carrier_and_population_projection_confirmed'
    : check.matched !== false || check.reason !== 'tracked_population_or_carrier_motion_refuted') return;
  // A single changed position cannot distinguish shared motion from the
  // leading outline moving alone. Match both distinct patches at once.
  const a = patch(boards.before, follower, g.unit), b = patch(boards.before, from, g.unit);
  if (same(a, b) || same(a, patch(boards.after, follower, g.unit)) || same(b, patch(boards.before, to, g.unit))
    || !same(a, patch(boards.after, from, g.unit)) || !same(b, patch(boards.after, to, g.unit))) return;
  return sentences(action('move', { subject: noun('outline', { modifier: 'loaded' }), origin: from.center,
    destination: { preposition: 'to', term: to.center }, tense: 'past' }),
  action('enter', { subject: noun('outline', { modifier: 'following' }), object: noun('position', { modifier: 'vacated', location: from.center }),
    tense: 'past' }),
  action(follows ? 'confirm' : 'contradict', { subject: noun('movement', { article: 'this' }), object: noun('prediction'), tense: 'past' }));
}
