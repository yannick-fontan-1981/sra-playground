import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { carrierCell, projectedCarrierPair } from './choice-carrier-expectation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CarrierChoiceFacts } from './choice-structure-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, noun, sentences, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows };
type Cell = NonNullable<ReturnType<typeof carrierCell>>;
const fingerprint = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);
const patch = (rows: NativeRows, { x, y }: Cell, size: number) => rows.slice(y, y + size).flatMap(row => row.slice(x, x + size));
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((ink, i) => b[i] === ink);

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

export function observedCarrierReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean,
  boards?: Boards): Clause | undefined {
  const check = receipt.nativeCheck, at = choice.capturedAt;
  if (!boards || won || receipt.restart || receipt.gameOver || !receipt.sessionId
    || check?.family !== 'sic_transport_and_reduce_visible_population' || !check.boardFingerprint || !choice.expected
    || receipt.sequence !== at.sequence + 1 || receipt.fromLevel !== at.level || receipt.toLevel !== at.level
    || !choice.evidence.includes(at.observationRef) || check.experimentVerdict === 'undecided') return;
  const f = choice.facts as unknown as CarrierChoiceFacts, g = f.grid;
  const select = choice.criterion === 'carriers.select_reachable_jump' && f.stage === 'select';
  const pair = choice.criterion === 'carriers.move_' + f.purpose && projectedCarrierPair(f);
  if ((!select && !pair) || !g || f.command !== 'ACTION' + receipt.command || g.pitch <= g.unit
    || ![boards.before, boards.after].every(rows => rows.length === g.height && rows.every(row => row.length === g.width))) return;
  const prefix = receipt.sessionId + ':epoch:' + at.level + ':revision:';
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(at.observationRef)?.[1];
  if (!revision || at.observationRef !== prefix + revision + ':frame:' + fingerprint(boards.before)
    || check.observationRef !== prefix + (Number(revision) + 1) + ':frame:' + check.boardFingerprint
    || check.boardFingerprint !== fingerprint(boards.after)) return;
  if (select) return selectionReturn(f, receipt, boards);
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
