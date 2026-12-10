import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { outlineBoxes, outlineSameBox, type OutlineBox } from '../logos-engine/v6-outline-geometry.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import type { RouteInterventionWitness } from './observed-route-intervention.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { outlineChoiceRationale, type OutlineChoiceFacts } from './choice-view-rationales.ts';

export const outlineServiceId = 'sic_outline_service';
export const learnOutlineServiceId = 'sic_follow_observed_outline';
export const outlineServiceStrategies = {
  P05: navigationPrimitives.P05,
  P07: navigationPrimitives.P07,
  test_outline_motion: 'Identify the outline moved by a direction',
  approach_framed_locus: 'Bring the controlled outline into the fitting frame',
  test_framed_operator: 'Test the local command at the exact fit',
  accompany_marked_body: 'Follow the marked body toward its matching outline',
  test_marker_turn: 'Test the local command where the marker turns',
  verify_outline_contact: 'Check the result of contact with the matching outline',
} as const;
const graph = compileStrategyGraph({ id: 'bring_marked_body_to_matching_outline', version: 1, order: 'FALLBACK',
  priorities: ['verify_outline_contact', 'test_marker_turn', 'accompany_marked_body', 'test_framed_operator', 'approach_framed_locus', 'test_outline_motion'],
  strategies: {
    test_outline_motion: [{ fact: 'trial', expected: true, label: 'A nearby outline fits the inner dimensions of a unique frame' }],
    approach_framed_locus: [{ fact: 'approach', expected: true, label: 'A measured moving outline can take a step toward the frame' }],
    test_framed_operator: [{ fact: 'fit', expected: true, label: 'The moving outline exactly fits inside the frame' }],
    accompany_marked_body: [{ fact: 'accompany', expected: true, label: 'The tracked same-color body and outline still give a direction to compare' }],
    test_marker_turn: [{ fact: 'turn', expected: true, label: 'The marker left the moving outline and indicates a turn by the nearby body' }],
    verify_outline_contact: [{ fact: 'contact', expected: true, label: 'The body and counterpart now form one visible component' }],
  },
}, ['trial', 'approach', 'fit', 'accompany', 'turn', 'contact']);

type Strategy = Exclude<keyof typeof outlineServiceStrategies, 'P05' | 'P07'>;
type Pose = { box: NativeBox; color: number };
type State = { epoch: number; actor: Pose; target: Pose; frame: Pose; locus: NativeBox; count: number;
  bound: boolean; opened: boolean; turned: boolean; lastDirection: string | null; evidence: string[]; wall?: number };
type Move = { command: NativeCommand; landing: NativeBox | null; choiceSelection?: OutlineChoiceFacts['selection'] };
type Proposal = NativeProposal & { strategy: Strategy; local: State; route: Move[]; needId: string; turnMarker: NativeBox | null };
const directions = [
  ['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0],
] as const;
const same = (a: NativeBox, b: NativeBox) => a.every((value, index) => value === b[index]);
const inside = (outer: NativeBox, inner: NativeBox) =>
  outer[0] <= inner[0] && outer[1] <= inner[1] && outer[2] >= inner[2] && outer[3] >= inner[3];
const distance = (a: NativeBox, b: NativeBox) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const shift = ([l, t, r, b]: NativeBox, x: number, y: number): NativeBox => [l + x, t + y, r + x, b + y];
const box = (outline: OutlineBox): NativeBox => [outline.bbox[0]!, outline.bbox[1]!, outline.bbox[2]!, outline.bbox[3]!];
const pose = (outline: OutlineBox): Pose => ({ box: box(outline), color: outline.value });
const size = ([l, t, r, b]: NativeBox): NativePoint => [r - l + 1, b - t + 1];
const outlinePosition = ([l, t, r, b]: NativeBox) => `board position (${(l + r) / 2}, ${(t + b) / 2})`;

function explainOutlineStep(strategy: Strategy, local: State, origin: NativeBox, move: Move, turnMarker: NativeBox | null, evidence: string[]) {
  const purpose = outlineServiceStrategies[strategy];
  if (move.landing) {
    const aligned = strategy === 'accompany_marked_body' && same(origin, local.target.box);
    const why = strategy === 'test_outline_motion'
      ? `The nearby outline fits the frame’s opening at ${outlinePosition(local.locus)}. Test whether this direction controls that outline.`
      : strategy === 'approach_framed_locus'
        ? `The measured direction brings the outline closer to the frame’s matching opening at ${outlinePosition(local.locus)}.`
        : aligned
          ? `Both outlines are at ${outlinePosition(origin)}. Reuse the measured direction to move the controlled outline past that point and test whether the marked piece joins its matching outline.`
          : `The measured direction brings the controlled outline closer to the receiving outline at ${outlinePosition(local.target.box)}, the destination being tested with the marked body.`;
    const translation = `Check whether the controlled outline leaves ${outlinePosition(origin)} and appears at ${outlinePosition(move.landing)}.`;
    return { purpose, why, expected: aligned ? `${translation} Look for contact between the marked piece and its matching outline.` : translation,
      evidence, ...(aligned ? { retainDecisionBoard: true,
        boardFocus: [{ label: 'Position shared by the two outlines', box: origin },
          { label: 'Projected next position of the controlled outline', box: move.landing }] } : {}) };
  }
  if (strategy === 'test_framed_operator') return { purpose,
    why: `The controlled outline now fits inside the frame at ${outlinePosition(local.locus)}. This alignment gives SIC a place to test the command.`,
    expected: 'Check whether the surrounding frame opens or stays in place.', evidence };
  if (turnMarker) return { purpose,
    why: 'The neighboring body and its separate marker are visible. Test whether this command brings them together.',
    expected: `Check whether the marked body reaches the marker at ${outlinePosition(turnMarker)}.`, evidence };
  return { purpose,
    why: 'The marked piece and matching outline now form one visible shape. This command previously changed the frame when the moving outline fit inside it, so SIC tests what it does at this contact.',
    expected: 'Watch for a change at the joined shape and check whether the game advances.', evidence };
}

async function findLocus(rows: NativeRows, epoch: number): Promise<State | null> {
  const shapes = await outlineBoxes(rows), candidates: State[] = [];
  if (shapes.length < 3) return null;
  const parts = geometricComponents(rows);
  for (const frame of shapes) {
    const [l, t, r, b] = box(frame);
    const locus: NativeBox = [l + 1, t + 1, r - 1, b - 1];
    const [width, height] = size(locus);
    if (width !== height || width < 3) continue;
    const matching = shapes.filter(shape => shape.width === width && shape.height === height
      && (shape.bbox[0]! - locus[0]) % width === 0 && (shape.bbox[1]! - locus[1]) % height === 0
      && !inside(box(frame), box(shape))).sort((a, b) => distance(box(a), locus) - distance(box(b), locus));
    if (matching.length !== 2) continue;
    const [near, far] = matching as [OutlineBox, OutlineBox];
    if (near.value === far.value || distance(box(near), locus) === distance(box(far), locus)) continue;
    // The counterpart has a separate, nearby component of its own color.
    if (!parts.some(part => part.color === far.value && part.area < width * height
      && !same(part.bbox, box(far)) && distance(part.bbox, locus) <= 2 * width)) continue;
    candidates.push({ epoch, actor: pose(near), target: pose(far), frame: pose(frame), locus, count: 0,
      bound: false, opened: false, turned: false, lastDirection: null, evidence: [] });
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function perimeterMatch(rows: NativeRows, [left, top, right, bottom]: NativeBox, color: number) {
  let hits = 0, total = 0;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (x !== left && x !== right && y !== top && y !== bottom) continue;
    total++;
    if (rows[y]?.[x] === color) hits++;
  }
  return hits / total;
}

function measuredTranslation(first: NativeRows, second: NativeRows, { box, color }: Pose, landing: NativeBox): boolean {
  // A projected outline can overlap existing artwork. Its arrival and its departure both need visible support.
  return perimeterMatch(first, landing, color) < 0.5 && perimeterMatch(second, landing, color) >= 0.5
    && perimeterMatch(second, box, color) < 0.5;
}

function acquireMotion(rows: NativeRows, scene: State, ref: string, execution: NativeExecution | undefined): State | null {
  const { actor, frame } = scene, [width, height] = size(actor.box);
  const receipt = execution?.readPriorDirectionalScene?.(first => {
    if (!outlineSameBox(first, frame.box, frame.color)) return null;
    return directions.flatMap(([command, dx, dy]) => {
      const origin = shift(actor.box, -dx * width, -dy * height);
      return outlineSameBox(first, origin, actor.color) &&
        measuredTranslation(first, rows, { box: origin, color: actor.color }, actor.box) ? [command] : [];
    });
  });
  if (!receipt || receipt.afterRef !== ref || receipt.levelEpoch !== scene.epoch ||
    receipt.scene.length !== 1 || receipt.scene[0] !== receipt.command) return null;
  return { ...scene, bound: true, count: 1, lastDirection: receipt.command, evidence: [receipt.beforeRef] };
}

function inspectCompanion(rows: NativeRows, local: State) {
  const [width, height] = size(local.actor.box), parts = geometricComponents(rows);
  const peers = parts.filter(part => part.color === local.target.color);
  const bodies = peers.filter(part => part.rectangular && part.area > 1 && part.area < width * height
    && distance(part.bbox, local.actor.box) <= 2 * width);
  const body = bodies.length === 1 ? bodies[0]! : null;
  const markers = body ? peers.filter(part => part.area === 1 && distance(part.bbox, body.bbox) === width) : [];
  const marker = markers.length === 1 ? markers[0]!.bbox : null;
  const merged = peers.some(part => inside(part.bbox, local.target.box) && part.area > 2 * (width + height) - 4
    && perimeterMatch(rows, local.target.box, local.target.color) >= 0.75);
  return { body: body?.bbox ?? null, marker, merged };
}

function outlineFillCompletion(before: NativeRows, frames: readonly NativeRows[], target: Pose) {
  const [left, top, right, bottom] = target.box;
  const filled = (rows: NativeRows) => {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (rows[y]?.[x] !== target.color) return false;
    }
    return true;
  };
  if (filled(before)) return undefined;
  const boundary = firstSceneChange(before, frames);
  return observedCompletionFrame(boundary < 0 ? frames : frames.slice(0, boundary), target.box, filled);
}

const frameOpened = (rows: NativeRows, local: State) => !outlineSameBox(rows, local.frame.box, local.frame.color);

function markerReached(rows: NativeRows, local: State, marker: NativeBox) {
  const body = inspectCompanion(rows, local).body;
  return !!body && distance(body, marker) === 0;
}

function stepTowards(rows: NativeRows, inputs: readonly NativeCommand[], at: NativeBox, goal: NativeBox, continuation?: string | null): Move | null {
  const [width, height] = size(at), screen: NativeBox = [0, 0, rows[0]!.length - 1, rows.length - 1];
  const moves = directions.flatMap(([action, x, y]) => {
    const command = inputs.find(input => input.action_ref === action);
    const landing = shift(at, x * width, y * height);
    return command && inside(screen, landing) ? [{ command, landing }] : [];
  });
  if (same(at, goal) && continuation) {
    const selected = moves.find(move => move.command.action_ref === continuation);
    return selected ? { ...selected, choiceSelection: { basis: 'continue_past_match', beforeDistance: 0, afterDistance: distance(selected.landing, goal),
      options: moves.map(move => ({ input: move.command.action_ref, landing: move.landing, distance: distance(move.landing, goal),
        axisGap: Math.max(Math.abs(move.landing[0] - goal[0]), Math.abs(move.landing[1] - goal[1])), continuation: move.command.action_ref === continuation })) } } : null;
  }
  const options = moves.filter(move => distance(move.landing, goal) < distance(at, goal))
    .sort((a, b) => {
      const remaining = (move: typeof a) => Math.max(Math.abs(move.landing[0] - goal[0]), Math.abs(move.landing[1] - goal[1]));
      return Number(b.command.action_ref === continuation) - Number(a.command.action_ref === continuation) || remaining(a) - remaining(b);
    });
  const selected = options[0];
  return selected ? { ...selected, choiceSelection: { basis: selected.command.action_ref === continuation ? 'continue_direction' : 'minimum_axis_gap',
    beforeDistance: distance(at, goal), afterDistance: distance(selected.landing, goal),
    options: options.map(move => ({ input: move.command.action_ref, landing: move.landing, distance: distance(move.landing, goal),
      axisGap: Math.max(Math.abs(move.landing[0] - goal[0]), Math.abs(move.landing[1] - goal[1])), continuation: move.command.action_ref === continuation })) } } : null;
}

export function createSicOutlineService(family = outlineServiceId,
  learnRoute?: (witness: RouteInterventionWitness) => void): NativeFamily<Proposal> {
  const learns = family === learnOutlineServiceId;
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !inputs.some(input => input.action_ref === 'ACTION5')) return null;
      const ref = observation.observation_ref;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (learns && !prior && !execution?.readPriorDirectionalScene) return null;
      const detected = prior ?? await findLocus(rows, observation.level_epoch);
      if (!detected) return null;
      const local = learns && !prior ? acquireMotion(rows, detected, ref, execution) : detected;
      if (!local || local.count >= 32) return null;
      const evidence: [string, ...string[]] = [ref, ...local.evidence];
      const actor = local.actor.box;
      if (perimeterMatch(rows, actor, local.actor.color) < 0.5) return null;
      const operator: Move = { command: inputs.find(input => input.action_ref === 'ACTION5')!, landing: null };
      const companion = local.opened ? inspectCompanion(rows, local) : null;
      const [pitch] = size(actor);
      const turn = !!companion?.body && !!companion.marker && !inside(actor, companion.marker)
        && distance(companion.body, actor) <= pitch
        && distance(companion.marker, local.target.box) > distance(companion.body, local.target.box);
      const atFit = same(actor, local.locus) && outlineSameBox(rows, actor, local.actor.color)
        && outlineSameBox(rows, local.frame.box, local.frame.color);
      const toward = stepTowards(rows, inputs, actor, local.opened ? local.target.box : local.locus, local.lastDirection);
      const nearby = !!companion?.body || (local.turned && distance(actor, local.target.box) <= pitch);
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        trial: { value: !local.bound && !!toward, evidence }, approach: { value: local.bound && !local.opened && !!toward, evidence },
        fit: { value: local.bound && !local.opened && atFit, evidence },
        accompany: { value: local.opened && !!toward && !!nearby, evidence },
        turn: { value: local.opened && !local.turned && turn, evidence }, contact: { value: !!companion?.merged, evidence },
      }, planners: { test_outline_motion: () => toward, approach_framed_locus: () => toward,
        test_framed_operator: () => operator, accompany_marked_body: () => toward, test_marker_turn: () => operator,
        verify_outline_contact: () => operator } });
      if (!selected) return null;
      const strategy = selected.id, move = selected.plan, label = outlineServiceStrategies[strategy];
      const mode = execution?.reasoningMode ?? 'exploration';
      const routeSupported = !!move.landing && local.bound;
      const facts = { routeSupported, eligibleProbe: !routeSupported, knownInteraction: false, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = routeSupported ? 'P07' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const selectedStrategy = learns ? primitive : strategy;
      const parent = 'G_official_completion';
      const goal = { kind: 'verify_marked_body_and_matching_outline', scope: ref.split(':revision:', 1)[0]!,
        subjects: [local.target.box.join(',')], parentObjective: parent, satisfactionContract: 'observe_official_progress_after_marked_contact' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `outline-service:${need.id}`, route = [move];
      if (strategy === 'approach_framed_locus' && move.command.action_ref === local.lastDirection) {
        let at = move.landing;
        while (at && !same(at, local.locus) && route.length < Math.min(remaining, maximumCommittedActions, 32 - local.count)) {
          const next = stepTowards(rows, inputs, at, local.locus, local.lastDirection);
          if (!next?.landing || next.command.action_ref !== local.lastDirection) break;
          route.push(next);
          at = next.landing;
        }
      }
      const actions = route.map(leg => leg.command);
      const turnMarker = strategy === 'test_marker_turn' ? companion?.marker ?? null : null;
      return { status: 'proposed', kind: family, actions, strategy, local, route, needId: need.id,
        turnMarker,
        steps: route.map((leg, index) => ({ action: leg.command, expected_after: leg.landing,
          resolutionExplanation: { ...explainOutlineStep(strategy, local, route[index - 1]?.landing ?? actor, leg, turnMarker, evidence),
            choice: outlineChoiceRationale({ strategy, input: leg.command.action_ref, origin: route[index - 1]?.landing ?? actor,
              landing: leg.landing, target: local.target.box, locus: local.locus, bound: local.bound, opened: local.opened,
              turned: local.turned, continuation: local.lastDirection, marker: turnMarker, body: companion?.body ?? null,
              merged: !!companion?.merged, index, selection: leg.choiceSelection,
              priorities: entries.map(({ id, applicability, result }) => ({ id, applicability, result })) }, evidence) },
        })),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy: selectedStrategy, need: 'Find how the marked body can reach its matching outline',
          mode: learns ? mode : routeSupported ? 'solving' : 'exploration', situation: label, agenda: entries, evidence,
          ...(decision ? { triggerCard: decision.receipt.workflow } : {}),
          controlledPiece: actor, addressedRegion: local.opened ? local.target.box : local.locus,
          markedBody: companion?.body ?? null, marker: companion?.marker ?? null },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy: selectedStrategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0) {
        const { local } = proposal, at = proposal.route[index - 1]!.landing!;
        const admitted = local.epoch === observation.level_epoch && perimeterMatch(packet.frame_rows, at, local.actor.color) >= 0.5
          && outlineSameBox(packet.frame_rows, local.frame.box, local.frame.color);
        return { admitted, reason: admitted ? 'outline_and_receiving_frame_retained' : 'outline_or_receiving_frame_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'outline_observation_bound' : 'outline_observation_changed' };
    },
    after(proposal, index, before, after, first, second) {
      const scored = after.levels_completed > before.levels_completed;
      if (scored) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { local, strategy, turnMarker } = proposal, move = proposal.route[index]!;
      if (move.landing) {
        const actor = { ...local.actor, box: proposal.route[index - 1]?.landing ?? local.actor.box };
        const matched = measuredTranslation(first, second, actor, move.landing);
        return { matched, seal_prefix: !matched || index + 1 >= proposal.route.length,
          reason: matched ? 'outline_translation_observed' : 'outline_translation_contradicted',
          observed: matched
            ? `The outline left ${outlinePosition(actor.box)} and appeared at ${outlinePosition(move.landing)}.`
            : `The return leaves the proposed move to ${outlinePosition(move.landing)} unverified.` };
      }
      if (strategy === 'test_framed_operator') {
        const matched = frameOpened(second, local);
        return { matched, seal_prefix: true, reason: matched ? 'fitting_frame_removed' : 'fitting_frame_still_visible',
          observed: matched ? `The surrounding frame opened at ${outlinePosition(local.locus)}.` : 'The surrounding frame stayed visible.' };
      }
      if (turnMarker) {
        const matched = markerReached(second, local, turnMarker);
        return { matched, seal_prefix: true, reason: matched ? 'body_reached_marker' : 'body_did_not_reach_marker',
          observed: matched ? `The marked body reached the marker at ${outlinePosition(turnMarker)}.`
            : `The return leaves contact with the marker at ${outlinePosition(turnMarker)} unverified.` };
      }
      return { matched: null, seal_prefix: true, reason: 'merged_outline_did_not_score' };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const { strategy } = proposal, move = proposal.route[index]!, [pitch] = size(local.actor.box);
      const scored = after.levels_completed > before.levels_completed;
      if (scored && local.opened && local.turned && local.wall !== undefined) {
        learnRoute?.({ epoch: after.level_epoch, score: after.levels_completed, actor: local.actor.color, carrier: local.target.color,
          wall: local.wall, pitch, refs: [...local.evidence, after.observation_ref] });
      }
      const witness = scored && strategy === 'verify_outline_contact' && inspectCompanion(first, local).merged
        ? outlineFillCompletion(first, frames, local.target) : undefined;
      const receipt = witness ? { events: [], resolutionCompletion: witness,
        reviewEvidence: 'The marked piece was already joined to the outline. After the command, the animation shows the entire square fill with the outline’s color.' }
        : { events: [] };
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return receipt;
      const landing = move.landing;
      const moved = landing && measuredTranslation(first, second, local.actor, landing);
      const opened = local.opened || (proposal.strategy === 'test_framed_operator'
        && frameOpened(second, local));
      const turnMarker = proposal.turnMarker;
      const turned = local.turned || (!!turnMarker && markerReached(second, local, turnMarker));
      const failed = (landing && !moved) || (proposal.strategy === 'test_framed_operator' && !opened)
        || (turnMarker && !turned)
        || proposal.strategy === 'verify_outline_contact';
      let wall = local.wall;
      if (learnRoute && opened && strategy === 'test_framed_operator') {
        const [l, t, r, b] = local.locus;
        const interior = (rows: NativeRows) => rows.slice(t + 1, b).flatMap(row => row.slice(l + 1, r));
        const pixels = interior(first), fill = pixels[0];
        if (fill !== undefined && pixels.every(value => value === fill) && !interior(second).includes(fill)) wall = fill;
      }
      state = { ...local, opened, count: failed ? 32 : local.count + 1,
        actor: moved ? { ...local.actor, box: landing } : local.actor, bound: local.bound || !!moved,
        turned, ...(wall === undefined ? {} : { wall }),
        lastDirection: moved ? command.action_ref : local.lastDirection,
        evidence: [...local.evidence.slice(-4), after.observation_ref] };
      if (strategy === 'accompany_marked_body' && moved && same(local.actor.box, local.target.box)
        && !inspectCompanion(first, local).merged && inspectCompanion(second, local).merged) {
        const resolutionAnimation = observedTrackedRegions(frames, second, [
          { label: 'Matching outline joined by the marked piece', box: local.target.box },
          { label: 'Returned position of the controlled outline', box: landing! },
        ]);
        return { ...receipt,
          reviewEvidence: 'The marked piece and its matching outline now appear as a single connected shape.',
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      return receipt;
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
