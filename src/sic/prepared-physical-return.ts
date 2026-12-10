import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { CursorTrial } from './marked-cursor-selection.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { poseFamilyKey } from './pose-families.ts';
import { cellMatches } from './calibrate-spatial-controls.ts';
import { same, type XY } from './access-terrain.ts';
import type { LayoutStep } from './reachable-preview-configurations.ts';
import type { approachPush, relayFinish } from './choice-prepared-physical-step.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, count, noun, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

type Relay = NonNullable<ReturnType<typeof relayFinish>>['proof'];
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const inside = (a: NativeBox, b: NativeBox) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3];
const identical = (a: NativeRows, b: NativeRows) => a.length === b.length && a.every((row, y) =>
  row.length === b[y]?.length && row.every((v, x) => v === b[y]![x]));

function markReturn(t: CursorTrial, r: DirectionalReturn, { before, after }: Boards) {
  if (t?.stage !== 'select' || r.clickPosition?.join() !== t.point?.join() || t.offsets?.length !== 1
    || r.command !== 6 || !natural(t.ink) || !natural(t.source?.ink) || t.source.ink !== t.target?.ink
    || t.ink === t.source.ink || r.nativeCheck?.experimentVerdict !== 'supported') return;
  const offset = t.offsets[0];
  if (!offset?.every(natural) || !t.source.box?.every(natural) || !t.target.box?.every(natural)) return;
  const x = t.source.box[0] + offset[0], y = t.source.box[1] + offset[1];
  const u = t.target.box[0] + offset[0], v = t.target.box[1] + offset[1];
  if (before[y]?.[x] !== t.ink || before[v]?.[u] !== t.target.ink || after[y]?.[x] !== t.source.ink
    || after[v]?.[u] !== t.ink || measureChangedRegions(before, after).totalPixels !== 2) return;
  return action('move', { subject: noun('mark', { ink: t.ink }), tense: 'past', origin: site(x + 1, y + 1, 'pixel'),
    destination: { preposition: 'to', term: site(u + 1, v + 1, 'pixel') } });
}

// A turn can shift the center of an asymmetric sprite. Match the same
// orientation-independent roles as the mechanism planner, then read their
// actual centers. The projected cells alone are not measured positions.
function approachReturn(choice: CapturedChoiceRationale, r: DirectionalReturn, { before, after }: Boards) {
  const proof = choice.facts.approach as NonNullable<ReturnType<typeof approachPush>>['proof'];
  const step = choice.facts.step as LayoutStep;
  const point = (p: unknown): p is XY => Array.isArray(p) && p.length === 2 && p.every(natural);
  if (!proof?.actor || !proof.part || proof.actor === proof.part || !point(proof.pitch) || !proof.pitch.every(Boolean)
    || r.nativeCheck?.reason !== 'walk_confirmed' || r.nativeCheck.matched !== true || step?.stage !== 'move'
    || step.op !== 'ACTION' + r.command || !point(step.p) || !point(step.to) || !point(step.c) || !point(step.placed)
    || !same(step.c, step.placed) || same(step.to, step.p)) return;
  const positions = (rows: NativeRows, actorCell: XY) => {
    const actors: XY[] = [], parts: XY[] = [];
    for (const { bbox, mask, color, area } of geometricComponents(rows)) {
      if (area > rows.length * rows[0]!.length / 12) continue;
      const p: XY = [bbox[0] + bbox[2], bbox[1] + bbox[3]];
      if (!cellMatches(p, actorCell, proof.pitch) && !cellMatches(p, step.c, proof.pitch)) continue;
      const id = symbolicDigest(poseFamilyKey({ mask, bbox, palette_value: color })).slice(0, 24);
      if (id === proof.actor && cellMatches(p, actorCell, proof.pitch)) actors.push(p);
      if (id === proof.part && same(p, step.c)) parts.push(p);
    }
    return actors.length === 1 && parts.length === 1 ? actors[0] : undefined;
  };
  const from = positions(before, step.p), to = positions(after, step.to);
  if (!from || !to || same(from, to)) return;
  const pixel = ([x, y]: XY) => site(x / 2 + 1, y / 2 + 1, 'pixel');
  const actor = noun('piece', { modifier: 'controlled' });
  const clauses: Clause[] = [action('move', { subject: actor, tense: 'past',
    origin: pixel(from), destination: { preposition: 'to', term: pixel(to) } })];
  const dx = to[0] - from[0], dy = to[1] - from[1];
  if (dx === 0 || dy === 0) clauses.push(action('cover', { subject: noun('movement', {
    modifier: dx ? dx > 0 ? 'rightward' : 'leftward' : dy > 0 ? 'downward' : 'upward' }),
    object: count('pixel', Math.abs(dx || dy) / 2), tense: 'past' }));
  if (!same(to, step.to)) clauses.push(action('reach', { subject: actor, tense: 'past',
    object: noun('cell', { modifier: 'planned', location: pixel(step.to) }) }));
  clauses.push(action('stay', { subject: noun('piece', { modifier: 'movable' }), location: pixel(step.c), tense: 'past' }));
  return sentences(...clauses);
}

/** Read the returned outlines, not just success or the predicted pair of goals. */
function relayReturn(data: Relay, width: unknown, r: DirectionalReturn, won: boolean, { before, after, frames }: Boards) {
  if (!data || typeof data !== 'object' || !('tail' in data) || !natural(width) || !width) return;
  const { transfer, from, to, fixed, sourceBox, targetBox, fixedBox, tail } = data;
  if (!tail?.[0] || tail[0].op !== 'ACTION' + r.command || ![from, to, fixed].every(natural)
    || new Set([from, to, fixed]).size !== 3 || typeof transfer !== 'boolean'
    || (transfer ? tail[0].peerFrom !== from || tail[0].peerTo !== to || tail[0].from !== fixed || tail[0].to !== fixed
      : tail[0].from !== from || tail[0].to !== to || tail[0].peerFrom !== fixed || tail[0].peerTo !== fixed)
    || [sourceBox, targetBox, fixedBox].some(b => !Array.isArray(b) || b.length !== 4 || !b.every(natural)
      || b[0] > b[2] || b[1] > b[3] || b[3] >= before.length || b[2] >= before[0]!.length)) return;
  if (won && (transfer || to !== data.local || fixed !== data.remote || r.nativeCheck?.reason !== 'official_boundary'
    || firstSceneChange(before, [after]) >= 0 || !frames?.some(frame => identical(frame, after)))) return;
  if (!won && (transfer ? r.nativeCheck?.experimentVerdict !== 'supported' : r.nativeCheck?.matched !== true)) return;
  const stationary = cropReturn(before, fixedBox, 1);
  if (!identical(stationary, cropReturn(after, fixedBox, 1))) return;
  const present = (rows: NativeRows, color: number) => rows.some(row => row.includes(color));
  const earlier = cropReturn(before, targetBox, 1), departed = cropReturn(after, sourceBox, 1);
  const destinations = geometricComponents(after).filter(p => p.area > 1 && inside(p.bbox, targetBox));
  const matches = geometricComponents(before).flatMap(p => {
    if (p.area <= 1 || !inside(p.bbox, sourceBox) || !present(stationary, p.color)
      || present(earlier, p.color) || present(departed, p.color)) return [];
    const key = poseFamilyKey({ ...p, palette_value: p.color });
    return destinations.filter(q => q.color === p.color && key === poseFamilyKey({ ...q, palette_value: q.color }))
      .map(q => ({ from: p, to: q }));
  });
  if (matches.length !== 1) return;
  const motion = matches[0]!;
  const cell = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const clauses: Clause[] = [
    action('move', { subject: noun('piece', { modifier: transfer ? 'other' : 'controlled' }), tense: 'past',
      origin: cell(from), destination: { preposition: 'to', term: cell(to) } }),
    action('stay', { subject: noun('piece', { modifier: transfer ? 'controlled' : 'other' }), tense: 'past', location: cell(fixed) }),
  ];
  if (won) {
    // Only an exact translation supports 'kept its outline' and a distance.
    if (JSON.stringify(motion.from.mask) !== JSON.stringify(motion.to.mask)) return;
    const dx = motion.to.bbox[0] - motion.from.bbox[0], dy = motion.to.bbox[1] - motion.from.bbox[1];
    if ((dx === 0) === (dy === 0)) return;
    const modifier = dx ? dx > 0 ? 'rightward' : 'leftward' : dy > 0 ? 'downward' : 'upward';
    const extra = measureChangedRegions(before, after, [motion.from.bbox, motion.to.bbox]).totalPixels;
    clauses.push(action('keep', { subject: noun('piece', { modifier: 'controlled' }), object: noun('outline', { article: 'its' }), tense: 'past' }),
      action('cover', { subject: noun('movement', { modifier }), object: count('pixel', Math.abs(dx || dy)), tense: 'past' }));
    if (extra) clauses.push(action('change', { subject: count('pixel', extra), tense: 'past',
      destination: { preposition: 'outside', term: noun('position', { modifier: 'both', of: noun('piece', { modifier: 'controlled' }) }) } }));
    clauses.push(action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }),
      action('confirm', { subject: noun('result', { article: 'this' }), object: noun('rule', { modifier: 'exact' }), negative: true, tense: 'past' }));
  }
  return sentences(...clauses);
}

export function preparedPhysicalReturn(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
  boards?: Boards): Clause | undefined {
  const { nativeCheck, sessionId, fromLevel } = receipt, { observationRef, sequence, level } = choice.capturedAt;
  const after = nativeCheck?.observationRef;
  if (!boards || !choice.expected || choice.facts.offset !== choice.capturedAt.stepIndex || !['prepared.cursor_select', 'prepared.relay_finish', 'prepared.approach_mechanism_test'].includes(choice.criterion)
    || nativeCheck?.family !== 'sic_test_prepared_effects' || !after || !sessionId || receipt.restart || receipt.gameOver
    || fromLevel !== receipt.toLevel || fromLevel !== level || sequence + 1 !== receipt.sequence || !boards.before[0]?.length
    || boards.before.length !== boards.after.length || boards.before.some((row, y) => row.length !== boards.before[0]!.length
      || row.length !== boards.after[y]?.length)) return;
  const prefix = sessionId + ':epoch:' + level + ':revision:';
  const pre = /:revision:(\d+):frame:[a-f0-9]+$/.exec(observationRef), post = /:revision:(\d+):frame:([a-f0-9]+)$/.exec(after);
  if (!observationRef.startsWith(prefix) || !after.startsWith(prefix) || !pre || !post
    || Number(post[1]) !== Number(pre[1]) + 1 || nativeCheck.boardFingerprint && nativeCheck.boardFingerprint !== post[2]) return;
  if (choice.criterion === 'prepared.approach_mechanism_test') return won ? undefined : approachReturn(choice, receipt, boards);
  if (choice.criterion === 'prepared.cursor_select') return won ? undefined : markReturn(choice.facts.cursor as CursorTrial, receipt, boards);
  return relayReturn(choice.facts.relay as Relay, choice.facts.width, receipt, won, boards);
}
