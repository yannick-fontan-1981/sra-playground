import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { FieldCarryPlan } from './observed-field-carry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, noun, pair, reference, sentences, site, type Clause } from './reasoning-english.ts';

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
