import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { BridgePose } from './field-bridge-route.ts';
import { readBridgeFrame, type FieldCarryMemory, type FieldCarryPlan } from './observed-field-carry.ts';
import { bridgeTerms } from './choice-bridge-carry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, sentences, type Clause } from './reasoning-english.ts';
import { firstSceneChange } from './completion-evidence.ts';

type Facts = {
  bridge: NonNullable<FieldCarryPlan['bridge']>; marks: FieldCarryPlan['marks']; reader: FieldCarryMemory;
  before: BridgePose; step: { action: { action_ref: string }; after: BridgePose }; index: number;
  grid: Parameters<typeof bridgeTerms>[0]; direction?: FieldCarryMemory['controls'][string];
  supportRef: string; witness: string; held: string[];
};
const occupants = (pose: BridgePose) => [pose.actor, ...pose.bodies, ...pose.hazards];
const same = (a: string[], b: string[]) => a.length === b.length && a.every(k => b.includes(k));
const agrees = (a: BridgePose, b: BridgePose) => a.actor === b.actor && same(a.bodies, b.bodies)
  && same(a.hazards, b.hazards) && same(a.supports, b.supports);

// Re-read both boards, including the moving motifs which are not weights.
// A successful control test can create a support without the actor arriving.
export function observedBridge(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  boards: { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] }) {
  const { before: planned, step, marks, reader, index, grid, bridge, supportRef, witness, direction, held } = choice.facts as unknown as Facts;
  const { before, after, frames } = boards, pre = choice.capturedAt, native = receipt.nativeCheck;
  const probe = choice.criterion === 'carry.measure_prepared_control_access';
  const reflection = choice.criterion === 'carry.reuse_measured_reflection';
  if (!reader?.profile || !planned || !step?.after || !marks || !bridge || !grid || !choice.expected
    || !choice.evidence.includes(supportRef) || !choice.evidence.includes(witness)
    || !Object.values(reader.mobile ?? {}).every(ref => choice.evidence.includes(ref))
    || (reflection ? reader.mirror?.action !== step.action.action_ref || !choice.evidence.includes(reader.mirror.ref)
      : !direction?.ref || !choice.evidence.includes(direction.ref))
    || probe !== (bridge.probeAt === index) || !Array.isArray(held)
    || native?.family !== 'sic_public_input_exploration' || native.matched !== true
    || native.reason !== (probe ? 'support_crossing_effect_observed' : 'local_carry_witnessed')
    || receipt.restart || receipt.gameOver || !receipt.sessionId || receipt.sequence !== pre.sequence + 1
    || receipt.fromLevel !== pre.level || receipt.toLevel !== pre.level || index !== pre.stepIndex
    || step.action.action_ref !== 'ACTION' + receipt.command || !frames?.length || frames.length !== receipt.frameCount
    || firstSceneChange(before, frames) >= 0 || JSON.stringify(after) !== JSON.stringify(frames.at(-1))) return;
  const prefix = receipt.sessionId + ':epoch:' + pre.level + ':revision:';
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(pre.observationRef);
  if (!revision || !pre.observationRef.startsWith(prefix) || !native.boardFingerprint
    || native.observationRef !== prefix + (Number(revision[1]) + 1) + ':frame:' + native.boardFingerprint) return;
  const a = readBridgeFrame(before, reader, marks), b = readBridgeFrame(after, reader, marks);
  if (!a || !b || !agrees(a.pose, planned) || !probe && !agrees(b.pose, step.after)
    || reflection && !a.preview.has(b.pose.actor)
    || !held.every(k => marks[k] && occupants(a.pose).includes(k) && occupants(b.pose).includes(k))) return;
  const { at, group, actor, sites } = bridgeTerms(grid);
  const result: Clause[] = [];
  const start = a.pose, end = b.pose;
  const reached = start.actor === end.actor ? action('stay', { subject: actor, location: at(end.actor), tense: 'past' })
    : action('reach', { subject: actor, object: end.supports.includes(end.actor) ? group('support', [end.actor]) : at(end.actor), tense: 'past' });
  const stayed = (keys: string[]) => action('remain', { subject: group('mark', keys), state: 'occupied', tense: 'past' });
  const opened = b.gates.filter(g => !g.closed && a.gates.some(old => old.at === g.at && old.closed && same(g.marks, old.marks)));
  if (probe) {
    const controls = bridge.controls;
    if (!controls?.length) return;
    const occupied = controls.filter(k => occupants(end).includes(k) && !held.includes(k));
    const supports = end.supports.filter(k => !step.after.supports.includes(k) && !start.supports.includes(k));
    const shift = end.supports.find(k => step.after.supports.includes(k) && !start.supports.includes(k));
    const old = start.supports.filter(k => !end.supports.includes(k));
    if (!opened.length && !supports.length) return;
    for (const cell of occupied) {
      const holder = cell === end.actor ? actor : end.bodies.includes(cell)
        ? noun('piece', { article: 'a', modifier: 'movable' }) : noun('pattern', { article: 'a', modifier: 'movable' });
      result.push(action('occupy', { subject: holder, object: group('mark', [cell]), tense: 'past' }));
    }
    if (end.actor !== step.after.actor) result.push(reached);
    if (shift && old.length === 1 && end.supports.length === start.supports.length)
      result.push(action('move', { subject: noun('support'), origin: at(old[0]!),
        destination: { preposition: 'to', term: at(shift) }, tense: 'past' }));
    if (supports.length) result.push(action('appear', { subject: group('support', supports), tense: 'past' }));
    if (opened.length) result.push(action('open', { subject: group('passage', opened.map(g => g.at)), tense: 'past' }));
  } else {
    result.push(reached);
    const support = end.supports.filter(k => !start.supports.includes(k));
    if (support.length > 1) return;
    if (support.length) result.push(action('move', { subject: noun('support'), origin: at(start.supports.find(k => !end.supports.includes(k))!),
      destination: { preposition: 'to', term: at(support[0]!) }, tense: 'past' }));
    for (const k of ['bodies', 'hazards'] as const) {
      const moved = planned[k].filter((from, i) => from !== step.after[k][i]);
      const to = step.after[k].filter((dest, i) => dest !== planned[k][i]);
      if (moved.length) result.push(action('move', { subject: group(k === 'bodies' ? 'piece' : 'pattern', moved),
        destination: { preposition: 'to', term: sites(to) }, tense: 'past' }));
      else if (k === 'bodies' && start.bodies.length && !support.length)
        result.push(action('stay', { subject: noun('piece', { modifier: 'movable', plural: start.bodies.length > 1 ? true : undefined }), manner: 'in place', tense: 'past' }));
    }
  }
  if (choice.criterion === 'carry.prepare_unmeasured_crossing_control' && bridge.controls?.length === 1
    && bridge.probeAt !== undefined && bridge.probeAt > index && !occupants(end).includes(bridge.controls[0]!)
    && !occupants(start).includes(bridge.controls[0]!) && same(start.bodies,end.bodies)
    && same(start.supports,end.supports) && same(start.hazards,end.hazards)) {
    result.push(action('remain', { subject: count('move', bridge.probeAt - index),
      purpose: action('test', { object: group('mark', [bridge.controls[0]!]) }) }));
  }
  // When Check groups the initial holders, locate them in the return.
  // A new occupation is not part of the previously held set.
  const initial = Object.keys(marks).filter(k => occupants(start).includes(k));
  if (!probe && (bridge.controls?.length || 0) > 0) {
    const filled = Object.keys(marks).filter(k => !initial.includes(k) && end.bodies.includes(k));
    const freed = initial.filter(k => start.bodies.includes(k) && !occupants(end).includes(k));
    if (filled.length) result.push(action('be', { subject: group('mark', filled), state: 'occupied' }));
    if (freed.length) result.push(action('be', { subject: group('mark', freed), state: 'empty' }));
    const selected = bridge.controls!;
    if (selected.length > 1 && !bridge.linked && new Set(selected).size === selected.length
      && selected.every(k => marks[k] && !occupants(start).includes(k) && !occupants(end).includes(k)))
      result.push(action('remain', { subject: count('mark', selected.length, selected.length, 'selected'),
        state: 'empty', tense: 'past' }));
  }
  const mixed = held.length > 1 && held.some(k => start.hazards.includes(k)) && held.some(k => start.bodies.includes(k));
  if (mixed && held.every(k => start.hazards.includes(k) && end.hazards.includes(k)
    || start.bodies.includes(k) && end.bodies.includes(k))) {
    for (const key of ['bodies', 'hazards'] as const) {
      const squares = held.filter(k => start[key].includes(k));
      result.push(action('remain', { subject: noun(key === 'bodies' ? 'piece' : 'pattern', {
        article: squares.length > 1 ? 'the' : 'a', plural: squares.length > 1 ? true : undefined }), tense: 'past',
        destination: { preposition: 'on', term: group('mark', squares) } }));
    }
  } else if (held.length > 1 && new Set(held).size === held.length && same(initial, held))
    result.push(action('remain', { subject: count('mark',held.length,held.length,'held'), state:'occupied', tense:'past' }));
  else if (held.length) result.push(stayed(held));
  return sentences(...result);
}
