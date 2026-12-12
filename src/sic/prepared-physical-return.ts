import { observedAccessTest } from './observed-access-test.ts';
import { relaySelectionReturn } from './relay-selection.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { observedContactProgress } from './contact-progress.ts';
import { observedTransferContact } from './transfer-contact.ts';
import { observedPlacement } from './contact-placement.ts';
import { observedContactLeg } from './contact-leg.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { TerminalTrial } from './terminal-contact.ts';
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
import { action, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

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
    || !(r.nativeCheck?.matched === true && ['walk_confirmed', 'approach_pose_confirmed'].includes(r.nativeCheck.reason ?? '')
      || r.nativeCheck?.reason === 'walk_observation_changed' && r.nativeCheck.experimentVerdict === 'supported' && proof.steps === 1)
    || step?.stage !== 'move'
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
  if (!same(to, step.to)) clauses.push(action('be', { subject: noun('center', { modifier: 'measured' }), tense: 'past',
    destination: { preposition: 'within', term: noun('cell', { modifier: 'planned', location: pixel(step.to) }) } }));
  clauses.push(action('stay', { subject: noun('piece', { modifier: 'movable' }), location: pixel(step.c), tense: 'past' }));
  if (proof.alignment && proof.steps > 0 && point(proof.read.p) && commandTerm(proof.read.op)) {
    if (proof.steps === 1 && cellMatches(to,proof.read.p,proof.pitch))
      clauses.push(action('test',{ object:commandTerm(proof.read.op)!, origin:pixel(to) }));
    else if (proof.steps > 1) clauses.push(action('remain',{subject:count('move',proof.steps-1),
      destination:{preposition:'before',term:noun('test',{of:commandTerm(proof.read.op)!})}}));
  }
  return sentences(...clauses);
}

// Once the shape has been matched, an accent can only be attributed to
// that same translation if its old and new pixels account for every other
// change in the two cells. Identity of color alone is insufficient.
function movingAccent(before: NativeRows, after: NativeRows, source: NativeBox, target: NativeBox,
  body: number, dx: number, dy: number) {
  const [l, t, r, b] = source;
  const adjacent = (rows: NativeRows, x: number, y: number) =>
    [rows[y]?.[x - 1], rows[y]?.[x + 1], rows[y - 1]?.[x], rows[y + 1]?.[x]].includes(body);
  const hits = (rows: NativeRows, box: NativeBox, ink: number) =>
    cropReturn(rows, box, 1).flat().filter(v => v === ink).length;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const u = x + dx, v = y + dy, ink = before[y]![x]!;
    if (ink === body || after[y]![x] === ink || !inside([u, v, u, v], target)
      || after[v]![u] !== ink || before[v]![u] === ink || !adjacent(before, x, y) || !adjacent(after, u, v)) continue;
    if (hits(before, source, ink) !== 1 || hits(after, target, ink) !== 1
      || hits(before, target, ink) || hits(after, source, ink)) continue;
    return action('move', { subject: noun('mark', { ink }), tense: 'past', origin: site(x + 1, y + 1, 'pixel'),
      destination: { preposition: 'to', term: site(u + 1, v + 1, 'pixel') } });
  }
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
  const last = frames?.at(-1);
  if (won && (transfer || to !== data.local || fixed !== data.remote || r.nativeCheck?.reason !== 'official_boundary'
    || firstSceneChange(before, [after]) >= 0 || !last || !identical(last, after))) return;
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
    // The source color is absent from the destination before the move
    // and from the source afterwards. Both masks therefore changed in full.
    // A bounding rectangle would also hide changes in their empty corners.
    const extra = measureChangedRegions(before, after).totalPixels - motion.from.area - motion.to.area;
    const outside = measureChangedRegions(before, after, [sourceBox, targetBox]);
    const actor = noun('piece', { modifier: 'controlled' });
    clauses.push(action('keep', { subject: actor, object: noun('outline', { article: 'its', ink: motion.from.color }), tense: 'past' }),
      action('cover', { subject: noun('movement', { modifier }), object: count('pixel', Math.abs(dx || dy)), tense: 'past' }));
    if (extra) {
      clauses.push(action('change', { subject: count('pixel', extra), tense: 'past',
        destination: { preposition: 'outside', term: pair(noun('outline', { modifier: 'initial' }), noun('outline', { modifier: 'final' })) } }));
      const accent = extra - outside.totalPixels === 2
        && movingAccent(before, after, sourceBox, targetBox, motion.from.color, dx, dy);
      if (accent) clauses.push(accent);
      clauses.push(action('be', { subject: count('change', outside.totalPixels, extra), tense: 'past',
        destination: { preposition: 'outside', term: noun('cell', { modifier: 'both', of: actor }) } }));
      const box = 'landingBox' in data ? data.landingBox : undefined;
      if (outside.totalPixels && box && natural(data.landing) && box.length === 4 && box.every(natural)
        && box[2] < before[0]!.length && box[3] < before.length && outside.regions.every(v => inside(v.box, box))) {
        clauses.push(action('appear', { subject: noun('change', { article: 'these', plural: true }),
          location: cell(data.landing), tense: 'past' }));
      }
    }
    clauses.push(action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }),
      action('confirm', { subject: noun('result', { article: 'this' }), object: noun('rule', { modifier: 'exact' }), negative: true, tense: 'past' }));
  }
  return sentences(...clauses);
}

function partialContact(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards) {
  const check = receipt.nativeCheck, f = check?.observationFacts;
  if (!f || f.beforeRef !== choice.capturedAt.observationRef || f.afterRef !== check?.observationRef
    || !String(f.beforeRef).endsWith(':frame:'+symbolicDigest(boards.before).slice(0,16))
    || !String(f.afterRef).endsWith(':frame:'+symbolicDigest(boards.after).slice(0,16))) return;
  const q = choice.facts, controlled = noun('piece',{modifier:'controlled'});
  if (!won && choice.criterion === 'prepared.prepare_object_displacement' && f.schema === 'sic.contact-arrival.v1') {
    const s = q.step as { op:string; to:number; placed:number; role:string } | undefined;
    const width = f.width;
    if (!natural(width) || !width || width !== q.width || q.purpose !== 'test_contact'
      || !s?.role || s.op !== 'ACTION'+receipt.command || s.role !== f.role || !natural(s.to) || !natural(s.placed)
      || f.actor !== s.to || f.projected !== s.placed || s.to === s.placed || check?.reason !== 'measure_prepared_return') return;
    const at = (n:number) => site(n % width + 1, Math.floor(n / width) + 1);
    return sentences(action('reach',{subject:controlled,object:at(s.to),tense:'past'}),
      action('remain',{subject:noun('arrival',{modifier:'predicted',of:noun('object'),location:at(s.placed)}),state:'unconfirmed'}));
  }
  if (!won || choice.criterion !== 'prepared.test_terminal_contact' || f.schema !== 'sic.contact-unseen.v1'
    || check?.reason !== 'official_boundary' || !check.matched) return;
  const t = q.terminal as TerminalTrial | undefined;
  const point = (p:XY) => site(p[0]/2+1,p[1]/2+1,'pixel');
  if (!t || t.distance !== 1 || t.op !== 'ACTION'+receipt.command || ![t.from,t.site,t.goal,t.to].every(p=>Array.isArray(p) && p.length === 2 && p.every(natural)
      && p[0] < boards.before[0]!.length*2 && p[1] < boards.before.length*2)
    || !same(t.to,t.goal) || same(t.to,t.from)
    || JSON.stringify([t.from,t.goal,t.site]) !== JSON.stringify([f.from,f.goal,f.site])) return;
  const {regions,totalPixels} = measureChangedRegions(boards.before,boards.after);
  if (regions.length !== 1 || totalPixels < 2) return;
  const [l,top,r,b] = regions[0]!.box;
  // The projected centre is a motion-grid coordinate. A changed region
  // may be offset within that cell. Locate the change without identifying
  // it as the actor, and never infer the trajectory from the final board.
  if (t.from[0] < 2*l || t.from[0] > 2*r || t.from[1] < 2*top || t.from[1] > 2*b) return;
  return sentences(action('show',{subject:noun('board',{modifier:'final'}),
      object:noun('change',{article:'a',of:count('pixel',totalPixels)}),
      destination:{preposition:'between',term:pair(site(l+1,top+1,'pixel'),site(r+1,b+1,'pixel'))}}),
    action('be',{subject:noun('destination',{modifier:'projected'}),object:point(t.goal),tense:'past'}),
    action('remain',{subject:noun('contact',{with:noun('mark',{location:point(t.site)})}),state:'unconfirmed'}),
    action('complete',{subject:such('SIC'),object:reference('level',receipt.fromLevel),tense:'past'}),
    action('remain',{subject:noun('rule',{modifier:'exact'}),state:'unknown'}));
}

export function preparedPhysicalReturn(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
  boards?: Boards): Clause | undefined {
  const { nativeCheck, sessionId, fromLevel } = receipt, { observationRef, sequence, level } = choice.capturedAt;
  const after = nativeCheck?.observationRef;
  if (!boards || !choice.expected || choice.facts.offset !== choice.capturedAt.stepIndex || !['prepared.test_terminal_contact', 'prepared.read_prepared_access', 'prepared.use_confirmed_access', 'prepared.change_stalled_access', 'prepared.test_aligned_transfer', 'prepared.reuse_witnessed_access', 'prepared.reach_contact_stance', 'prepared.prepare_object_displacement', 'prepared.prepare_boundary_support', 'prepared.cursor_select', 'prepared.relay_finish', 'prepared.approach_mechanism_test'].includes(choice.criterion)
    || nativeCheck?.family !== 'sic_test_prepared_effects' || !after || !sessionId || receipt.restart || receipt.gameOver
    || fromLevel !== receipt.toLevel || fromLevel !== level || sequence + 1 !== receipt.sequence || !boards.before[0]?.length
    || boards.before.length !== boards.after.length || boards.before.some((row, y) => row.length !== boards.before[0]!.length
      || row.length !== boards.after[y]?.length)) return;
  const prefix = sessionId + ':epoch:' + level + ':revision:';
  const pre = /:revision:(\d+):frame:[a-f0-9]+$/.exec(observationRef), post = /:revision:(\d+):frame:([a-f0-9]+)$/.exec(after);
  if (!observationRef.startsWith(prefix) || !after.startsWith(prefix) || !pre || !post
    || Number(post[1]) !== Number(pre[1]) + 1 || nativeCheck.boardFingerprint && nativeCheck.boardFingerprint !== post[2]) return;
  // Boundary evidence for a terminal contact is distinct from a
  // nonterminal access test, which must be tied to its settled frame.
  if (won && choice.criterion === 'prepared.test_terminal_contact') return partialContact(receipt, choice, true, boards);
  if (!won && choice.criterion === 'prepared.prepare_object_displacement'
    && nativeCheck.observationFacts?.schema === 'sic.contact-arrival.v1') {
    const partial = partialContact(receipt, choice, false, boards);
    if (!partial || !choice.facts.firstContact || receipt.frameCount !== 1 || boards.frames?.length !== 1
      || !identical(boards.after, boards.frames[0]!)) return partial;
    // The arrival alone cannot locate the object. A measured first contact
    // also binds the starting masks and each pixel at the projected landing.
    return observedContactLeg(choice, receipt, boards.before, boards.after) ?? partial;
  }
  if (['prepared.test_terminal_contact', 'prepared.read_prepared_access', 'prepared.use_confirmed_access', 'prepared.change_stalled_access'].includes(choice.criterion))
    return !won && boards.frames?.length && receipt.frameCount === boards.frames.length && identical(boards.after, boards.frames.at(-1)!)
      ? observedAccessTest(choice, receipt, boards.before, boards.after) : undefined;
  if (choice.facts.relaySelection) return won ? undefined : relaySelectionReturn(choice,receipt,boards);
  if (choice.criterion === 'prepared.test_aligned_transfer' || choice.criterion === 'prepared.reuse_witnessed_access' && choice.facts.transfer)
    return !won && receipt.frameCount === boards.frames?.length && boards.frames?.length && identical(boards.after, boards.frames.at(-1)!)
      ? observedTransferContact(choice, receipt, boards.before, boards.after) : undefined;
  if (!won && (choice.criterion === 'prepared.reach_contact_stance' || choice.criterion === 'prepared.prepare_object_displacement')) {
    if (choice.facts.placement) return observedPlacement(choice, receipt, boards) ?? observedContactProgress(choice, receipt, boards);
    if (receipt.frameCount === 1 && boards.frames?.length === 1 && identical(boards.after, boards.frames[0]!)) {
      const leg = observedContactLeg(choice, receipt, boards.before, boards.after);
      if (leg) return leg;
    }
    return observedContactProgress(choice, receipt, boards);
  }
  if (choice.criterion === 'prepared.prepare_boundary_support')
    return won ? undefined : observedPlacement(choice, receipt, boards);
  if (choice.criterion === 'prepared.reuse_witnessed_access')
    return !won && receipt.frameCount === 1 && boards.frames?.length === 1 && identical(boards.after, boards.frames[0]!)
      ? observedContactLeg(choice, receipt, boards.before, boards.after) : undefined;
  if (choice.criterion === 'prepared.approach_mechanism_test') return won ? undefined : approachReturn(choice, receipt, boards);
  if (choice.criterion === 'prepared.cursor_select') return won ? undefined : markReturn(choice.facts.cursor as CursorTrial, receipt, boards);
  return relayReturn(choice.facts.relay as Relay, choice.facts.width, receipt, won, boards);
}
