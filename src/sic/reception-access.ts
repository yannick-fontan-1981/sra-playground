import { measureReceptionService, receptionServiceCarriers, receptionServicePath } from '../logos-engine/v6-reception-service-observation.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { sicNeedId } from './need-identity.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { motionIntoFootprint } from './observed-translation.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { supportChoiceRationale } from './choice-reception-access-rationale.ts';
import { chooseReceptionActivation, crossingRestoredStart, recordReceptionActivation, startReceptionActivation,
  type ReceptionActivation, type ReceptionActivationStep, type ReceptionMemory } from './reception-activation.ts';
import { chooseReceptionSequence, receptionBadgesAtReturn, receptionSequenceReturn, recordReceptionSequence, startReceptionSequence,
  type ReceptionSequence, type ReceptionSequenceStep } from './reception-sequence.ts';

export const receptionAccessId = 'sic_reception_access';
export const learnReceptionAccessId = 'sic_learn_reception_access';
export const receptionAccessStrategies = navigationPrimitives;
type Scene = { box: NativeBox; pitch: number; background: number; cells: NativePoint[]; target: { anchor: NativePoint; color: number };
  support_candidates: { anchor: NativePoint }[]; counterparts: { request_shape: string; request_bbox: NativeBox; body_bbox: NativeBox }[] };
type State = { epoch: number; count: number; scene: Scene; controls: Record<string, NativePoint>; trials: string[]; waits: number;
  last: { action: string; from: NativePoint | null } | null; evidence: string[]; stopped: boolean };
type Choice = { action: string; expected: NativePoint | null };
type Leg = { action_ref: string; from: NativePoint; to: NativePoint };
type ReceptionProposal = NativeProposal & { local: State; choice: Choice; attempt: string; from: NativePoint | null; wait: boolean; needId: string;
  route?: readonly Leg[] };
type ActivationProposal = NativeProposal & { activation: ReceptionActivation; step: ReceptionActivationStep; needId: string };
type SequenceProposal = NativeProposal & { sequence: ReceptionSequence; step: ReceptionSequenceStep; needId: string };
type Proposal = ReceptionProposal | ActivationProposal | SequenceProposal;
const isActivation = (proposal: Proposal): proposal is ActivationProposal => 'activation' in proposal;
const isSequence = (proposal: Proposal): proposal is SequenceProposal => 'sequence' in proposal;
const hints: Readonly<Record<string, NativePoint>> = { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] };
const opposite: Readonly<Record<string, string>> = { ACTION1: 'ACTION2', ACTION2: 'ACTION1', ACTION3: 'ACTION4', ACTION4: 'ACTION3' };
const equal = (a: NativePoint | null, b: NativePoint | null) => a === b || !!a && !!b && a[0] === b[0] && a[1] === b[1];
const box = ([x, y]: NativePoint, pitch: number): NativeBox => [x, y, x + pitch - 1, y + pitch - 1];
const distance = ([x, y]: NativePoint, [a, b]: NativePoint) => Math.abs(x - a) + Math.abs(y - b);
const where = ([x, y]: NativePoint) => `(${x}, ${y})`;
const inside = ([l, t, r, b]: NativeBox, [a, c, d, e]: NativeBox) => l <= a && t <= c && d <= r && e <= b;

function onSupport(rows: NativeRows, layout: { pitch: number; cells: NativePoint[]; background: number }, support: NativePoint) {
  return layout.cells.every(([x, y]) => x >= 0 && y >= 0 && rows[y + layout.pitch - 1]?.[x + layout.pitch - 1] !== undefined)
    && receptionServiceCarriers(rows, layout).some(body => equal(body.anchor, support));
}

function oldReceptionFrames(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
  frames: readonly NativeRows[], board: NativeBox) {
  const [l, t, r, b] = board;
  const visible = new Set(publicCompletionFrames(before, after, second, frames));
  return frames.map(frame => visible.has(frame) && ([[l, t], [r, t], [l, b], [r, b]] as const)
    .every(([x, y]) => frame[y]?.[x] !== undefined && frame[y]![x] === first[y]?.[x]) ? frame : []);
}

function reviewHeldReception(local: ReceptionActivation, step: ReceptionActivationStep, rows: NativeRows, frames: readonly NativeRows[]) {
  if (step.stage !== 'hold' || !onSupport(rows, local.layout, step.target)) return undefined;
  const { requests, pitch } = local.layout;
  const request = requests.length === 1 ? requests[0] : undefined;
  const support = box(step.target, pitch);
  const measured = request ? measureReceptionService(rows) as Scene | null : null;
  const counterparts = measured?.counterparts.filter(body => body.request_bbox.every((value, i) => value === request![i])) ?? [];
  const peer = counterparts.length === 1 ? counterparts[0]!.body_bbox : undefined;
  const presentAtSupport = peer && inside(support, peer);
  const reviewEvidence = peer ? presentAtSupport
    ? `The shape matching the request is visible on the landing site at ${boardPixelLocation(...step.target)}.`
    : `The shape matching the request is visible at ${boardPixelLocation(peer[0], peer[1])}, away from the landing site.`
    : 'The arrival of the piece shown in the request remains unverified in this return.';
  const focus = [{ label: 'Landing site with the controlled piece', box: support },
    ...(request ? [{ label: 'Visible request', box: request }] : []),
    ...(peer ? [{ label: 'Shape matching the request', box: peer }] : [])];
  const resolutionAnimation = observedTrackedRegions(frames, rows, focus);
  return { reviewEvidence, ...(presentAtSupport ? {} : {
    resolutionFinding: { verdict: 'undecided' as const,
      observed: `The controlled piece stayed at ${boardPixelLocation(...step.target)}. ${reviewEvidence}` },
  }), ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

function receptionArrival(first: NativeRows, frames: readonly NativeRows[], layout: { pitch: number; cells: NativePoint[]; background: number },
  support: NativePoint, requestBox: NativeBox, requestShape?: string) {
  const targetBox = box(support, layout.pitch), bounds = encloseReturnRegions(targetBox, [requestBox]);
  const occupies = (frame: NativeRows) => onSupport(frame, layout, support);
  const resolutionCompletion = observedCompletionFrame(frames, bounds, frame => {
    if (!occupies(frame)) return false;
    const measured = measureReceptionService(frame) as Scene | null;
    return !!measured?.counterparts.some(body => (requestShape === undefined || body.request_shape === requestShape)
      && body.request_bbox.every((value, i) => value === requestBox[i]) && inside(targetBox, body.body_bbox));
  });
  if (resolutionCompletion) return { resolutionCompletion,
    reviewEvidence: 'The winning animation shows the controlled piece and the shape matching the request together at the marked support.' };
  const original = geometricComponents(first).find(part => part.bbox.every((coordinate, i) => coordinate === requestBox[i]));
  if (original) {
    const showsRequestAtSupport = (rows: NativeRows) => geometricComponents(rows).some(part => inside(targetBox, part.bbox)
      && part.normalized.length === original.normalized.length
      && part.normalized.every((point, i) => equal(point, original.normalized[i]!)));
    const appears = !showsRequestAtSupport(first), held = occupies(first);
    const displayedChange = observedCompletionFrame(frames, bounds, frame => {
      const [left, top] = requestBox;
      return original.mask.every(([x, y]) => frame[top + y]?.[left + x] !== first[top + y]?.[left + x])
        && (held || appears && showsRequestAtSupport(frame));
    });
    if (displayedChange) {
      const located = appears && showsRequestAtSupport(frames[displayedChange.frameIndex]!);
      return { resolutionCompletion: displayedChange,
        reviewEvidence: located ? 'The shape from the request appears on the marked support as the request display changes.'
          : 'The controlled piece is on the marked support before the last command. In the winning animation, the visible request changes.' };
    }
  }
  const arrival = observedCompletionFrame(frames, bounds, occupies);
  return arrival?.frameIndex != null ? { resolutionAnimation: { frameIndex: arrival.frameIndex, bounds },
    reviewEvidence: 'The controlled piece is visible on the marked support during the winning animation. The exact reception condition remains open.' } : undefined;
}

function carrier(rows: NativeRows, scene: Scene): NativePoint | null {
  const bodies = receptionServiceCarriers(rows, scene);
  return bodies.length === 1 ? bodies[0]!.anchor as NativePoint : null;
}

function admitsLanding(rows: NativeRows, scene: Scene, to: NativePoint): boolean {
  if (equal(to, scene.target.anchor)) return true;
  if (!scene.cells.some(cell => equal(cell, to)) || scene.support_candidates.some(support => equal(support.anchor, to))) return false;
  const [x, y] = to;
  let floor = 0;
  for (let dy = 0; dy < scene.pitch; dy++) for (let dx = 0; dx < scene.pitch; dx++) {
    if (rows[y + dy]?.[x + dx] === scene.background) floor++;
  }
  return floor >= Math.floor(scene.pitch ** 2 / 2);
}

export function createSicReceptionAccess(family = receptionAccessId): NativeFamily<Proposal> {
  let state: State | null = null;
  let remembered: (ReceptionMemory & { epoch: number }) | null = null;
  let activation: ReceptionActivation | null = null;
  let sequence: ReceptionSequence | null = null;

  function offerSequence(local: ReceptionSequence, step: ReceptionSequenceStep, ref: string,
    mode: Parameters<typeof resolveNavigationPrimitives>[0]['mode']): SequenceProposal | null {
    const parent = 'G_official_completion';
    const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(item => item !== ref)];
    const input = { input: step.input, expected: step.to, evidence };
    const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence, probe: null,
      interaction: step.hold ? input : null, access: step.hold ? null : input });
    if (!selected) return null;
    const situation = step.hold ? 'Hold the controlled piece at the support until a request badge changes'
      : local.receipts.length ? 'Keep the observed receipt and travel to another support'
        : 'Approach an active support for one of the outstanding requests';
    const goal = { kind: 'serve_separate_reception_requests', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['visible_requests', 'carrier', 'active_supports'], parentObjective: parent,
      satisfactionContract: 'observe_each_request_and_official_completion' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
    const id = family + ':' + need.id, pitch = local.layout.pitch;
    const action = { action_ref: step.input, data: {} }, actions = [action];
    const remainingRequests = local.badges.length - local.receipts.length;
    const requests = `${remainingRequests} ${remainingRequests === 1 ? 'request still lacks' : 'requests still lack'} a recorded badge change.`;
    const activeSupport = `the active support at ${boardPixelLocation(...step.support)}`;
    const waitingOnRoute = equal(local.at, step.to);
    const retainedReturn = local.receipts.length ? ' The earlier badge changes should stay visible.' : '';
    const explanation = step.hold ? {
      why: `${requests} The controlled piece is already on ${activeSupport}. This input should keep it there so SIC can check for a badge change.`,
      expected: `The piece should stay at ${boardPixelLocation(...step.to)}. Look for a badge to change while it occupies the support.${retainedReturn}`,
    } : {
      why: `${requests} The shortest route SIC found to ${activeSupport}, which has no recorded receipt, takes ${step.distance === 1 ? 'one command' : `${step.distance} commands`}. ${waitingOnRoute
        ? 'Its first command keeps the piece in place for this turn.' : 'Reaching that support lets SIC test which badge changes there.'}`,
      expected: `The controlled piece should ${waitingOnRoute ? 'stay at' : 'reach'} ${boardPixelLocation(...step.to)}.${retainedReturn}`,
    };
    const reset = local.lastReset?.ref === ref ? local.lastReset : undefined;
    // The route search rejects a landing at a specific turn, not the whole site.
    // Holding bypasses that search. Do not carry exclusions beyond this route.
    const excluded = step.hold ? [] : (local.crossingEvidence ?? []).filter(item =>
      item.tick > local.tick && item.tick <= local.tick + step.distance
      && local.failures.includes(item.tick + '/' + item.site.join(',')));
    const pendingRequests = local.badges.filter((_, index) => !local.receipts.some(r => r.badge === index)).map(badge => badge.box);
    const active = local.layout.support_candidates.find(s => equal(s.anchor, step.support));
    const revision = reset ? { observationRef: reset.ref,
      explanation: `The previous crossing returned to the starting scene. The new route excludes the projected square at ${boardPixelLocation(...reset.excluded)} on turn ${reset.turn}.` } : undefined;
    return { status: 'proposed', kind: family, sequence: local, step, needId: need.id, actions,
      binding: { observation_ref: ref, level_epoch: local.epoch }, steps: [{ action, expected_after: step.to,
        resolutionExplanation: { ...explanation, ...(revision ? { revision } : {}),
          choice: supportChoiceRationale({ kind: 'sequence', command: step.input, from: local.at, target: step.support,
            to: step.to, stage: step.hold ? 'hold' : 'route', remainingRequests, receipts: local.receipts.length,
            receiptRequests: local.receipts.map(receipt => local.badges[receipt.badge]!.box), pendingRequests,
            ...(!local.visible ? { projectedOrigin: true } : {}),
            ...(active ? { activeColor: active.color } : {}),
            ...(excluded.length ? { timing: { tick: local.tick, activation: 0,
              excluded: excluded.map(item => ({ tick: item.tick, site: item.site, evidence: item.ref })) } } : {}),
            ...(!step.hold ? { distance: step.distance } : {}),
            ...(reset ? { failure: { evidence: reset.ref, site: reset.excluded, turn: reset.turn } } : {}) },
          [...new Set([...evidence, ...excluded.map(item => item.ref)])]) } }],
      sicSituationCard: { strategy: selected.id, need: 'Serve the remaining reception requests', mode, triggerCard: card,
        situation, agenda: entries, evidence, actor: local.visible ? box(local.at, pitch) : null,
        target: box(step.support, pitch), next: box(step.to, pitch),
        requests: local.badges.map((badge, index) => ({ box: badge.box,
          status: local.receipts.some(receipt => receipt.badge === index && receipt.confirmed) ? 'confirmed'
            : local.receipts.some(receipt => receipt.badge === index) ? 'observed' : 'pending' })) },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy: selected.id, objective: { id, label: situation, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  function offerActivation(observation: Parameters<NativeFamily['propose']>[0], rows: NativeRows, keys: string[],
    remaining: number, mode: Parameters<typeof resolveNavigationPrimitives>[0]['mode']): ActivationProposal | null {
    if (remembered?.epoch !== observation.level_epoch) return null;
    const local = activation?.epoch === observation.level_epoch ? activation
      : startReceptionActivation(rows, observation.level_epoch, observation.frame_hash, remembered);
    if (!local) return null;
    const step = chooseReceptionActivation(local, rows, remembered, keys, remaining);
    if (!step) return null;
    // The retained ink identifies the initial carrier. Its visible corner
    // color can change on a support; narration must use the current match.
    const carriers = receptionServiceCarriers(rows, local.layout);
    const currentCarrier = local.visible && carriers.length === 1 && equal(carriers[0]!.anchor, local.at)
      ? carriers[0] : undefined;
    const ref = observation.observation_ref, parent = 'G_official_completion';
    const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(item => item !== ref)];
    const input = { input: step.input, expected: step.to, evidence };
    const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence,
      probe: step.stage === 'contact' ? input : null, interaction: step.stage === 'hold' ? input : null,
      access: step.stage === 'approach' || step.stage === 'route' ? input : null });
    if (!selected) return null;
    const situation = {
      approach: 'Approach the enclosed mark to test how a landing site becomes available',
      contact: 'Test whether the mark moves or a landing site changes color',
      route: local.failures.length ? 'Reach the activated support at a different time after the crossing failed'
        : 'Reach the support whose marking changed after contact',
      hold: 'Keep the controlled piece at the marked landing site to test a meeting',
    }[step.stage];
    const objective = { kind: local.target ? 'reach_activated_reception' : 'activate_reception_by_contact', scope: ref.split(':revision:', 1)[0]!,
      subjects: [local.requests ? 'visible_requests' : 'visible_request', 'contact_device', 'reception_support'], parentObjective: parent,
      satisfactionContract: 'official_progress_after_activation_and_reception' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = 'reception-activation:' + need.id;
    const command = { action_ref: step.input, data: {} }, actions = [command], pitch = local.layout.pitch;
    const failure = local.failures.at(-1);
    const sequenceReset = sequence?.epoch === observation.level_epoch && sequence.lastReset?.ref === ref
      && sequence.inactiveEntry?.hash === observation.frame_hash ? sequence.lastReset : undefined;
    const comingBack = step.stage === 'approach' || step.stage === 'contact';
    const palette = observation.palette ?? [];
    const activeColor = colorName(remembered.supportInk, palette);
    const inactiveColor = colorName(local.inactiveInk, palette);
    const targetPosition = boardPixelLocation(...step.target);
    const activationSource = local.activation > 0 && local.activationWitness && equal(local.activationWitness.target, local.target)
      ? local.activationWitness.observationRef : undefined;
    const primaryEvidence = (!comingBack ? activationSource : undefined) ?? remembered.evidence.at(-1);
    // Holding returns before the route search, so its earlier exclusions are
    // not a reason for this command. Retain only constraints actually consulted.
    const excluded = (step.stage === 'hold' ? [] : local.failures.filter(item => item.activation === local.activation)).map(item => ({
      tick: item.tick, site: item.site.split(',').map(Number) as [number, number], ...(item.observationRef ? { evidence: item.observationRef } : {}),
    }));
    const focus = [
      ...(local.visible ? [{ label: 'Controlled piece', box: box(local.at, pitch) }] : []),
      { label: comingBack ? 'Enclosed mark to contact' : `Landing site with the ${activeColor} marking`, box: box(step.target, pitch) },
      ...(comingBack ? [{ label: `Example of a candidate site, initially ${inactiveColor}`, box: local.layout.support_candidates[0]!.bbox }] : []),
    ];
    const explanation = {
      why: {
        approach: `The candidate landing sites started ${inactiveColor}. The earlier successful site was ${activeColor}. SIC approaches the enclosed mark at ${targetPosition} to test whether contact changes that cue.`,
        contact: `The enclosed mark at ${targetPosition} is one move away. Contact tests whether the mark shifts or a landing site takes on the ${activeColor} marking from the earlier success.`,
        route: `The landing site at ${targetPosition} ${activationSource ? 'took on' : 'now shows'} the ${activeColor} marking of the earlier successful site. Reaching it tests whether it can receive the moving piece.`,
        hold: `The controlled piece is at the ${activeColor} landing site at ${targetPosition}. Holding position lets SIC check whether the moving piece arrives there.`,
      }[step.stage],
      expected: {
        approach: 'Check whether the controlled piece moves one square closer to the enclosed mark.',
        contact: `Look for the mark to move or a landing site to change to ${activeColor}.`,
        route: 'Check the next square on the route to the landing site. Watch for a return to the starting board.',
        hold: 'Check whether the controlled piece stays at the landing site while the other piece approaches.',
      }[step.stage],
      ...(primaryEvidence ? { primaryEvidence } : {}),
      boardFocus: focus,
      ...(step.stage === 'contact' ? { retainDecisionBoard: true } : {}),
      ...(failure?.observationRef && comingBack ? { revision: {
        observationRef: failure.observationRef,
        explanation: 'The crossing returned the board to its starting arrangement. The landing site lost the marking linked to the earlier success, so SIC returns to the enclosed mark to test activation again.',
        openQuestion: 'The return alone leaves open whether the route or the timing caused the failed crossing.',
      } } : {}),
    };
    return { status: 'proposed', kind: family, actions, activation: local, step, needId: need.id,
      steps: [{ action: command, expected_after: step.to, resolutionExplanation: { ...explanation,
        choice: supportChoiceRationale({ kind: 'activation', command: step.input, from: local.visible ? local.at : null,
          target: step.target, to: step.to, stage: step.stage, controls: remembered.controls,
          ...(currentCarrier ? { controlledInk: currentCarrier.color } : {}),
          timing: { tick: local.tick, activation: local.activation, excluded },
          activeColor: remembered.supportInk, inactiveColor: local.inactiveInk,
          ...(activationSource ? { activationEvidence: activationSource } : {}),
          ...(sequenceReset && comingBack ? { failure: { evidence: sequenceReset.ref, site: sequenceReset.excluded, turn: sequenceReset.turn },
            clearedRequests: sequenceReset.clearedRequests } : failure?.observationRef && comingBack ? { failure: { evidence: failure.observationRef, site: failure.site, turn: failure.tick } } : {}) },
        [...new Set([...evidence, ...(activationSource ? [activationSource] : []), ...(primaryEvidence ? [primaryEvidence] : []),
          ...excluded.flatMap(item => item.evidence ? [item.evidence] : [])])]) } }],
      binding: { observation_ref: ref, level_epoch: observation.level_epoch },
      sicSituationCard: { strategy: selected.id, need: local.requests ? 'Activate a support for each visible request'
        : 'Make a support available for the visible request', mode,
        triggerCard: card, situation, agenda: entries, evidence, actor: local.visible ? box(local.at, pitch) : null,
        target: local.target ? box(local.target, pitch) : null, device: local.device ? box(local.device, pitch) : null,
        next: box(step.to, pitch), ...(local.requests ? { requests: local.requests.map(box => ({ box, status: 'pending' })) }
          : { request: local.layout.requests[0] }) },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy: selected.id, objective: { id, label: situation, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }

  return {
    id: family,
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedPressureRecoveryGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (remembered?.epoch !== observation.level_epoch || !remembered.evidence.length) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      if (!proposal) return null;
      if (isActivation(proposal) || isSequence(proposal)) {
        const local = isActivation(proposal) ? proposal.activation : proposal.sequence;
        // A contact return, including a restored start, keeps its measured
        // preparation ahead of unrelated trials only while that return is current.
        if (local.evidence.at(-1) !== observation.observation_ref) return null;
        const actors = receptionServiceCarriers(rows, local.layout);
        if (local.visible ? actors.length !== 1 || !equal(actors[0]!.anchor, local.at)
          : actors.length !== 0) return null;
        return proposal;
      }
      return proposal.from && proposal.local.evidence.length && proposal.local.controls[proposal.choice.action]
        ? proposal : null;
    },
    propose(observation, rows, _inputs, remaining, execution) {
      const keys = observation.available_action_refs.filter(action => hints[action]);
      if (remaining < 1 || keys.length < 2 || observation.available_action_refs.includes('ACTION6')) return null;
      const mode = execution?.reasoningMode ?? 'exploration';
      if (family === receptionAccessId && remembered?.epoch === observation.level_epoch
        && (activation?.epoch !== observation.level_epoch || activation.ready)) {
        const local = sequence?.epoch === observation.level_epoch ? sequence
          : startReceptionSequence(rows, observation.level_epoch, observation.frame_hash, remembered);
        if (local) {
          const step = chooseReceptionSequence(local, remembered, keys, remaining);
          return step ? offerSequence(local, step, observation.observation_ref, mode) : null;
        }
      }
      if (activation?.epoch === observation.level_epoch) return offerActivation(observation, rows, keys, remaining, mode);
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped || (prior?.count ?? 0) >= 48) return null;
      const scene = measureReceptionService(rows, prior?.scene ?? null) as Scene | null;
      if (!scene || scene.counterparts.length !== 1 || scene.cells.length > 196) {
        return !prior ? offerActivation(observation, rows, keys, remaining, mode) : null;
      }
      const from = carrier(rows, scene), target = scene.target.anchor, atTarget = equal(from, target);
      // The completed reception already measured these controls. A simple
      // receiver is just as eligible to reuse them as an activation sequence,
      // provided its support interface and the unique current carrier match.
      const transferred = remembered?.epoch === observation.level_epoch && remembered.pitch === scene.pitch
        && remembered.supportInk === scene.target.color && from ? remembered : null;
      let local: State = prior ? { ...prior, scene } : { epoch: observation.level_epoch, count: 0, scene,
        controls: transferred?.controls ?? {}, trials: [], waits: 0, last: null,
        evidence: transferred?.evidence ?? [], stopped: false };
      if (family === learnReceptionAccessId && !prior) {
        const receipt = execution?.readDirectionalMotion?.();
        const current = receipt?.afterRef === observation.observation_ref && receipt.levelEpoch === observation.level_epoch && keys.includes(receipt.command);
        if (!from && !current) return null;
        if (current) {
          const displacement = from ? motionIntoFootprint(receipt, box(from, scene.pitch)) : null;
          if (displacement && !displacement.every(Boolean) && distance(displacement, [0, 0]) === scene.pitch) {
            local = { ...local, controls: { [receipt.command]: displacement }, evidence: [receipt.beforeRef, receipt.afterRef] };
          } else if (!from) local = { ...local, last: { action: receipt.command, from: null }, evidence: [receipt.beforeRef, receipt.afterRef] };
        }
      }
      const key = (action: string) => JSON.stringify([from, target, action]);
      const tested = (action: string) => local.trials.includes(key(action));
      const moves = Object.fromEntries(keys.flatMap(action => local.controls[action] && !tested(action) ? [[action, local.controls[action]]] : []));
      const path = from && !atTarget ? receptionServicePath(rows, scene, from, target, moves, remaining) : null;
      const outward = atTarget && local.waits < 8 ? Object.entries(local.controls).find(([action, delta]) =>
        keys.includes(action) && !scene.cells.some(([x, y]) => x === target[0] + delta[0] && y === target[1] + delta[1])) : null;
      const recover = !from && local.last ? opposite[local.last.action] : null;
      const experiments = keys.filter(action => !tested(action) && !local.controls[action]).sort((a, b) => {
          const toward = (action: string) => {
            if (!from) return 0;
            const [x, y] = hints[action]!;
            return distance([from[0] + x * scene.pitch, from[1] + y * scene.pitch], target);
          };
          return toward(a) - toward(b);
        });
      const experiment = recover && keys.includes(recover) && !tested(recover) ? recover : experiments[0];
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const probe = experiment && !atTarget && (!path?.length || local.controls[experiment]) ? { input: experiment, expected: null, evidence } : null;
      const access = path?.[0] ? { input: path[0].action_ref, expected: path[0].to, evidence } : null;
      const interaction = outward ? { input: outward[0], expected: target, evidence } : null;
      const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence, probe, access, interaction });
      if (!selected) return null;
      const strategy = selected.id, choice: Choice = { action: selected.plan.input, expected: selected.plan.expected };
      const label = navigationPrimitives[strategy], parent = 'G_official_completion';
      const situation = strategy === 'P02' ? 'Check for a request change while the controlled piece stays on the support'
        : strategy === 'P07' ? 'Follow measured moves toward the candidate support'
        : 'Test a direction to locate or move the controlled piece';
      const objective = { kind: 'reach_support_for_visible_request', scope: ref.split(':revision:', 1)[0]!, subjects: ['visible_request', 'carrier', 'distinct_support'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_arrival_at_the_candidate_support' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `${family === receptionAccessId ? 'reception-access' : family}:${need.id}`;
      const command = { action_ref: choice.action, data: {} };
      const route = strategy === 'P07' ? (path as Leg[]).slice(0, Math.min(maximumCommittedActions, 48 - local.count)) : [];
      const routeEnd = path?.at(-1)?.to;
      const actions = route.length > 1 ? route.map(leg => ({ action_ref: leg.action_ref, data: {} })) : [command];
      const candidateSupport = `A symbol below the field matched a shape inside it. The distinct support at ${where(target)} is the candidate destination.`;
      const probeReason = !from && recover === choice.action
        ? 'The last return gives no unique match for the corner pattern. Try the opposite direction to see whether it identifies one piece.'
        : from
          ? `${candidateSupport} The corner pattern identifies one piece. Using ordinary arrow directions, this untried input has the closest projected landing to the support.`
          : `${candidateSupport} The corner pattern gives no unique match for the controlled piece, so SIC starts with the first available direction it has yet to measure.`;
      const probeExpected = from
        ? `Check whether the piece moves one square from ${where(from)}, stays there, or can no longer be identified by its corners.`
        : 'Check whether the return identifies a single piece with the corner pattern.';
      return { status: 'proposed', kind: family, actions, local, choice, attempt: key(choice.action), from,
        ...(actions.length > 1 ? { route } : {}),
        wait: strategy === 'P02', needId: need.id,
        steps: actions.map((action, index) => {
          const next = route[index]?.to ?? choice.expected;
          const resolutionExplanation = strategy === 'P02' ? { why: `The controlled piece already occupies ${where(target)}. The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there.`,
            expected: 'Watch for the piece to stay on the support and for a visible change in the request.' }
            : strategy === 'P07' ? { why: equal(routeEnd ?? null, target)
              ? `The measured moves give SIC a shortest route to the support at ${where(target)}. It has ${path!.length - index} ${path!.length - index === 1 ? 'move' : 'moves'} left before it can test reception there.`
              : `With the moves measured so far, ${where(routeEnd!)} is the closest reachable position to the support at ${where(target)}. Reach it to continue measuring access.`,
              expected: next ? `The controlled piece should reach ${where(next)}.` : 'Check the next visible position of the controlled piece.' }
              : { why: probeReason, expected: probeExpected };
          return { action, expected_after: route[index]?.to ?? null, resolutionExplanation: { ...resolutionExplanation,
            choice: supportChoiceRationale({ kind: 'simple', command: action.action_ref, from: route[index]?.from ?? from,
              target, to: next, stage: strategy === 'P02' ? 'hold' : strategy === 'P07' ? 'route'
                : !from && recover === choice.action ? 'recover' : 'trial',
              controls: local.controls, tried: local.trials, ...(local.last ? { previousCommand: local.last.action } : {}),
               // A committed later step has a projected origin, not a fresh corner reading.
               ...(index === 0 && from ? { controlledInk: rows[from[1]]![from[0]] } : {}),
               requestMatch: { request: scene.counterparts[0]!.request_bbox, body: scene.counterparts[0]!.body_bbox,
                 shape: scene.counterparts[0]!.request_shape },
              ...(outward ? { outward: outward[1] } : {}),
              alternatives: experiments.map(command => ({ command, ...(from ? { distance: distance(
                [from[0] + hints[command]![0] * scene.pitch, from[1] + hints[command]![1] * scene.pitch], target) } : {}) })),
              ...(path ? { routeLength: path.length - index, routeEnd, knownTarget: equal(routeEnd ?? null, target) } : {}) }, evidence) } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Reach the candidate support and check for a request change', mode, triggerCard: card,
          situation, agenda: entries, evidence, actor: from ? box(from, scene.pitch) : null, target: box(target, scene.pitch),
          request: scene.counterparts[0]!.request_bbox },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && !isActivation(proposal) && !isSequence(proposal) && proposal.route) {
        const { local, route } = proposal, leg = route[index]!;
        const current = measureReceptionService(packet.frame_rows, local.scene) as Scene | null;
        const admitted = local.epoch === observation.level_epoch && !!current && current.pitch === local.scene.pitch
          && current.counterparts.length === 1 && equal(current.target.anchor, local.scene.target.anchor)
          && current.target.color === local.scene.target.color && equal(carrier(packet.frame_rows, current), leg.from)
          && admitsLanding(packet.frame_rows, current, leg.to)
          && !local.trials.includes(JSON.stringify([leg.from, current.target.anchor, leg.action_ref]));
        return { admitted, reason: admitted ? 'carrier_and_next_landing_confirmed' : 'carrier_or_support_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_carrier_and_support_bound' : 'carrier_or_support_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isSequence(proposal)) {
        const { reset, position } = receptionSequenceReturn(proposal.sequence, proposal.step, second, after.frame_hash);
        const matched = reset ? false : position ? equal(position, proposal.step.to) : null;
        const observed = !reset && position ? proposal.step.hold && matched
          ? `The controlled piece stayed on the support at ${boardPixelLocation(...position)} for another turn.`
          : `The controlled piece is at ${boardPixelLocation(...position)}.` : undefined;
        return { matched, seal_prefix: true, reason: reset ? 'crossing_restored_start'
          : matched ? 'carrier_projection_observed' : 'carrier_position_unconfirmed', ...(observed ? { observed } : {}) };
      }
      if (isActivation(proposal)) {
        const { activation: local, step } = proposal;
        const reset = crossingRestoredStart(local, step, after.frame_hash);
        const actors = receptionServiceCarriers(second, local.layout);
        const observed = actors.find(body => equal(body.anchor, step.to)) ?? actors.find(body => body.color === local.carrierInk);
        const matched = reset ? false : observed ? equal(observed.anchor, step.to) : null;
        const position = observed && boardPixelLocation(observed.anchor[0]!, observed.anchor[1]!);
        const description = !reset && observed ? step.stage === 'approach' && matched && !equal(local.at, step.to)
          ? 'The controlled piece moved one square closer to the enclosed mark.'
          : equal(local.at, observed.anchor) ? `The controlled piece stayed at ${position}.`
            : `The controlled piece reached ${position}.` : undefined;
        return { matched, seal_prefix: true, reason: reset ? 'crossing_restored_start' : matched ? 'carrier_projection_observed'
          : 'carrier_position_unconfirmed',
          ...(description ? { observed: description } : {}),
          ...(!reset && matched && observed && step.stage==='approach' ? {resolutionObservation:{
            schema:'sic.request-return.v1',beforeRef:before.observation_ref,afterRef:after.observation_ref,
            stage:step.stage,position:observed.anchor,pitch:local.layout.pitch}} : {}) };
      }
      const expected = proposal.route?.[index]?.to ?? proposal.choice.expected;
      const position = carrier(second, proposal.local.scene);
      const matched = expected ? equal(position, expected) : null;
      const from = proposal.route?.[index]?.from ?? proposal.from;
      const observed = position ? equal(position, from) ? `The controlled piece stayed at ${where(position)}.`
        : `The controlled piece is visible at ${where(position)}.` : 'SIC could not identify a unique controlled piece in this return.';
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length,
        reason: matched ? 'carrier_projection_observed' : 'compare_carrier_and_support_return', observed,
        ...(position && from ? {resolutionObservation:{schema:'sic.request-return.v1', beforeRef:before.observation_ref,
          afterRef:after.observation_ref,stage:'simple',position,from}} : {}) };
    },
    record(before, after, issued, first, second, proposal, index, frames = []) {
      const observed = (board: NativeBox) => oldReceptionFrames(before, after, first, second, frames, board);
      if (isSequence(proposal)) {
        if (after.levels_completed > before.levels_completed && remembered) {
          remembered = { ...remembered, epoch: after.level_epoch,
            evidence: [...proposal.sequence.evidence.slice(-4), before.observation_ref, after.observation_ref] };
          const { sequence: local, step } = proposal;
          const samples = observed(local.layout.box);
          const bounds = encloseReturnRegions(box(step.support, local.layout.pitch), local.badges.map(badge => badge.box));
          const heldBefore = onSupport(first, local.layout, step.support) && receptionBadgesAtReturn(local, first).changed.length === 0;
          const resolutionCompletion = observedCompletionFrame(samples, bounds, frame => {
            const { receipts, changed } = receptionBadgesAtReturn(local, frame);
            return receipts.length === local.receipts.length && changed.length === 1 && receipts.length + 1 === local.badges.length
              && (heldBefore || onSupport(frame, local.layout, step.support));
          });
          if (resolutionCompletion) return { events: [], resolutionCompletion,
            reviewEvidence: heldBefore
              ? 'The controlled piece is on the active support before the last command. The final request badge changes in the animation and the earlier badges keep their confirmed appearance.'
              : 'The final request badge changed while the controlled piece occupied the support. The earlier badge changes remained visible.' };
          const arrival = observedCompletionFrame(samples, bounds, frame => onSupport(frame, local.layout, step.support));
          if (arrival?.frameIndex != null) return { events: [], resolutionAnimation: { frameIndex: arrival.frameIndex, bounds },
            reviewEvidence: `The controlled piece is visible at the active support at ${boardPixelLocation(...step.support)}. The final badge change remains unverified.` };
          return { events: [] };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const result = recordReceptionSequence(proposal.sequence, proposal.step, second, after.frame_hash, after.observation_ref);
        sequence = result.next;
        if (activation?.ready && after.frame_hash === proposal.sequence.inactiveEntry?.hash) {
          activation = { ...activation, ready: false, device: activation.firstDevice, at: activation.start,
            target: null, tick: 0, activation: 0, visible: true, evidence: sequence.evidence };
        }
        // Only the just-recorded return can establish persistence or a cleared badge.
        const prev = proposal.sequence;
        const reset = sequence.lastReset?.ref === after.observation_ref ? sequence.lastReset : undefined;
        const observed = sequence.receipts.find(item=>!item.confirmed && !prev.receipts.some(p=>p.badge===item.badge));
        const held = sequence.receipts.find(item=>item.confirmed && prev.receipts.some(p=>p.badge===item.badge&&!p.confirmed));
        const badge = observed ?? held;
        return { events: [], ...(result.evidence ? { reviewEvidence: result.evidence } : {}),
          resolutionObservation:{schema:'sic.request-return.v1',beforeRef:before.observation_ref,afterRef:after.observation_ref,
            stage:proposal.step.hold?'hold':'route',position:sequence.visible?sequence.at:null,
            ...(reset ? {reset:{site:reset.excluded,turn:reset.turn,cleared:reset.clearedRequests}} : {}),
            ...(badge ? {badge:prev.badges[badge.badge]!.box,confirmed:!observed} : {})} };
      }
      if (isActivation(proposal)) {
        if (after.levels_completed > before.levels_completed && remembered && proposal.activation.target) {
          remembered = { ...remembered, epoch: after.level_epoch,
            evidence: [...proposal.activation.evidence.slice(-4), before.observation_ref, after.observation_ref] };
          const { layout, target } = proposal.activation;
          const request = layout.requests.length === 1 ? layout.requests[0] : undefined;
          return { events: [], ...(request ? receptionArrival(first, observed(layout.box), layout, target, request) : undefined) };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state || !remembered) return { events: [] };
        const result = recordReceptionActivation(proposal.activation, proposal.step, second, after.frame_hash, after.observation_ref, remembered);
        activation = result.next;
        if (activation.ready) {
          const next = startReceptionSequence(second, after.level_epoch, after.frame_hash, remembered);
          if (next) {
            const sameActivation = sequence?.epoch === after.level_epoch && sequence.initialHash === next.initialHash;
            sequence = { ...next, inactiveEntry: { hash: activation.initialHash, at: activation.start }, evidence: activation.evidence,
              ...(sameActivation && sequence!.crossingEvidence ? { crossingEvidence: sequence!.crossingEvidence } : {}),
              failures: sameActivation ? sequence!.failures : [], blocked: sameActivation ? sequence!.blocked : [] };
          } else {
            activation = { ...activation, ready: false };
          }
        }
        if (activation.activationWitness?.observationRef === after.observation_ref && activation.target && proposal.activation.device) {
          const color = colorName(remembered.supportInk, before.palette ?? []);
          const pitch = activation.layout.pitch;
          const focus = [
            { label: 'Enclosed mark before contact', box: box(proposal.activation.device, pitch) },
            { label: `Landing site that became ${color}`, box: box(activation.target, pitch) },
          ];
          const comparison = observedTrackedRegions(frames ?? [], second, focus);
          const site = boardPixelLocation(...activation.target);
          return { events: [],
            reviewEvidence: `The enclosed mark disappeared on contact. The landing site at ${site} now shows the ${color} marking of the earlier successful site.`,
            ...(comparison ? { resolutionAnimation: comparison } : {}),
          };
        }
        const hold = reviewHeldReception(proposal.activation, proposal.step, second, frames);
        if (hold) return { events: [], ...hold };
        return { events: [], ...(result.evidence ? { reviewEvidence: result.evidence } : {}) };
      }
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const from = proposal.route?.[index]?.from ?? proposal.from;
      const expected = proposal.route?.[index]?.to ?? proposal.choice.expected;
      const motion = local.controls[issued.action_ref];
      // Reception can score on the measured arrival itself. The old carrier
      // may disappear into the completion animation, so bind that official
      // return to this known displacement and this support, not another score.
      const arrives = from && motion && equal(expected, local.scene.target.anchor)
        && equal([from[0] + motion[0], from[1] + motion[1]], local.scene.target.anchor);
      if (after.levels_completed === before.levels_completed + 1 && (equal(from, local.scene.target.anchor) || arrives)) {
        remembered = { epoch: after.level_epoch, pitch: local.scene.pitch, supportInk: local.scene.target.color,
          controls: { ...(remembered?.pitch === local.scene.pitch ? remembered.controls : {}), ...local.controls },
          evidence: [...local.evidence.slice(-4), before.observation_ref, after.observation_ref] };
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
          const request = local.scene.counterparts[0];
          return { events: [], ...(request ? receptionArrival(first, observed(local.scene.box), local.scene, local.scene.target.anchor,
            request.request_bbox, request.request_shape) : undefined) };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const { wait } = proposal, controls = { ...local.controls };
      const candidates = receptionServiceCarriers(second, local.scene);
      const position = candidates.length === 1 ? candidates[0]!.anchor as NativePoint : null;
      if (from && position) {
        const delta: NativePoint = [position[0] - from[0], position[1] - from[1]];
        if (Math.abs(delta[0]) + Math.abs(delta[1]) === local.scene.pitch && (delta[0] === 0 || delta[1] === 0)) controls[issued.action_ref] = delta;
      }
      const attempt = index === 0 ? proposal.attempt : JSON.stringify([from, local.scene.target.anchor, issued.action_ref]);
      state = { ...local, count: local.count + 1, controls, trials: equal(from, position) || !position ? [...local.trials, attempt] : local.trials, waits: local.waits + Number(wait),
        last: { action: issued.action_ref, from }, stopped: wait && !equal(position, local.scene.target.anchor),
        evidence: [...local.evidence.slice(-4), after.observation_ref] };
      if (!position) {
        const visible = candidates.length ? `${candidates.length} shapes matched the corner pattern used to track the controlled piece.`
          : 'No visible shape matched the corner pattern used to track the controlled piece.';
        const observed = `${visible} ${expected ? `Its predicted position at ${where(expected)} remains unverified.` : 'The position of the controlled piece remains unverified.'}`;
        return { events: [], resolutionFinding: { verdict: 'undecided', observed } };
      }
      if (!from && !expected) {
        const observed = `Exactly one visible shape matches the corner pattern at ${where(position)}. SIC has a unique position to track.`;
        return { events: [], resolutionFinding: { verdict: 'supported', observed } };
      }
      return { events: [] };
    },
    state: () => ({ state, ...(remembered ? { remembered } : {}), ...(activation ? { activation } : {}), ...(sequence ? { sequence } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      remembered = structuredClone((value.remembered as typeof remembered) ?? null);
      activation = structuredClone((value.activation as typeof activation) ?? null);
      sequence = structuredClone((value.sequence as typeof sequence) ?? null);
    },
  };
}
