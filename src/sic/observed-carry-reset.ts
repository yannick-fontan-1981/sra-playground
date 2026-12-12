import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CarryChoiceFacts } from './choice-navigation-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, noun, pair, reference, sentences, site, type Clause } from './reasoning-english.ts';

type Boards = {before: Rows; after: Rows; entry?: Rows; frames?: readonly Rows[]};
type Passenger = {ink: number; centers: readonly Point[]};
type FerryFacts = CarryChoiceFacts & {display?: {active: number | null; terminal: boolean;
  beforeActor: Point; afterActor: Point; cargo: readonly Passenger[]}};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const center = ([l,t,r,b]: Box): Point => [(l+r)/2, (t+b)/2];
const at = ([x, y]: Point) => site(x + 1, y + 1, 'pixel');
const object = (item: Passenger) => noun('object', {ink: item.ink});
const bank = (n: number) => n === 0 || n === 1;

// Read only sites already assigned in the decision. An isolated pixel of
// the right color, or support at both destinations, is ambiguous.
function occupied(rows: Rows, {ink, centers}: Passenger) {
  const marked = centers.map(([x,y]) => rows[y]![x] === ink &&
    rows.slice(y-1,y+2).reduce((n,row) => n + row.slice(x-1,x+2).filter(v => v === ink).length,0) >= 5);
  return marked[0] && marked[1] ? undefined : marked.indexOf(true);
}

/** Called by measuredObservation, which binds the decision and return to
 * consecutive, fingerprinted public boards. The level entry is independent
 * of the rejected plan. Never borrow a pairing from the next decision. */
export function observedCarryReset(choice: CapturedChoiceRationale, r: DirectionalReturn,
  {before, after, frames, entry}: Boards): Clause | undefined {
  const c = r.nativeCheck;
  if (c?.family !== 'sic_carry_to_frame' || c.matched !== false || c.experimentVerdict !== 'refuted'
    || c.reason !== 'check_ferry_return_for_a_contradiction' || !c.boardFingerprint
    || !c.observationRef?.endsWith(':frame:' + c.boardFingerprint) || !r.sessionId || r.restart || r.gameOver
    || r.clickPosition || r.fromLevel !== r.toLevel || choice.invalid || !choice.expected
    || !choice.evidence.includes(choice.capturedAt.observationRef) || !entry?.length || !entry[0]?.length
    || !frames || frames.length < 2 || frames.length !== r.frameCount || !same(frames.at(-1), after)
    || !same(entry, after) || same(before, after)) return;
  const fits = (grid: Rows) => grid.length === entry.length && grid.every(row => row.length === entry[0]!.length);
  if (!fits(before) || !frames.every(fits) || !frames.some(grid => !same(grid, before) && !same(grid, after))) return;
  const f = choice.facts as unknown as FerryFacts;
  const g = f.guarded, d = f.display;
  if (!g || !d || d.terminal !== false || !Array.isArray(d.cargo) || !Array.isArray(g.banks)
    || !Array.isArray(g.afterBanks) || g.banks.length !== d.cargo.length || g.afterBanks.length !== d.cargo.length
    || !g.banks.every(bank) || !g.afterBanks.every(bank) || !bank(g.bank) || !bank(g.afterBank)
    || g.afterHeld !== null || g.held !== d.active || f.command !== 'ACTION' + r.command
    || choice.criterion !== 'carry_identity.' + f.phase + '.next_obligation') return;
  if (f.phase === 'release') {
    if (g.held === null || !Array.isArray(f.held) || f.held.length !== 4 || !f.held.every(Number.isSafeInteger)
      || g.bank !== g.afterBank || g.afterBanks[g.held] !== g.bank) return;
  } else if (f.phase !== 'cross' || g.held !== null || f.held !== null || g.bank === g.afterBank) return;

  const cargo: readonly Passenger[] = d.cargo;
  const valid = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(Number.isSafeInteger)
    && p[0] > 0 && p[0] < entry[0]!.length - 1 && p[1] > 0 && p[1] < entry.length - 1;
  if (!valid(d.beforeActor) || !valid(d.afterActor) ||
    cargo.some(item => !item || !Number.isSafeInteger(item.ink) || !Array.isArray(item.centers)
    || item.centers.length !== 2 || !item.centers.every(valid) || item.centers[0]![0] === item.centers[1]![0])
    || new Set(cargo.map(p => p.ink)).size !== cargo.length) return;

  // Same test as observeGuardedFerry. Only a single projected pair can
  // justify mentioning a particular risk, even if earlier pairs are known.
  const pairs = g.afterBanks.flatMap((side, i) =>
    g.afterBanks.flatMap((other, j) => i < j && side === other ? [[i, j] as const] : []));
  if (pairs.length !== 1) return;
  const [a, b] = pairs[0]!, side = g.afterBanks[a]!;
  const column = cargo[a]!.centers[side]![0];
  if (cargo[b]!.centers[side]![0] !== column) return;
  const actual = cargo.map(p => occupied(after, p));
  if (actual.some(side => side === undefined || !bank(side)) || cargo.some((p,i) => i !== g.held &&
    (occupied(before,p) !== g.banks[i] || g.afterBanks[i] !== g.banks[i]))) return;
  const different = actual.flatMap((side, i) => side !== g.afterBanks[i] ? [i] : []);
  const i = different[0];
  if (different.length !== 1 || i === undefined || (i !== a && i !== b) || (g.held !== null && g.held !== i)) return;
  const item = cargo[i]!, projected = item.centers[side]!, settled = item.centers[actual[i]!]!;
  if (g.held !== null) {
    const [l,t,right,bottom] = f.held!;
    if (occupied(before,item) !== -1 || !before.slice(t,bottom+1).some(row => row.slice(l,right+1).includes(item.ink))) return;
  }
  const bodies = geometricComponents(before).filter(p => same(p.bbox, f.actor) && same(center(p.bbox), d.beforeActor));
  if (bodies.length !== 1 || cargo.some(item => item.ink === bodies[0]!.color)) return;
  const found = geometricComponents(after).filter(p => p.color === bodies[0]!.color && same(p.mask, bodies[0]!.mask));
  if (found.length !== 1) return;
  const end = center(found[0]!.bbox);
  if (!valid(end) || same(end, d.afterActor)) return;
  return sentences(
    action('restore', {subject: reference('frame', frames.length), object: noun('board', {modifier:'initial'}), tense:'past'}),
    action('end', {subject: noun('carrier'), destination: {preposition:'at', term:at(end)}, tense:'past'}),
    action('return', {subject: object(item), ...(g.held === null ? {origin: at(projected)} : {}),
      destination: {preposition:'to', term:at(settled)}, tense:'past'}),
    action('leave', {subject: noun('plan'), object: pair(object(cargo[a]!), object(cargo[b]!)), state:'together',
      destination: {preposition:'in', term:reference('column', column + 1)}, tense:'would'}),
    action('explain', {subject:noun('pairing', {article:'this'}), object:noun('reset'), tense:'may'}));
}
