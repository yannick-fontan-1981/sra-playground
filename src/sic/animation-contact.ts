import { animatedCrossInvitation } from '../logos-engine/v6-animated-contact.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeEntity, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { supportParts } from '../logos-engine/v6-support-measurements.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { measureAnimatedContact, type AnimatedContact } from './observed-animation.ts';
import { boardPixelLocation, publicActionLabels } from './public-command-label.ts';
import { animationContactChoiceRationale, regulatedContactChoiceRationale } from './choice-animation-contact-rationale.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { chooseRegulatedContact, learnCurveWitness, mayRegulateContact, measureRegulatedAdjustment, regulatedContactStrategies, retainRegulatedReturn,
  type CurveWitness, type RegulatedChoice } from './regulated-transient-contact.ts';

export const animationContactId = 'sic_animation_contact';
export const learnAnimationContactId = 'sic_learn_animation_contact';

export function currentRegulatedTrial(state: NativeRecord, observation: NativeObservation): string | undefined {
  const trial = (state.curve as CurveWitness | undefined)?.animatedTrial;
  return trial?.epoch === observation.level_epoch ? trial.ref : undefined;
}

export const animationContactStrategies = {
  observe_transient_motion: 'Test an input and follow what moves through the animation',
  refine_transient_path: 'Test a new point to clarify the observed path',
  test_transient_contact: 'Test a point that could bring the moving piece into contact',
  ...regulatedContactStrategies,
} as const;

const graph = compileStrategyGraph({
  id: 'use_observed_motion_to_test_contact', version: 1, order: 'FALLBACK',
  priorities: ['test_transient_contact', 'refine_transient_path', 'observe_transient_motion'],
  strategies: {
    test_transient_contact: [{ fact: 'contact', expected: true, label: 'The measured path and the stationary piece give a current contact projection' }],
    refine_transient_path: [{ fact: 'disclosure', expected: true, label: 'The observed path suggests a different input that could distinguish the remaining possibilities' }],
    observe_transient_motion: [{ fact: 'invitation', expected: true, label: 'A distinct point lies above the gap of one pair of comparable pieces, with lateral controls available' }],
  },
}, ['contact', 'disclosure', 'invitation']);

type State = AnimatedContact & { epoch: number; frameHash: string; evidence: string[]; tried: NativePoint[] };
type FirstContact = { local: State; target: NativePoint; regulated?: never };
type Proposal = NativeProposal & { needId: string } & (FirstContact | { regulated: RegulatedChoice });
const samePoint = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const position = ([x, y]: NativePoint) => `board position (${x}, ${y})`;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.round((l + r) / 2), Math.round((t + b) / 2)];

function measuredTrajectoryApproach(first: NativeRows, frames: readonly NativeRows[], peer: NativeBox, curve: CurveWitness) {
  const [left, top, right, bottom] = peer;
  const target = supportParts(first).find(({ bbox }) => bbox.left === left && bbox.top === top && bbox.right === right && bbox.bottom === bottom);
  if (!target) return undefined;
  const targetPixels = target.pixels as readonly NativePoint[];
  const track = curve.model.track as readonly { pixels: readonly NativePoint[]; value: number;
    bbox: { left: number; top: number; right: number; bottom: number } }[];
  let closest: { frameIndex: number; squaredGap: number; box: NativeBox } | undefined;
  for (const [frameIndex, sample] of track.entries()) {
    const frame = frames[frameIndex];
    if (!frame || !sample.pixels.every(([y, x]) => frame[y]?.[x] === sample.value)) continue;
    let squaredGap = Infinity;
    for (const [y, x] of sample.pixels) for (const [ty, tx] of targetPixels) {
      squaredGap = Math.min(squaredGap, (y - ty) ** 2 + (x - tx) ** 2);
    }
    if (squaredGap < (closest?.squaredGap ?? Infinity)) {
      const { left: l, top: t, right: r, bottom: b } = sample.bbox;
      closest = { frameIndex, squaredGap, box: [l, t, r, b] };
    }
  }
  if (!closest) return undefined;
  const { frameIndex, squaredGap, box } = closest;
  const gap = Number(Math.sqrt(squaredGap).toFixed(1));
  const at = boardPixelLocation(...center(box));
  const observed = gap ? `The closest recorded piece is at ${at}, ${gap} ${gap === 1 ? 'pixel' : 'pixels'} from the target’s earlier pixels. The level stayed the same.`
    : `At ${at}, the recorded piece reaches pixels the target occupied before the command. The level stayed the same and the effect of the contact remains open.`;
  return { reviewEvidence: observed, resolutionFinding: { verdict: 'undecided' as const, observed },
    resolutionAnimation: { frameIndex, bounds: encloseReturnRegions(peer, [box]), comparison: 'tracked_sites' as const,
      focus: [{ label: 'Target before the action', box: peer }, { label: 'Closest recorded part of the trajectory', box }] } };
}

function regulatedExplanation(choice: RegulatedChoice, witness: CurveWitness, observation: NativeObservation) {
  const { strategy, count, projected } = choice;
  const target = position(center(choice.peer));
  const aim = projected ? position(projected) : 'this aim';
  const trial = witness.animatedTrial;
  const lastAim = trial?.aim;
  const earlierImage = lastAim?.count === count && trial?.epoch === observation.level_epoch
    ? `The animation from the aim at ${position(lastAim.point)} showed motion and left contact with the target unverified.` : '';
  const descriptions: Record<RegulatedChoice['strategy'], string> = {
    measure_trajectory_adjustment: `The gauge is filled to ${count} pixels. Test an available input to see whether it changes this setting independently of the pieces.`,
    raise_trajectory_clearance: `${earlierImage || `The current ${count}-pixel setting has yet to yield a verified route to the target.`} This input raised the gauge before, so it can test a higher setting.`,
    test_regulated_contact: `At the current ${count}-pixel setting, the measured path projects a contact with the target at ${target} when aimed at ${aim}.`
      + (choice.avoidedPortals?.length ? ' The projected path stays clear of the visible portals.' : ''),
    verify_relocated_source: `The layout admits more than one candidate source. This aim tests the projection from the piece at ${position(center(choice.source))} toward ${target}.`,
    extend_trajectory_measurement: `This aim at ${aim} may show a longer stretch of the path. SIC can use that stretch to refine the contact prediction.`,
    compare_nearby_trajectory: `The previous aim at this gauge setting did not complete the level. Change the aim to ${aim} while keeping the gauge at ${count} pixels.`,
    prepare_obstacle_clearance: `The previous path ended near an obstacle. The model projects that increasing the gauge lets the same aim clear it.`,
    test_obstacle_clearance: `At ${count} pixels, the model projects that the earlier blocked aim at ${aim} can clear the obstacle and reach the target at ${target}.`,
  };
  const expected = projected
    ? strategy === 'extend_trajectory_measurement' ? 'Follow the object through enough frames to measure a longer path.'
      : `Follow the motion through the animation and check where it ends relative to the target at ${target}.`
    : choice.expectedSign === 1 ? 'Check that the gauge grows while both pieces stay in place.'
      : 'Compare the filled length of the gauge and both pieces’ positions before and after the input.';
  const preceding = strategy === 'test_regulated_contact' && projected
    && witness.attempted.some(shot => {
      const [setting, x, y] = shot.split(',').map(Number);
      return setting === count && Number.isInteger(x) && Number.isInteger(y) && (x !== projected[0] || y !== projected[1]);
    });
  const why = preceding ? `A previous aim at this setting did not complete the level. ${descriptions[strategy]}` : descriptions[strategy];
  const alternatives = [];
  const deferred = choice.deferredAim;
  if (deferred) {
    const reason = deferred.kind === 'unstable'
      ? `The model finds an aim at ${count} pixels, but its check at ${deferred.lowerSetting} pixels finds no contact. SIC seeks a stronger projection before testing it.`
      : deferred.kind === 'already_tried' ? `The model points to ${position(deferred.point)}, which SIC already tried at this setting.`
        : `The current projection offers no supported aim to reach the target at ${count} pixels.`;
    alternatives.push({ id: 'Test a contact at the current setting', applicability: 'applicable', result: 'no_plan', reason });
  }
  if (strategy === 'prepare_obstacle_clearance' && choice.impact) {
    alternatives.push({ id: `Repeat the aim at ${position(choice.impact.point)} now`, applicability: 'applicable', result: 'no_plan',
      reason: `The animation ended at an obstacle at this ${count}-pixel setting. The model still projects a blocked path at the same setting.` });
  }
  if (strategy === 'compare_nearby_trajectory' && witness.unconfirmedAim) {
    alternatives.push({ id: `Repeat the earlier aim at ${position(witness.unconfirmedAim.point)}`, applicability: 'applicable', result: 'lower_priority',
      reason: 'That aim did not complete the level. Keeping the setting and changing the aim tests a different trajectory.' });
  }
  if (witness.epoch === observation.level_epoch) {
    for (const [input, { delta }] of Object.entries(witness.controls)) {
      if (!delta || input === choice.action.action_ref || !observation.available_action_refs.includes(input) || !publicActionLabels[input]) continue;
      const measured = `Earlier in this level, this control ${delta > 0 ? 'raised' : 'lowered'} the setting by ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'pixel' : 'pixels'}.`;
      const comparison = choice.shot ? 'The selected aim tests the trajectory at the current setting.'
        : delta < 0 ? 'The current decision needs to measure an increase or test a higher setting.'
          : 'This provides another measured way to change the setting.';
      alternatives.push({ id: publicActionLabels[input], applicability: 'applicable', result: 'lower_priority', reason: `${measured} ${comparison}` });
    }
  }
  return { why, expected, alternatives };
}

function observeWinningContact(first: NativeRows, frames: readonly NativeRows[], source: NativeBox | null, peer: NativeBox | null,
  curve: CurveWitness | null) {
  const sample = curve?.model.track?.[0];
  if (!source || !peer || !sample || frames.length < 4 || frames.length > 190) return undefined;
  const previous = supportParts(first), oldIds = new Set(previous.map(part => part.component_id));
  const intendedTarget = previous.find(({ bbox }) => bbox.left === peer[0] && bbox.top === peer[1] && bbox.right === peer[2] && bbox.bottom === peer[3]);
  if (!intendedTarget) return undefined;
  const limit = Math.max(source[2] - source[0] + 1, source[3] - source[1] + 1) + 1;
  const [sx, sy] = center(source), targetPixels = new Set(intendedTarget.pixels.map((p: readonly number[]) => p.join(',')));
  let anchor: NativePoint = [sx, sy];
  const observedPositions = new Set<string>();
  for (const [index, frame] of frames.entries()) {
    const near = supportParts(frame).filter(part => part.value === sample.value && part.area >= sample.area / 2
      && part.area <= sample.area * 2 && !part.touches_frame_boundary && !oldIds.has(part.component_id))
      .map(part => {
        const { left, top, right, bottom } = part.bbox;
        const point = center([left, top, right, bottom]);
        const distance = index === 0 ? Math.max(0, source[0] - right, left - source[2]) + Math.max(0, source[1] - bottom, top - source[3])
          : Math.abs(point[0] - anchor[0]) + Math.abs(point[1] - anchor[1]);
        return { part, point, distance };
      }).sort((a, b) => a.distance - b.distance);
    const candidate = near[0];
    if (!candidate || candidate.distance > (index === 0 ? Math.floor(limit / 2) : limit)
      || near[1]?.distance === candidate.distance) return undefined;
    anchor = candidate.point;
    observedPositions.add(anchor.join(','));
    if (observedPositions.size < 4 || !candidate.part.pixels.some((pixel: readonly number[]) => targetPixels.has(pixel.join(',')))) continue;
    const { left, top, right, bottom } = candidate.part.bbox;
    const bounds: NativeBox = [Math.min(left, peer[0]), Math.min(top, peer[1]), Math.max(right, peer[2]), Math.max(bottom, peer[3])];
    let stable = 0, anchors = 0;
    for (const [y, row] of first.entries()) for (const [x, ink] of row.entries()) {
      if (x >= bounds[0] && x <= bounds[2] && y >= bounds[1] && y <= bounds[3]) continue;
      anchors++;
      if (frame[y]?.[x] === ink) stable++;
    }
    if (anchors === 0 || stable < anchors * 0.9) continue;
    const proof = observedCompletionFrame(frames, bounds, current => current === frames[index]);
    if (proof) return { resolutionCompletion: proof,
      reviewEvidence: 'The animation follows the moving object from its source to pixels of the stationary target.' };
  }
  return undefined;
}
function uniquePairBelowAim(entities: readonly NativeEntity[], [x, y]: NativePoint): readonly [NativeBox, NativeBox] | null {
  const compact = entities.flatMap(({ bbox, area }) => {
    const [l, t, r, b] = bbox;
    const width = r - l + 1, height = b - t + 1;
    return Math.min(width, height) >= 3 && Math.max(width, height) <= 2 * Math.min(width, height)
      && area >= width * height / 2 ? [{ area, extent: Math.max(width, height), l, t, r, bbox }] : [];
  });
  // Retain the exact pair already admitted by the existing uniqueness guard.
  const pairs = compact.flatMap((a, i) => compact.slice(i + 1).filter(b => Math.abs(a.area - b.area) <= Math.max(a.extent, b.extent)
    && y < Math.min(a.t, b.t) && (a.r < x && x < b.l || b.r < x && x < a.l))
    .map(b => [a.bbox, b.bbox] as const));
  return pairs.length === 1 ? pairs[0]! : null;
}

async function regulatedProposal(observation: NativeObservation, rows: NativeRows, choice: RegulatedChoice, witness: CurveWitness,
  family: string): Promise<Proposal | null> {
  const ref = observation.observation_ref, parent = 'G_official_completion';
  const label = choice.avoidedPortals && choice.shot ? 'Test an arc that reaches the target while avoiding the perpendicular portals'
    : regulatedContactStrategies[choice.strategy];
  const action = choice.action, actions = [action];
  const evidence: [string, ...string[]] = [ref, ...choice.evidence.filter(value => value !== ref)];
  const pointBinding = choice.projected && await ObservedInputDomain.makeLocusWitness(observation, rows, choice.projected, { reason: label, evidence });
  if (choice.projected && !pointBinding) return null;
  const objective = { kind: 'adapt_observed_motion_to_current_clearance', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['adjustable_magnitude', 'moving_piece', 'stationary_piece'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_regulated_trajectory' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const id = 'animation-contact:' + need.id;
  const rationale = regulatedContactChoiceRationale(choice, witness, observation, evidence);
  return { status: 'proposed', kind: family, regulated: choice, actions, needId: need.id,
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    steps: [{ action, ...(pointBinding ? { point_binding: pointBinding } : {}), expected_after: null,
      resolutionExplanation: { ...regulatedExplanation(choice, witness, observation),
        ...(rationale ? { choice: rationale } : {}) } }],
    sicSituationCard: { strategy: choice.strategy, need: 'Find a trajectory that reaches the stationary piece',
      situation: label, evidence, agenda: [], mode: choice.shot && !['extend_trajectory_measurement', 'compare_nearby_trajectory'].includes(choice.strategy) ? 'solving' : 'exploration',
      source: choice.source, peer: choice.peer, meter: choice.meter, point: choice.projected ? [...choice.projected, ...choice.projected] : null,
      ...(choice.avoidedPortals ? { avoidedPortals: choice.avoidedPortals } : {}),
      ...(choice.sourceCandidate ? { sourceCandidate: true } : {}),
      ...(choice.impact ? { obstacle: choice.impact.obstacle } : {}) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy: choice.strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
      preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
}

export function createSicAnimationContact(family = animationContactId, transferObservedContact = false): NativeFamily<Proposal> {
  const learns = family === learnAnimationContactId;
  let state: State | null = null;
  let curve: CurveWitness | null = null;
  return {
    id: family,
    observePublicOutcome(before, after, command, first, second, frames = []) {
      if (!learns || !transferObservedContact) return;
      if (!curve || curve.epoch === before.level_epoch && !curve.boundary) {
        curve = learnCurveWitness(before, after, command, first, second, frames, curve) ?? curve;
      }
      if (curve && after.levels_completed > before.levels_completed) {
        curve = { ...curve, epoch: after.level_epoch, boundary: after.observation_ref, attempted: [] };
      }
    },
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      const current = !learns && mayRegulateContact(curve, observation);
      if ((group === observedMechanicsGroup) !== current) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      if ((!learns || transferObservedContact) && curve && mayRegulateContact(curve, observation)) {
        const choice = chooseRegulatedContact(curve, observation, rows, transferObservedContact, execution?.regulatedTrialRef);
        return choice ? regulatedProposal(observation, rows, choice, curve, family) : null;
      }
      const previous = state?.epoch === observation.level_epoch ? state : null;
      const receipt = learns && previous?.evidence.at(-1) !== observation.observation_ref ? execution?.readAnimatedContact?.() : null;
      const prior: State | null = receipt?.afterRef === observation.observation_ref && receipt.levelEpoch === observation.level_epoch
        ? { epoch: observation.level_epoch, frameHash: observation.frame_hash, evidence: [receipt.beforeRef, receipt.afterRef],
          tried: (previous?.tried ?? []).some(point => samePoint(point, receipt.point)) ? previous!.tried : [...(previous?.tried ?? []), receipt.point],
          contact: receipt.contact, disclosure: receipt.disclosure, source: receipt.source, peer: receipt.peer, frames: receipt.frames }
        : previous;
      if (learns && !prior) return null;
      if (prior && (observation.frame_hash !== prior.frameHash || prior.tried.length >= 8)) return null;
      const local = prior ?? { epoch: observation.level_epoch, frameHash: observation.frame_hash,
        evidence: [], tried: [], contact: null, disclosure: null, source: null, peer: null, frames: 0 };
      const fresh = (candidate: NativePoint | null) => candidate && !local.tried.some(point => samePoint(candidate, point)) ? candidate : null;
      const contact = fresh(local.contact), disclosure = fresh(local.disclosure);
      const canCompareLaterally = ['ACTION3', 'ACTION4'].every(input => observation.available_action_refs.includes(input));
      const offer = !prior && canCompareLaterally ? animatedCrossInvitation(observation) : null;
      const point: NativePoint | null = offer ? [offer.point.x, offer.point.y] : null;
      const invitationPair = point && uniquePairBelowAim(observation.entities, point);
      const invitation = invitationPair ? point : null;
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const { selected, entries } = resolveStrategyGraph({
        graph, mode: 'active',
        facts: { contact: { value: !!contact, evidence }, disclosure: { value: !!disclosure, evidence }, invitation: { value: !!invitation, evidence } },
        planners: { test_transient_contact: () => contact, refine_transient_path: () => disclosure, observe_transient_motion: () => invitation },
      });
      if (!selected) return null;
      const strategy = selected.id, target = selected.plan, label = animationContactStrategies[strategy], parent = 'G_official_completion';
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, target, { reason: label, evidence });
      if (!pointBinding) return null;
      const action = { action_ref: 'ACTION6', data: { x: target[0], y: target[1] } }, actions = [action];
      const objective = { kind: 'use_observed_motion_to_test_contact', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['point_control', 'moving_piece', 'stationary_piece'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_testing_projected_contact' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'animation-contact:' + need.id;
      const explanation = strategy === 'test_transient_contact'
        ? { why: `The earlier animation supplied a path from the source toward the stationary piece. It projects that aiming at ${position(target)} could reach it.`,
          expected: 'Check where the moving object ends relative to the stationary piece.' }
        : strategy === 'refine_transient_path'
          ? { why: 'The first path reveals how the object starts moving. A different aim can clarify how far the path extends.',
            expected: 'Compare the length and end of this path with the earlier animation.' }
          : { why: 'This visible point is above the gap between a single pair of comparable pieces. Test whether it controls motion between them.',
            expected: 'Look for a moving object and track where it starts and ends in the animation.' };
      const rationale = animationContactChoiceRationale({ strategy, point: target, source: local.source,
        peer: local.peer, measuredFrameCount: local.frames, tried: local.tried,
        ...(invitationPair ? { invitationPair } : {}) }, evidence);
      return { status: 'proposed', kind: family, local, target, actions, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, point_binding: pointBinding, expected_after: null,
          resolutionExplanation: { ...explanation, ...(rationale ? { choice: rationale } : {}) } }],
        sicSituationCard: { strategy, need: 'Find whether the moving piece can reach a stationary piece', situation: label, evidence, agenda: entries,
          mode: strategy === 'test_transient_contact' ? 'solving' : 'exploration',
          point: [...target, ...target], source: local.source, peer: local.peer, measuredFrameCount: local.frames },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_animation_experiment_bound' : 'animation_experiment_context_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.regulated) {
        if (proposal.regulated.strategy === 'extend_trajectory_measurement') {
          return { matched: null, seal_prefix: true, reason: 'remeasure_trajectory_from_ordered_frames' };
        }
        if (proposal.regulated.shot) return { matched: false, seal_prefix: true, reason: 'projected_trajectory_did_not_complete_contact' };
        const delta = measureRegulatedAdjustment(proposal.regulated, first, second);
        const matched = delta !== null && delta !== 0
          && (proposal.regulated.expectedSign === null || Math.sign(delta) === proposal.regulated.expectedSign);
        const count = proposal.regulated.count;
        const observed = delta === null ? 'The return did not isolate a change to the same gauge and stationary pieces.'
          : delta === 0 ? `The gauge stayed at ${count} pixels and both pieces stayed in place.`
            : `The gauge changed from ${count} to ${count + delta} pixels while both pieces stayed in place.`;
        return { matched, seal_prefix: true, reason: matched ? 'magnitude_adjustment_observed' : 'magnitude_adjustment_unconfirmed', observed };
      }
      return { matched: null, seal_prefix: true, reason: 'inspect_ordered_return_before_next_aim' };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      const scored = after.levels_completed > before.levels_completed;
      const bounds = proposal.regulated ?? proposal.local;
      const completion = scored ? observeWinningContact(first, frames, bounds.source, bounds.peer, curve) : undefined;
      if (proposal.regulated && curve) {
        const old = curve;
        curve = retainRegulatedReturn(curve, proposal.regulated, before, after, first, second, frames, transferObservedContact);
        const impact = curve.impact?.evidence === after.observation_ref ? curve.impact : null;
        const approach = !scored && proposal.regulated.shot && !impact && curve.model !== old.model
          ? measuredTrajectoryApproach(first, frames, proposal.regulated.peer, curve) : undefined;
        if (approach) return { events: [], ...approach };
        const reviewEvidence = !scored && proposal.regulated.shot
          ? impact ? `The recorded path ended by the obstacle at ${position(center(impact.obstacle))}. The game stayed on this level.`
            : curve.model !== old.model ? `The animation gave ${curve.model.track.length} track positions. This shot did not advance the level.`
              : curve.animatedTrial?.ref === after.observation_ref ? 'The animation showed motion. The return did not verify the projected contact.' : undefined
          : undefined;
        return { events: [], ...(reviewEvidence ? { reviewEvidence } : {}), ...completion };
      }
      if (!curve || transferObservedContact && !curve.boundary && curve.epoch === before.level_epoch) {
        if (!learns || transferObservedContact) curve = learnCurveWitness(before, after, command, first, second, frames, curve) ?? curve;
      }
      if (curve && after.levels_completed > before.levels_completed) {
        curve = { ...curve, epoch: after.level_epoch, boundary: after.observation_ref, attempted: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      if (proposal.regulated) return { events: [], ...completion };
      const { local, target } = proposal;
      const measured = measureAnimatedContact(first, second, frames, command);
      state = { ...local, ...measured, frameHash: after.frame_hash, tried: [...local.tried, target],
        evidence: [...local.evidence.slice(-4), before.observation_ref, after.observation_ref] };
      const reviewEvidence = measured.source && measured.peer
        ? `The animation traced motion from ${position(center(measured.source))} toward a stationary piece at ${position(center(measured.peer))}.`
          + (measured.contact ? ' Those observations support a new contact test.' : '')
        : undefined;
      return { events: [], ...(reviewEvidence ? { reviewEvidence } : {}), ...completion };
    },
    state: () => ({ state, ...(curve ? { curve } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      curve = structuredClone((value.curve as CurveWitness | undefined) ?? null);
    },
  };
}
