import { previewPlacementClarityChoice, previewPlacementReturnFacts, type PreviewPlacementClarityFacts } from './preview-placement-clarity.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { PreviewPackingIncomplete, previewPackingAssignments, previewPackingTransform } from '../logos-engine/v6-preview-packing-calculus.ts';
import { previewPackingMeasureScene, previewPackingPointFor, previewPackingPose, previewPackingSample } from '../logos-engine/v6-preview-packing-geometry.ts';
import type { PreviewPackingCell as Cell, PreviewPackingControl as Control, PreviewPackingPiece as Piece,
  PreviewPackingPose as Pose, PreviewPackingScene as Scene, PreviewPackingTransform as Transform } from '../logos-engine/v6-preview-packing-types.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { explainOrderedControlProbe } from './ordered-control-probe.ts';
import { publicActionLabels } from './public-command-label.ts';

export const previewPlacementId = 'sic_preview_placement';
export const verifyPreviewPlacementId = 'sic_verify_preview_placement';
export const learnPreviewPlacementId = 'sic_learn_preview_placement';
export const previewPlacementStrategies = {
  select_piece_for_partition: 'Select the piece needed to fill the remaining area',
  test_preview_control: 'Test an input on the selected piece',
  move_preview_into_partition: 'Move the selected piece toward its place in the partition',
  switch_to_complementary_piece: 'Keep the fitted piece in place and select the piece that completes the remaining area',
} as const;

type Strategy = keyof typeof previewPlacementStrategies;
type Contribution = { piece: Piece; goal: Pose };
type Transfer = { completed: number; controls: Record<string, Control>; evidence: string[] };
type State = { epoch: number; scene: Scene; piece: Piece; goal: Pose; controls: Record<string, Control>; tried: string[];
  evidence: string[]; count: number; stopped: boolean; pending?: Contribution[];
  packingChoice?: { partitions: number; costs: number[]; selectedCost: number | null; unique: boolean } };
type Proposal = NativeProposal & { local: State; strategy: Strategy; current: Pose; predicted: Pose | null;
  needId: string; nextPiece?: Contribution; route?: PreviewStep[]; clarityFacts?: readonly PreviewPlacementClarityFacts[] };
type PreviewStep = { command: NativeCommand; pose: Pose };
const key = (value: unknown) => JSON.stringify(value);
const poseKey = ({ anchor, mask }: Pose) => key([anchor, mask]);
const same = (a: unknown, b: unknown) => key(a) === key(b);
const transforms: Transform[] = ['rotate_cw', 'rotate_ccw', 'reflect_rows', 'reflect_columns'];
const transformLabels: Record<Transform, string> = {
  rotate_cw: 'turned a quarter turn clockwise',
  rotate_ccw: 'turned a quarter turn counterclockwise',
  reflect_rows: 'flipped top to bottom',
  reflect_columns: 'flipped left to right',
};

function bounds(scene: Scene, pose: Pose): NativeBox {
  const rows = pose.mask.map(([y]) => y + pose.anchor[0]), cols = pose.mask.map(([, x]) => x + pose.anchor[1]);
  const [top, left] = scene.offset, q = scene.q;
  return [left + Math.min(...cols) * q, top + Math.min(...rows) * q,
    left + (Math.max(...cols) + 1) * q - 1, top + (Math.max(...rows) + 1) * q - 1];
}

const previewCells = ({ mask, anchor }: Pose): Cell[] => mask.map(([row, col]) => [anchor[0] + row, anchor[1] + col]);

function describePreviewChange(scene: Scene, current: Pose, observed: Pose) {
  const from = bounds(scene, current), to = bounds(scene, observed);
  const location = ([left, top]: NativeBox) => `column ${left + 1}, row ${top + 1}`;
  const size = ([left, top, right, bottom]: NativeBox) => `${(right - left + 1) / scene.q} × ${(bottom - top + 1) / scene.q} cells`;
  if (same(current.mask, observed.mask)) {
    return `The outline kept its shape and moved from ${location(from)} to ${location(to)}.`;
  }
  const before = new Set(previewCells(current).map(key));
  const after = previewCells(observed);
  const newlyCovered = after.find(cell => !before.has(key(cell)));
  const [top, left] = scene.offset;
  const detail = newlyCovered ? ` It now covers the cell at column ${left + newlyCovered[1] * scene.q + 1}, row ${top + newlyCovered[0] * scene.q + 1}.` : '';
  const candidates = transforms.filter(transform => same(previewPackingTransform(current.mask, transform), observed.mask));
  const change = same(from, to) ? `The outline changed within the same area of ${size(to)} at ${location(to)}.`
    : `The outline changed from ${size(from)} at ${location(from)} to ${size(to)} at ${location(to)}.`;
  return `${change}${detail} ${candidates.length === 1
    ? `The returned shape matches a piece that ${transformLabels[candidates[0]!]}. The input’s full effect is still unverified.`
    : 'The exact change of shape remains unresolved.'}`;
}

function explainPreviewStep(phase: Strategy, local: State, predicted: Pose | null, stepsLeft: number,
  probe: ReturnType<typeof explainOrderedControlProbe> | null) {
  if (phase === 'switch_to_complementary_piece') return {
    why: 'The current piece fits its part of the frame. The remaining space needs the next assigned outline.',
    expected: 'Check that the fitted piece stays in place as the next piece takes on the selection color.',
  };
  if (phase === 'select_piece_for_partition') return {
    why: `The layout needs this ${local.piece.mask.length}-cell outline to fill the space planned for it inside the frame. Selecting the piece lets SIC move or turn it into that space.`,
    expected: 'Look for the piece to change to a selection color while keeping the same outline.',
  };
  if (!predicted) return {
    why: `${probe ? `${probe.why} ` : ''}SIC is looking for a movement or a turn it can use to fit the selected piece into the frame.`,
    expected: 'Compare the piece’s position and outline before and after the input.',
    ...(probe ? { alternatives: probe.alternatives } : {}),
  };
  const arrives = poseKey(predicted) === poseKey(local.goal);
  const [left, top] = bounds(local.scene, predicted);
  const next = `column ${left + 1}, row ${top + 1}`;
  return {
    why: arrives ? `This input should fit the selected ${predicted.mask.length}-cell outline into its assigned space at ${next}, alongside the pieces already placed.`
      : `The tested input puts the outline at ${next} on the route to its assigned space. ${stepsLeft === 1 ? 'One input remains' : `${stepsLeft} inputs remain`} after this one.`,
    expected: arrives ? 'Check whether the piece fills its assigned space and preserves the pieces already in the frame.'
      : 'Compare the returned outline and position with the next placement predicted for this input.',
  };
}

function observeFittedPartition(local: State, first: NativeRows, frames: readonly NativeRows[]) {
  const { scene, piece, goal } = local;
  const placed = scene.pieces.filter(other => other.id !== piece.id);
  const occupied = [...previewCells(goal), ...placed.flatMap(previewCells)];
  if (occupied.length !== scene.board.length) return;
  const board = new Set(occupied.map(key));
  if (!scene.board.every(cell => board.has(key(cell)))) return;
  const beforeOutline = previewPackingPose(first, scene);
  if (beforeOutline && poseKey(beforeOutline) === poseKey(goal)) return;
  const coveredByPreview = new Set(beforeOutline ? previewCells(beforeOutline).map(key) : []);
  // The selected preview can cover other pieces until it moves into the open space.
  if (!placed.every(other => previewCells(other).every(cell => coveredByPreview.has(key(cell))
    || previewPackingSample(first, scene, cell)[0] === other.color))) return;
  return observedCompletionFrame(frames, scene.frame, rows => {
    const outline = previewPackingPose(rows, scene);
    return !!outline && poseKey(outline) === poseKey(goal) && placed.every(other => previewCells(other).every(cell =>
      previewPackingSample(rows, scene, cell)[0] === other.color));
  });
}

function preservedPlacedPieces(local: State, rows: NativeRows): boolean | null {
  const pending = new Set(local.pending?.map(({ piece }) => piece.id) ?? []);
  const placed = local.scene.pieces.filter(piece => piece.id !== local.piece.id && !pending.has(piece.id));
  const outline = previewPackingPose(rows, local.scene);
  const covered = new Set(outline ? previewCells(outline).map(key) : []);
  if (placed.some(piece => previewCells(piece).some(cell => covered.has(key(cell))))) return null;
  return placed.every(piece => previewCells(piece).every(cell => previewPackingSample(rows, local.scene, cell)[0] === piece.color));
}

function previewRoute(scene: Scene, goal: Pose, controls: State['controls'], current: Pose,
  inputs: readonly NativeCommand[], budget: number) {
  const moves = inputs.filter(command => Object.hasOwn(controls, command.action_ref));
  const world = new Set(scene.world.map(key));
  const queue: { pose: Pose; depth: number; parent: number; step: PreviewStep | null }[] =
    [{ pose: current, depth: 0, parent: -1, step: null }];
  const seen = new Set([poseKey(current)]);
  for (let index = 0; index < queue.length; index++) {
    const position = queue[index]!;
    if (poseKey(position.pose) === poseKey(goal)) {
      const path: PreviewStep[] = [];
      for (let entry = position; entry.step; entry = queue[entry.parent]!) path.push(entry.step);
      return { path: path.reverse(), cost: position.depth };
    }
    if (position.depth >= budget || seen.size >= 2048) continue;
    for (const command of moves) {
      const effect = controls[command.action_ref]!;
      const [row, column] = position.pose.anchor;
      const pose: Pose = effect.kind === 'translation'
        ? { anchor: [row + effect.delta[0], column + effect.delta[1]], mask: position.pose.mask }
        : { anchor: position.pose.anchor, mask: previewPackingTransform(position.pose.mask, effect.transform) };
      const signature = poseKey(pose);
      if (seen.has(signature) || pose.mask.some(([r, c]) => !world.has(key([r + pose.anchor[0], c + pose.anchor[1]])))) continue;
      seen.add(signature);
      queue.push({ pose, depth: position.depth + 1, parent: index, step: { command, pose } });
    }
  }
  return null;
}

async function prepare(rows: NativeRows, epoch: number, inputs: readonly NativeCommand[], budget: number,
  learned: Transfer | null, execution: Parameters<typeof previewPackingAssignments>[1]): Promise<State | null> {
  const scene = previewPackingMeasureScene(rows, learned !== null);
  const movable = scene?.pieces.filter(piece => piece.movable);
  if (!scene || !movable?.length) return null;
  try {
    if (movable.length === 1) {
      const { packing_assignments: assignments } = await previewPackingAssignments(scene, execution);
      const piece = movable[0]!;
      const goal = assignments.length === 1 ? assignments[0]!.poses.find(pose => pose.piece_ref === piece.id) : null;
      return goal ? { epoch, scene, piece, goal: { anchor: goal.anchor, mask: goal.mask },
        controls: {}, tried: [], evidence: [], count: 0, stopped: false,
        packingChoice: { partitions: assignments.length, costs: [], selectedCost: null, unique: true } } : null;
    }
    if (!learned) return null;
    const { packing_assignments: assignments } = await previewPackingAssignments(scene, execution);
    let best: { cost: number; placements: Contribution[] } | null = null;
    const costs: number[] = [];
    for (const { poses } of assignments) {
      const placements: Contribution[] = [];
      let cost = movable.length;
      for (const piece of movable) {
        const pose = poses.find(pose => pose.piece_ref === piece.id);
        if (!pose) break;
        const goal = { anchor: pose.anchor, mask: pose.mask };
        const route = previewRoute(scene, goal, learned.controls, piece, inputs, budget - cost);
        if (!route) break;
        cost += route.cost;
        placements.push({ piece, goal });
      }
      if (placements.length === movable.length && cost <= budget) {
        costs.push(cost);
        if (!best || cost < best.cost) best = { cost, placements };
      }
    }
    if (!best) return null;
    const [first, ...pending] = best.placements;
    return { ...first!, epoch, scene, pending, controls: learned.controls, evidence: learned.evidence,
      tried: [], count: 0, stopped: false,
      packingChoice: { partitions: assignments.length, costs, selectedCost: best.cost, unique: assignments.length === 1 } };
  } catch (error) {
    if (error instanceof PreviewPackingIncomplete) return null;
    throw error;
  }
}

export function createSicVerifyPreviewPlacement(family = verifyPreviewPlacementId): NativeFamily<Proposal> {
  let state: State | null = null;
  let transfer: Transfer | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      const continuing = state?.epoch === observation.level_epoch && state.pending !== undefined
        && state.scene.selected === state.piece.id && !state.stopped;
      if ((group === observedMechanicsGroup) !== continuing) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const learned = transfer?.completed === observation.levels_completed ? transfer : null;
      let local = state?.epoch === observation.level_epoch ? state : null;
      if (!local && family === learnPreviewPlacementId) {
        const receipt = await execution?.readPriorClickScene?.(async (before, previous, command) => {
          const scene = previewPackingMeasureScene(before);
          const piece = scene?.pieces.find(piece => piece.movable);
          if (!scene || !piece || !piece.mask.some(([row, column]) => {
            const [top, left] = scene.offset;
            const x = left + (piece.anchor[1] + column) * scene.q, y = top + (piece.anchor[0] + row) * scene.q;
            return x <= command.data.x! && command.data.x! < x + scene.q && y <= command.data.y! && command.data.y! < y + scene.q;
          })) return null;
          return prepare(before, previous.level_epoch, inputs, remaining, null, execution);
        });
        if (!receipt || receipt.afterRef !== observation.observation_ref) return null;
        const { scene, piece } = receipt.scene, color = selection(rows, scene, piece);
        if (color === null) return null;
        const selected = { ...scene, selected: piece.id, preview_color: color };
        const pose = previewPackingPose(rows, selected);
        if (!pose || poseKey(pose) !== poseKey(piece)) return null;
        local = { ...receipt.scene, scene: selected, evidence: [receipt.beforeRef, receipt.afterRef] };
      }
      local ??= await prepare(rows, observation.level_epoch, inputs, remaining, learned, execution);
      if (!local || local.stopped || (local.pending === undefined && local.count >= 24)) return null;
      const { scene, piece } = local;
      const current = scene.selected ? previewPackingPose(rows, scene) : { anchor: piece.anchor, mask: piece.mask };
      if (!current) return null;
      const ready = poseKey(current) === poseKey(local.goal);
      const nextPiece = ready && scene.selected ? local.pending?.[0] : undefined;
      if (ready && !nextPiece) return null;
      const commands = inputs.filter(command => /^ACTION[1-5]$/.test(command.action_ref));
      const path = scene.selected && !nextPiece ? previewRoute(scene, local.goal, local.controls, current, commands, remaining)?.path : null;
      const route = path?.[0] ?? null;
      const measured = (input: string) => !!local.controls[input];
      const triedHere = (input: string) => local.tried.includes(key([poseKey(current), input]));
      const probe = scene.selected ? commands.find(({ action_ref }) => !measured(action_ref) && !triedHere(action_ref)) ?? null : null;
      const point = previewPackingPointFor(scene, nextPiece?.piece ?? piece);
      const click: NativeCommand = { action_ref: 'ACTION6', data: point };
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(item => item !== ref)];
      const trial = scene.selected && !nextPiece ? probe : click;
      const mode = execution?.reasoningMode ?? (route ? 'solving' : 'exploration');
      const facts = { routeSupported: !!route, eligibleProbe: !!trial, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || (strategy !== 'P07' && strategy !== 'P05')) return null;
      const selectedRoute = strategy === 'P07' ? route : null;
      const command = strategy === 'P07' ? route?.command : trial;
      if (!command) return null;
      const phase = selectedRoute ? 'move_preview_into_partition' : nextPiece ? 'switch_to_complementary_piece'
        : command === click ? 'select_piece_for_partition' : 'test_preview_control';
      const probeExplanation = phase === 'test_preview_control'
        ? explainOrderedControlProbe(command.action_ref, commands.map(input => input.action_ref), 'with the piece in this position and orientation',
          measured, triedHere)
        : null;
      if (probeExplanation && local.tried.some(attempt => JSON.parse(attempt)[1] === command.action_ref)) {
        const input = publicActionLabels[command.action_ref];
        probeExplanation.why = `SIC tried ${input} with the piece in a different position or orientation. ${probeExplanation.why}`;
      }
      const label = previewPlacementStrategies[phase];
      const parent = 'G_official_completion';
      const goal = { kind: 'complete_visible_partition', scope: ref.split(':revision:', 1)[0]!,
        subjects: [local.pending ? 'frame_and_complementary_pieces' : 'frame_and_movable_piece'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_filling_the_frame' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `preview-placement:${need.id}`;
      const interaction = path?.findIndex(({ command }) => command.action_ref === 'ACTION5') ?? -1;
      const count = local.pending ? maximumCommittedActions : Math.min(maximumCommittedActions, 24 - local.count);
      const declared = selectedRoute ? path?.slice(0, interaction < 0 ? count : Math.min(count, interaction)) : null;
      const series = declared && declared.length > 1 ? declared : undefined;
      const actions = series?.map(step => step.command) ?? [command];
      const binding = command === click ? await ObservedInputDomain.makeLocusWitness(observation, rows,
        [point.x, point.y], { reason: label, evidence }) : null;
      const clarityFacts: PreviewPlacementClarityFacts[] = [];
      return { status: 'proposed', kind: family, actions, local, strategy: phase, current, predicted: selectedRoute?.pose ?? null,
        clarityFacts,
        ...(series ? { route: series } : {}),
        ...(nextPiece ? { nextPiece } : {}),
        needId: need.id,
        steps: actions.map((action, index) => {
          const previous = index ? series![index - 1]!.pose : current;
          const predicted = series?.[index]?.pose ?? selectedRoute?.pose ?? null;
          const addressed = nextPiece?.piece ?? local.piece;
          const skippedProbe = phase === 'test_preview_control'
            ? commands.slice(0, commands.findIndex(input => input.action_ref === action.action_ref))
              .find(input => !measured(input.action_ref) && triedHere(input.action_ref))?.action_ref : undefined;
          const facts: PreviewPlacementClarityFacts = { phase, cells: local.piece.mask.length, remainingPieces: local.pending?.length ?? 0,
            selectedFits: ready, predictedFits: !!predicted && poseKey(predicted) === poseKey(local.goal),
            stepsLeft: (path?.length ?? 1) - index - 1, controls: Object.keys(local.controls).length,
            eligibleProbes: commands.filter(({ action_ref }) => !measured(action_ref) && !triedHere(action_ref)).length,
            packing: local.packingChoice ?? null, assignedCells: previewCells(local.goal), selectedCells: previewCells(previous),
            input: action.action_ref, currentPose: previous,
            addressedPose: { anchor: addressed.anchor, mask: addressed.mask }, assignedPose: nextPiece?.goal ?? local.goal,
            predictedPose: predicted, addressedColor: addressed.color, offset: scene.offset, pitch: scene.q,
            originalPieces: scene.pieces.filter(piece => piece.movable).length,
            placedPieces: scene.pieces.length - (local.pending?.length ?? 0) - 1,
            probeOptions: commands.filter(({ action_ref }) => !measured(action_ref) && !triedHere(action_ref)).map(command => command.action_ref),
            repeatedControl: local.tried.some(attempt => JSON.parse(attempt)[1] === action.action_ref),
            measuredControl: local.controls[action.action_ref] ?? null,
            ...(skippedProbe ? { skippedProbe } : {}),
            ...(phase === 'select_piece_for_partition' && local.count === 0 && local.pending !== undefined && learned
              && same(local.controls, learned.controls) ? { retainedControls: { completedLevel: learned.completed,
                count: Object.keys(local.controls).length, evidence: [...new Set(Object.values(local.controls).flatMap(control => control.evidence))] } } : {}) };
          clarityFacts[index] = facts;
          return { action, expected_after: series?.[index]?.pose ?? null,
          ...(binding ? { point_binding: binding } : {}),
          resolutionExplanation: { ...explainPreviewStep(phase, local, series?.[index]?.pose ?? selectedRoute?.pose ?? null,
            (path?.length ?? 1) - index - 1, probeExplanation),
            choice: previewPlacementClarityChoice(facts, evidence) } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: local.pending ? 'Fit the movable pieces together in the frame'
          : 'Fill the remaining part of the frame with the movable piece', mode,
          situation: label, agenda: [], evidence, triggerCard: decision.receipt.workflow,
          currentPiece: bounds(scene, current), target: bounds(scene, local.goal),
          ...(local.pending?.length ? { remaining: local.pending.map(({ piece, goal }) => ({
            piece: bounds(scene, piece), destination: bounds(scene, goal),
          })) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const previous = proposal.route?.[index - 1];
      const pose = previous && previewPackingPose(packet.frame_rows, proposal.local.scene);
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!pose && !!previous && poseKey(pose) === poseKey(previous.pose)
          && proposal.binding?.level_epoch === observation.level_epoch;
      return { admitted, reason: admitted ? 'preview_placement_bound' : 'preview_placement_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { local, strategy } = proposal;
      const predicted = proposal.route?.[index]?.pose ?? proposal.predicted;
      const next = predicted ? previewPackingPose(second, local.scene) : null;
      const matched = proposal.nextPiece ? switchedPiece(second, local, proposal.nextPiece) !== null
        : strategy === 'select_piece_for_partition' ? selection(second, local.scene, local.piece) !== null
        : predicted ? next !== null && poseKey(next) === poseKey(predicted) : null;
      return { matched, seal_prefix: matched !== true || index + 1 === proposal.actions.length, reason: matched === null ? 'observe_preview_control_return'
        : matched ? 'preview_pose_confirmed' : 'preview_pose_contradicted' };
    },
    record(before, after, command, first, second, proposal, index, animation) {
      const local = index > 0 ? state ?? proposal.local : proposal.local;
      const facts = proposal.clarityFacts?.[index];
      const returnedFacts = (measured: Parameters<typeof previewPlacementReturnFacts>[3], confirmed: boolean,
        frameIndex: number | null = null) => facts ? { resolutionObservation: { ...previewPlacementReturnFacts(facts,
          before.observation_ref, after.observation_ref, measured, confirmed, frameIndex,
          after.levels_completed > before.levels_completed ? after.levels_completed : null) } } : {};
      if (after.levels_completed > before.levels_completed) {
        transfer = { completed: after.levels_completed, controls: local.controls,
          evidence: [...local.evidence.slice(-4), after.observation_ref] };
        const proof = observeFittedPartition(local, first, animation ?? []);
        const winningPose = proof ? previewPackingPose(animation[proof.frameIndex]!, local.scene) : null;
        return proof ? { events: [], resolutionCompletion: proof,
          ...returnedFacts({ pose: winningPose, otherPiecesPreserved: true,
            learnedEffect: winningPose ? measureEffect(proposal.route?.[index - 1]?.pose ?? proposal.current,
              winningPose, [before.observation_ref, after.observation_ref]) : null }, true, proof.frameIndex),
          reviewEvidence: 'The winning animation shows the selected outline filling the last open part of the frame. The other pieces are visible in their planned positions.' }
          : { events: [], ...returnedFacts({ pose: null }, false) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const { strategy } = proposal;
      const current = proposal.route?.[index - 1]?.pose ?? proposal.current;
      const predicted = proposal.route?.[index]?.pose ?? proposal.predicted;
      const attempt = key([poseKey(current), command.action_ref]);
      const next = { ...local, count: local.count + 1, evidence: [...local.evidence.slice(-4), after.observation_ref] };
      if (proposal.nextPiece) {
        const scene = switchedPiece(second, local, proposal.nextPiece);
        state = scene ? { ...next, ...proposal.nextPiece, scene, pending: local.pending!.slice(1), tried: [] }
          : { ...next, stopped: true };
        return { events: [], ...returnedFacts({ pose: scene ? previewPackingPose(second, scene) : null,
          selectionColor: scene?.preview_color ?? null, otherPiecesPreserved: !!scene }, !!scene),
          ...(scene ? { reviewEvidence: 'The fitted piece stayed where it was and the complementary piece became selected.' } : {}) };
      }
      if (strategy === 'select_piece_for_partition') {
        const color = selection(second, local.scene, local.piece);
        state = color === null ? { ...next, stopped: true }
          : { ...next, scene: { ...local.scene, selected: local.piece.id, preview_color: color } };
        const selected = color === null ? null : { ...local.scene, selected: local.piece.id, preview_color: color };
        return { events: [], ...returnedFacts({ pose: selected ? previewPackingPose(second, selected) : null, selectionColor: color }, color !== null),
          ...(color === null ? {} : { reviewEvidence: 'The piece took on a selection color across its outline.' }) };
      }
      const observed = previewPackingPose(second, local.scene);
      if (!observed || predicted && poseKey(predicted) !== poseKey(observed)) {
        state = { ...next, stopped: true };
        return { events: [], ...returnedFacts({ pose: observed }, false), reviewEvidence: observed
          ? 'The returned outline or its position differs from the projection. SIC stops this placement route.'
          : 'The selected outline could not be tracked in the return. SIC stops this placement route.' };
      }
      const effect = measureEffect(current, observed, [before.observation_ref, after.observation_ref]);
      state = { ...next, tried: [...local.tried, attempt],
        controls: effect ? { ...local.controls, [command.action_ref]: effect } : local.controls };
      const changed = poseKey(current) !== poseKey(observed);
      const description = effect?.kind === 'translation'
        ? `The outline moved one cell ${effect.delta[0] ? effect.delta[0] < 0 ? 'up' : 'down' : effect.delta[1] < 0 ? 'left' : 'right'}. Its shape stayed the same.`
        : effect?.kind === 'transform' ? `The outline ${transformLabels[effect.transform]} while its anchor stayed in place.`
          : changed ? describePreviewChange(local.scene, current, observed)
            : 'The selected outline kept its shape and position. This input still has no measured movement or turn here.';
      const reached = changed && poseKey(observed) === poseKey(local.goal);
      const reviewEvidence = reached ? `${description} The outline now fills its assigned space.` : description;
      const resolutionAnimation = changed ? observedTrackedRegions(animation ?? [], second, [
        { label: 'Outline before the input', box: bounds(local.scene, current) },
        { label: 'Outline returned by the game', box: bounds(local.scene, observed) },
      ]) : undefined;
      return { events: [], ...returnedFacts({ pose: observed, learnedEffect: effect,
        otherPiecesPreserved: preservedPlacedPieces(local, second) }, true, resolutionAnimation?.frameIndex ?? null), reviewEvidence,
        ...(resolutionAnimation ? { resolutionAnimation } : {}),
        ...(strategy === 'test_preview_control' && effect ? { resolutionFinding: { verdict: 'supported', observed: reviewEvidence } } : {}),
      };
    },
    state: () => ({ state, transfer }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      transfer = structuredClone((value.transfer as Transfer | undefined) ?? null);
    },
  };
}

function selection(rows: NativeRows, scene: Scene, piece: Piece) {
  const colors = new Set(piece.mask.map(([r, c]) =>
    previewPackingSample(rows, scene, [piece.anchor[0] + r, piece.anchor[1] + c])[0]));
  return colors.size === 1 && !colors.has(piece.color) ? [...colors][0]! : null;
}

function switchedPiece(rows: NativeRows, local: State, next: Contribution): Scene | null {
  const color = selection(rows, local.scene, next.piece);
  if (color === null) return null;
  const pieces = local.scene.pieces.map(piece => piece.id === local.piece.id ? { ...piece, ...local.goal } : piece);
  const scene = { ...local.scene, selected: next.piece.id, preview_color: color, pieces };
  const preserved = pieces.filter(piece => piece.id !== next.piece.id).every(piece => piece.mask.every(([row, column]) =>
    previewPackingSample(rows, scene, [piece.anchor[0] + row, piece.anchor[1] + column])[0] === piece.color));
  const preview = previewPackingPose(rows, scene);
  return preserved && preview && poseKey(preview) === poseKey(next.piece) ? scene : null;
}
function measureEffect(current: Pose, observed: Pose, evidence: string[]): Control | null {
  const delta: Cell = [observed.anchor[0] - current.anchor[0], observed.anchor[1] - current.anchor[1]];
  if (same(current.mask, observed.mask) && Math.abs(delta[0]) + Math.abs(delta[1]) === 1) return { kind: 'translation', delta, evidence };
  if (!same(current.anchor, observed.anchor) || same(current.mask, observed.mask)) return null;
  const matches = transforms.filter(transform => same(previewPackingTransform(current.mask, transform), observed.mask));
  return matches.length === 1 ? { kind: 'transform', transform: matches[0]!, evidence } : null;
}
