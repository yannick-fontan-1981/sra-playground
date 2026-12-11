import { carryPathReturn } from './carry-path-return.ts';
import { observedBridge } from './bridge-carry-return.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { FieldCarryPlan } from './observed-field-carry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, noun, pair, reference, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
type CarryFacts = {
  index: number; before: FieldCarryPlan['start']; step: FieldCarryPlan['steps'][number];
  composition: FieldCarryPlan['composition']; grid: { pitch: number; phase: NativePoint };
  direction: FieldCarryPlan['memory']['controls'][string]; details: { placed: string[] };
};
const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const point = (key: string) => key.split(',').map(Number) as [number, number];
const same = (a: NativeRows, b: NativeRows) => a.length === b.length && a.every((row, y) =>
  row.length === b[y]?.length && row.every((v, x) => v === b[y]![x]));

/** The native contact check accepts both a preserved pair and a missing pair.
 * Locate the two matching patterns in the animation before describing either
 * the approach or their disappearance from the tested cells. */
export function observedCarryContact(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean,
  boards?: Boards): Clause | undefined {
  return observedCarryDetail(choice,receipt,won,boards)
    ?? (!won && boards && choice.criterion.startsWith('carry.') && choice.facts.pathReader
      ? carryPathReturn(choice,receipt,boards) : undefined);
}

function observedCarryDetail(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean,
  boards?: Boards): Clause | undefined {
  if (choice.criterion.startsWith('carry.') && choice.facts.reader && !won && boards)
    return observedBridge(choice, receipt, boards);
  if (choice.criterion === 'carry.test_matching_reflection' && !won && boards)
    return observedExchange(choice, receipt, boards);
  if (choice.criterion === 'carry.reuse_feasible_carry_route' && !won && boards)
    return observedCarryLeg(choice, receipt, boards);
  const touch = choice.criterion === 'carry.test_joint_effect';
  if (!touch && choice.criterion !== 'carry.prepare_joint_contact') return;
  const { before: start, step, composition, grid, direction, index, details } = choice.facts as unknown as CarryFacts;
  const captured = choice.capturedAt, check = receipt.nativeCheck, frames = boards?.frames;
  if (won || receipt.restart || receipt.gameOver || !boards || !frames?.length || frames.length !== receipt.frameCount
    || check?.family !== 'sic_public_input_exploration' || check.matched !== true || !check.observationRef
    || check.reason !== (touch ? 'reachable_composition_observed' : 'local_carry_witnessed')
    || !receipt.sessionId || receipt.sequence !== captured.sequence + 1 || receipt.fromLevel !== captured.level
    || receipt.toLevel !== captured.level || index !== captured.stepIndex || !natural(index)
    || step?.action?.action_ref !== 'ACTION' + receipt.command || !choice.expected
    || !direction?.ref || !choice.evidence.includes(direction.ref) || !composition || composition.opens?.length
    || (composition.at === index) !== touch || composition.signatures?.length !== 1 || composition.target?.length !== 2
    || start?.bodies?.length !== 2 || step.after?.bodies?.length !== 2 || details?.placed?.length !== 1) return;
  const prefix = receipt.sessionId + ':epoch:' + captured.level + ':revision:';
  const pre = /:revision:(\d+):frame:[a-f0-9]+$/.exec(captured.observationRef);
  const post = /:revision:(\d+):frame:([a-f0-9]+)$/.exec(check.observationRef);
  if (!pre || !post || !captured.observationRef.startsWith(prefix) || !check.observationRef.startsWith(prefix)
    || Number(post[1]) !== Number(pre[1]) + 1 || check.boardFingerprint !== post[2]) return;

  const { before, after } = boards, pitch = grid?.pitch, phase = grid?.phase, delta = direction.delta;
  const width = before[0]?.length;
  if (!width || !natural(pitch) || !pitch || !Array.isArray(phase) || phase.length !== 2
    || !phase.every(v => natural(v) && v < pitch) || !Array.isArray(delta) || delta.length !== 2
    || !delta.every(Number.isSafeInteger) || Math.abs(delta[0]) + Math.abs(delta[1]) !== 1
    || !same(after, frames.at(-1)!) || firstSceneChange(before, frames) >= 0) return;
  const aligned = (key: string) => typeof key === 'string' && /^\d+,\d+$/.test(key)
    && point(key).every((v, i) => natural(v) && v % pitch === phase[i] && v + pitch <= (i ? before.length : width));
  const end = step.after;
  if (![start.actor, end.actor, ...start.bodies, ...end.bodies, ...composition.target].every(aligned)) return;
  const moved = start.bodies.findIndex((key, i) => key !== end.bodies[i]);
  if (moved < 0) return;
  const from = start.bodies[moved]!, to = end.bodies[moved]!, fixed = start.bodies[1 - moved]!;
  const advance = ([x, y]: NativePoint, n: number): NativePoint => [x + n * delta[0], y + n * delta[1]];
  const adjacent = (a: string, b: string) => point(a).reduce((sum, v, i) => sum + Math.abs(v - point(b)[i]!), 0) === pitch;
  if (fixed !== end.bodies[1 - moved] || details.placed[0] !== to || adjacent(fixed, from)
    || new Set([fixed, from, to, start.actor, end.actor]).size !== 5 || adjacent(fixed, to) !== touch
    || touch && !composition.target.every(key => end.bodies.includes(key))
    || !adjacent(composition.target[0], composition.target[1])
    || advance(point(from), pitch).join() !== to || advance(point(start.actor), pitch).join() !== end.actor) return;

  const patternKey = composition.signatures[0];
  if (typeof patternKey !== 'string' || !/^\d+(,\d+)+$/.test(patternKey)) return;
  const pattern = patternKey.split(',').map(Number);
  const tile = (rows: NativeRows, [x, y]: NativePoint) =>
    rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch));
  const actor = tile(before, point(start.actor));
  if (!pattern.every(natural) || pattern.length !== pitch * pitch || new Set(pattern).size < 2
    || new Set(actor).size < 2 || actor.join() === pattern.join()) return;
  const matches = (rows: NativeRows, [x, y]: NativePoint, mask: number[]) =>
    mask.every((ink, i) => rows[y + Math.floor(i / pitch)]?.[x + i % pitch] === ink);
  const at = (key: string) => {
    const [x, y] = point(key);
    return site(1 + (x - phase[0]) / pitch, 1 + (y - phase[1]) / pitch);
  };
  // Locate the first complete arrival in the actual frames. A pause
  // on the way to contact must not shift the claim onto an earlier frame.
  if (matches(before, point(to), pattern) || !matches(before, point(fixed), pattern)
    || !matches(before, point(from), pattern)) return;
  let distance = 0, arrival = 0;
  for (const [index, rows] of frames.entries()) {
    if (!matches(rows, point(fixed), pattern)) return;
    const visible = (n: number) => matches(rows, advance(point(from), n), pattern)
      && matches(rows, advance(point(start.actor), n), actor);
    if (visible(distance + 1)) distance++;
    else if (!visible(distance)) return;
    if (distance === pitch) { arrival = index + 1; break; }
  }
  if (!arrival) return;
  if (!matches(after, point(end.actor), actor) || matches(after, point(start.actor), actor)
    || matches(after, point(from), pattern)) return;
  const landing = action('reach', { subject: noun('piece', { with: noun('outline') }), object: at(end.actor), tense: 'past' });
  const move = action('move', { subject: noun('pattern'), origin: at(from),
    destination: { preposition: 'to', term: at(to) }, tense: 'past' });
  if (!touch) {
    if (!matches(after, point(to), pattern) || !matches(after, point(fixed), pattern)) return;
    return sentences(landing, move, action('stay', { subject: noun('pattern', { modifier: 'matching' }),
      location: at(fixed), tense: 'past' }));
  }

  // A partial outline, occlusion or relocation is not evidence of two
  // disappearances. Require both sites clear of the motif's colors and
  // reject a complete copy anywhere, even off the logical grid.
  if (frames.length <= arrival || [to, fixed].some(key => tile(after, point(key)).some(ink => pattern.includes(ink)))) return;
  for (let y = 0; y <= after.length - pitch; y++) for (let x = 0; x <= width - pitch; x++)
    if (after[y]![x] === pattern[0] && matches(after, [x, y], pattern)) return;
  return sentences(landing, move,
    action('touch', { subject: noun('pattern', { plural: true, modifier: 'matching' }), tense: 'past',
      destination: { preposition: 'in', term: reference('frame', arrival) }, location: pair(at(fixed), at(to)) }),
    action('disappear', { subject: noun('pattern', { modifier: 'both' }), tense: 'past',
      origin: noun('cell', { article: 'these', plural: true }), destination: { preposition: 'by', term: reference('frame', frames.length) } }));
}

// Compare each moving tile at every substep, including the shared cell.
// A set difference hides the second move in a pair of adjacent pieces.
function observedCarryLeg(choice: CapturedChoiceRationale, r: DirectionalReturn, boards: Boards) {
  const { chain, solo, witness, index, grid, before: start, step, direction, localRoute, target, exit, remaining, marks } = choice.facts as unknown as
    CarryFacts & Pick<FieldCarryPlan, 'localRoute' | 'target' | 'marks'> &
    { chain?: true; solo?: true; witness?: string; exit?: string; remaining?: number };
  const local = !chain && !solo && !!localRoute && !!exit && !!target && !!marks
    && (localRoute.purpose === 'reach_reflection' && target !== exit || localRoute.purpose === 'reach_exit' && target === exit)
    && Number.isSafeInteger(localRoute.commands) && localRoute.commands > index && remaining === localRoute.commands - index;
  const { before, after, frames } = boards, at = choice.capturedAt, native = r.nativeCheck;
  if (!local && !chain && !solo || chain && solo || !choice.expected || !direction?.ref || !choice.evidence.includes(direction.ref)
    || !native?.matched || native.family !== 'sic_public_input_exploration' || native.reason !== 'local_carry_witnessed'
    || r.gameOver || r.restart || r.fromLevel !== at.level || r.toLevel !== at.level || !r.sessionId
    || r.sequence !== at.sequence + 1 || index !== at.stepIndex || step?.action?.action_ref !== 'ACTION' + r.command
    || !grid || grid.pitch !== 3 || frames?.length !== grid.pitch || frames.length !== r.frameCount
    || !same(after, frames.at(-1)!) || firstSceneChange(before, frames) >= 0) return;
  const prefix = r.sessionId + ':epoch:' + at.level + ':revision:';
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(at.observationRef);
  if (!revision || !at.observationRef.startsWith(prefix) || !native.boardFingerprint
    || native.observationRef !== prefix + (Number(revision[1]) + 1) + ':frame:' + native.boardFingerprint) return;
  const { phase, pitch } = grid, { delta } = direction, end = step.after;
  if (!start || !end || !delta?.every(Number.isSafeInteger) || Math.abs(delta[0]) + Math.abs(delta[1]) !== 1
    || start.bodies.length !== end.bodies.length || !phase?.every(v => natural(v) && v < pitch)
    || solo && (index || start.bodies.length || direction.ref !== at.observationRef)
    || chain && (!witness || !choice.evidence.includes(witness))) return;
  const cell = (key: string) => site(1 + (point(key)[0] - phase[0]) / pitch, 1 + (point(key)[1] - phase[1]) / pitch);
  const tile = (rows: NativeRows, [x, y]: NativePoint) => rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch));
  const valid = (key: string) => /^\d+,\d+$/.test(key) && point(key).every((v, i) => natural(v) && v % pitch === phase[i]);
  const moves: Clause[] = [], shifts: [string, string][] = [];
  for (const [i, from] of [start.actor, ...start.bodies].entries()) {
    const to = i === 0 ? end.actor : end.bodies[i - 1]!;
    if (!valid(from) || !valid(to)) return;
    const [x, y] = point(from), mask = tile(before, [x, y]);
    if (mask.length !== pitch * pitch || new Set(mask).size < 2) return;
    if (from === to) {
      if (!i || frames.some(frame => tile(frame, [x, y]).join() !== mask.join())) return;
      continue;
    }
    if ([x + pitch * delta[0], y + pitch * delta[1]].join() !== to) return;
    for (const [k, frame] of frames.entries()) {
      const current = tile(frame, [x + (k + 1) * delta[0], y + (k + 1) * delta[1]]);
      // The directional notch may rotate when the command changes.
      if (current.length !== mask.length || (i ? current.join() !== mask.join() :
        current[4] !== mask[4] || current.slice().sort().join() !== mask.slice().sort().join())) return;
    }
    if (i) shifts.push([from, to]);
    moves.push(action('move', { subject: i ? noun('piece', { modifier: 'movable' }) : noun('piece', { with: noun('outline') }),
      origin: cell(from), destination: { preposition: 'to', term: cell(to) }, tense: 'past' }));
  }
  if (chain && (shifts.length !== 2 || !shifts.some(([, to]) => shifts.some(([from]) => from === to)))) return;
  if (local) {
    // Every fixed pattern passed the same per-frame check as the moving
    // pieces. Preserve occupied marks rather than inferring a gate effect.
    if (!valid(target) || end.actor === exit || (target === end.actor) !== (remaining === 1)
      || shifts.length && (!witness || !choice.evidence.includes(witness))) return;
    const fixed = start.bodies.filter((from, i) => from === end.bodies[i]);
    const occupied = fixed.filter(from => Object.hasOwn(marks, from));
    const other = fixed.filter(from => !occupied.includes(from));
    if (other.length) moves.push(action('stay', { subject: noun('piece', { modifier: 'movable',
      plural: other.length > 1 ? true : undefined, location: termList(...other.map(cell)) }), manner: 'in place', tense: 'past' }));
    if (occupied.length) moves.push(action('stay', { subject: noun('piece', { modifier: 'movable',
      plural: occupied.length > 1 ? true : undefined }), destination: { preposition: 'on', term: noun('mark', {
        plural: occupied.length > 1 ? true : undefined, location: termList(...occupied.map(cell)) }) }, tense: 'past' }));
  }
  return sentences(...moves);
}

// A projected landing does not establish arrival. Check both ends of the
// exchange and the occupied mark throughout the public animation.
function observedExchange(choice: CapturedChoiceRationale, receipt: DirectionalReturn, boards: Boards) {
  const { before: start, step, grid, index, witness, marks, target, reflectionTrial } = choice.facts as unknown as
    CarryFacts & { witness: string; marks: Record<string, unknown>; target: string; reflectionTrial: boolean };
  const { before, after, frames } = boards, pre = choice.capturedAt, check = receipt.nativeCheck;
  if (!choice.expected || !reflectionTrial || !grid || !start || !step?.after || !witness || !choice.evidence.includes(witness)
    || index !== 0 || pre.stepIndex !== index || receipt.fromLevel !== pre.level || receipt.toLevel !== pre.level
    || receipt.restart || receipt.gameOver || receipt.sequence !== pre.sequence + 1 || !receipt.sessionId
    || step.action.action_ref !== 'ACTION' + receipt.command || step.after.actor !== target
    || check?.family !== 'sic_public_input_exploration' || !check.matched || check.reason !== 'local_carry_witnessed'
    || !frames?.length || frames.length !== receipt.frameCount || !same(after, frames.at(-1)!)
    || firstSceneChange(before, frames) >= 0 || start.bodies.length !== 1 || step.after.bodies.length !== 1) return;
  const id = receipt.sessionId + ':epoch:' + pre.level + ':revision:';
  const rev = /:revision:(\d+):frame:[0-9a-f]{16}$/.exec(pre.observationRef);
  if (!rev || !pre.observationRef.startsWith(id) || !check.boardFingerprint
    || check.observationRef !== id + (Number(rev[1]) + 1) + ':frame:' + check.boardFingerprint) return;
  const fixed = start.bodies[0]!, { pitch, phase } = grid;
  const keys = [start.actor, target, fixed];
  if (!marks?.[fixed] || step.after.bodies[0] !== fixed || new Set(keys).size !== keys.length || !natural(pitch) || !pitch
    || !phase?.every(v => natural(v) && v < pitch) || !keys.every(k => /^\d+,\d+$/.test(k) && point(k).every((v,i) =>
      natural(v) && v % pitch === phase[i] && v + pitch <= (i ? before.length : before[0]!.length)))) return;
  const tile = (rows: NativeRows, key: string) => {
    const [x,y] = point(key);
    return rows.slice(y,y+pitch).flatMap(row => row.slice(x,x+pitch));
  };
  const pattern = tile(before,start.actor), mark = tile(before,target), body = tile(before,fixed);
  if (new Set(pattern).size < 2 || new Set(mark).size < 2 || new Set(body).size < 2
    || pattern.join() === mark.join() || pattern.join() !== tile(after,target).join()
    || mark.join() !== tile(after,start.actor).join() || !frames.every(f => tile(f,fixed).join() === body.join())) return;
  const at = (k: string) => site(1+(point(k)[0]-phase[0])/pitch,1+(point(k)[1]-phase[1])/pitch);
  return sentences(action('move', { subject: noun('piece', { with: noun('outline') }), tense: 'past',
    origin: at(start.actor), destination: { preposition: 'to', term: at(target) } }),
    action('appear', { subject: noun('mark', { modifier: 'matching' }), location: at(start.actor), tense: 'past' }),
    action('stay', { subject: noun('piece', { modifier: 'movable' }), tense: 'past',
      destination: { preposition: 'on', term: noun('mark', { location: at(fixed) }) } }));
}
