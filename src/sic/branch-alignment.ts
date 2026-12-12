import { branchAlignmentChoice } from './choice-motion-rationales.ts';
import { branchBbox, branchLayout, branchPropagated, branchReadState, boundedBranchObservedStateCooperative,
  costBoundedBranchPlacementCooperative, BranchRoutingIncomplete, type BranchModel, type BranchPoint, type BranchState } from '../logos-engine/v6-branch-routing-geometry.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { measureStackedBranchLayout, placeStackedBranches, stackedBranchBox, stackedBranchSelection,
  verifyStackedBranchLayout, type StackedBranchLayout } from './stacked-branch-layout.ts';
import { arrangeDirectedBranches, directedBranchBox, directedBranchOpenings, directedBranchSelection, directedBranchWalk, measureDirectedBranchLayout,
  placeDirectedBranches, projectDirectedBranches, verifyDirectedBranches, type DirectedBranchLayout, type DirectedBranchWitness } from './directed-branch-layout.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { explainOrderedControlProbe } from './ordered-control-probe.ts';

export const branchAlignmentId = 'sic_branch_alignment';
export const verifyBranchAlignmentId = 'sic_verify_branch_alignment';
export const learnBranchAlignmentId = 'sic_learn_branch_alignment';
export const branchAlignmentStrategies = {
  learn_contributor_control: 'Measure how commands move the selected contributor',
  select_unaligned_contributor: 'Select a contributor that needs to move',
  align_contributor_to_openings: 'Move the contributor to align its branches with the openings',
  test_aligned_propagation: 'Test propagation after the contributors are aligned',
} as const;

type State = { epoch: number; model: BranchModel; positions: BranchPoint[]; controls: Record<string, BranchPoint>;
  tried: string[]; evidence: string[]; stopped: boolean; recalledEvidence?: string[] | null;
  controlEvidence?: Record<string, string> };
type ConfirmedControls = { epoch: number; axis: BranchModel['axis']; unit: number; sources: number;
  controls: State['controls']; evidence: string[] };
type LinearProposal = NativeProposal & { local: State; current: BranchState; expected: BranchState | null; approach: BranchState[];
  attempt: string; launch: boolean; needId: string };
type StackedState = { epoch: number; layout: StackedBranchLayout; positions: NativePoint[]; placements: NativePoint[];
  focused: number; controls: Record<string, NativePoint>; evidence: string[]; stopped: boolean };
type BranchArrangement = readonly [positions: readonly NativePoint[], focused: number];
type StackedProposal = NativeProposal & { stackedPlan: StackedState; current: BranchArrangement; needId: string; launch: boolean };
type DirectedCalibration = Parameters<typeof measureDirectedBranchLayout>[1];
type DirectedState = { epoch: number; layout: DirectedBranchLayout; positions: number[]; placements: number[];
  focused: number; controls: Record<string, NativePoint>; evidence: string[]; stopped: boolean; calibration?: DirectedCalibration };
type DirectedMove = { positions: number[]; focused: number };
type DirectedProposal = NativeProposal & { directedPlan: DirectedState; moves: DirectedMove[]; needId: string; launch: boolean };
type Proposal = LinearProposal | StackedProposal | DirectedProposal;
const isStacked = (proposal: Proposal): proposal is StackedProposal => Object.hasOwn(proposal, 'stackedPlan');
const isDirected = (proposal: Proposal): proposal is DirectedProposal => Object.hasOwn(proposal, 'directedPlan');
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const bounds = { maximumIdentityAssignments: 2048, maximumPlacements: 8192, yieldInterval: 128 };
const plain = (action_ref: string): NativeCommand => ({ action_ref, data: {} });
const gridSquare = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const boardPoint = ([x, y]: NativePoint) => `board position (${x}, ${y})`;

function describeBranchReturn([positions, focused]: BranchArrangement, [next, nextFocus]: BranchArrangement,
  place: (point: NativePoint) => string) {
  const moved = positions.flatMap((point, index) => equal(point, next[index]) ? [] : [index]);
  if (!moved.length && focused === nextFocus) return 'The tracked pieces and the highlight stayed in place.';
  const selected = focused === nextFocus ? '' : ` The highlight switched to the piece at ${place(next[nextFocus]!)}.`;
  if (!moved.length) return `The tracked pieces stayed in place.${selected}`;
  const index = moved[0]!;
  const movement = `The piece at ${place(positions[index]!)} moved to ${place(next[index]!)}.`;
  const others = moved.length > 1 ? ` ${moved.length} tracked pieces moved in total.` : ' The other tracked pieces stayed in place.';
  return `${movement}${others}${selected}`;
}

function launchExplanation(receivers: number) {
  return { why: `The projected branches now reach all ${receivers} receiving openings. Release the flow to test that arrangement.`,
    expected: `Watch the animation for flow entering each of the ${receivers} openings.` };
}

function uniformlyColored(rows: NativeRows, [left, top, right, bottom]: NativeBox) {
  const ink = rows[top]?.[left];
  if (ink === undefined) return undefined;
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) if (rows[y]?.[x] !== ink) return undefined;
  }
  return ink;
}

function reviewBranchFill(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
  frames: readonly NativeRows[], openings: readonly { box: NativeBox; direction: NativePoint }[]) {
  if (openings.length < 2) return;
  const receivers = openings.map(({ box, direction: [dx, dy] }) => {
    const [l, t, r, b] = box, cx = Math.floor((l + r) / 2), cy = Math.floor((t + b) / 2);
    const sides: NativePoint[] = dx ? [[cx, t - 1], [cx, b + 1]] : [[l - 1, cy], [r + 1, cy]];
    const colors = sides.map(([x, y]) => first[y]?.[x]);
    const empty = uniformlyColored(first, box);
    const edge: NativePoint = [dx > 0 ? l - 1 : dx < 0 ? r + 1 : cx, dy > 0 ? t - 1 : dy < 0 ? b + 1 : cy];
    return { box, sides, colors, empty, edge };
  });
  if (receivers.some(({ empty, colors }) => empty === undefined || colors.some(ink => ink === undefined || ink === empty))) return;
  const visible = new Set(publicCompletionFrames(before, after, second, frames));
  const boxes = openings.map(opening => opening.box);
  const bounds = encloseReturnRegions(boxes[0]!, boxes.slice(1));
  const resolutionCompletion = observedCompletionFrame(frames, bounds, frame => visible.has(frame) && receivers.every(receiver => {
    const { box, empty, edge: [x, y], sides } = receiver;
    const ink = uniformlyColored(frame, box);
    return ink !== undefined && ink !== empty && frame[y]?.[x] === ink
      && sides.every(([x, y]) => {
        const wall = frame[y]?.[x];
        return wall !== undefined && wall !== ink && wall !== empty;
      });
  }));
  return resolutionCompletion ? { resolutionCompletion,
    reviewEvidence: `The winning animation shows flow enter and fill all ${openings.length} receiving openings.` } : undefined;
}

function movedContributor(before: BranchState, after: BranchState): BranchPoint | null {
  const [positions, active] = before;
  const moved = positions.flatMap((point, index) => equal(point, after[0][index]) ? [] : [index]);
  if (active !== after[1] || moved.length !== 1 || moved[0] !== active) return null;
  const [x, y] = positions[active]!, [nx, ny] = after[0][active]!;
  return (x === nx) !== (y === ny) ? [nx - x, ny - y] : null;
}

export function createSicVerifyBranchAlignment(family = verifyBranchAlignmentId): NativeFamily<Proposal> {
  const learns = family === learnBranchAlignmentId;
  let state: State | null = null;
  let confirmed: ConfirmedControls | null = null;
  let stacked: StackedState | null = null;
  let directed: DirectedState | null = null;
  let decide: NativeProgramHandle | undefined;
  async function proposeDirected(observation: NativeObservation, rows: NativeRows, keys: readonly string[], remaining: number,
    execution?: NativeExecution): Promise<DirectedProposal | null> {
    const ref = observation.observation_ref, epoch = observation.level_epoch;
    let local = directed?.epoch === epoch ? directed : null;
    if (!local) {
      const directedPrevious = directed?.epoch === epoch - 1 ? directed : null;
      const stackedPrevious = stacked?.epoch === epoch - 1 ? stacked : null;
      const previous = directedPrevious ?? stackedPrevious;
      if (!previous || previous.stopped || !Object.keys(previous.controls).every(key => keys.includes(key))) return null;
      const compatible = directedPrevious && stacked && directedPrevious.layout.unit === stacked.layout.unit
        && directedPrevious.layout.background === stacked.layout.background && directedPrevious.layout.focusInk === stacked.layout.focusedInk
        ? stacked.layout : null;
      const inherited = directedPrevious?.calibration ?? stackedPrevious?.layout ?? compatible;
      if (!inherited) return null;
      const { unit, capInk, background, focusedInk, restingInk } = inherited;
      const calibration = { unit, capInk, background, focusedInk, restingInk };
      const layout = measureDirectedBranchLayout(rows, calibration);
      if (!layout) return null;
      const placements = placeDirectedBranches(layout, () => !!execution?.signal?.aborted
        || (execution?.deadlineMs !== undefined && (execution.now ?? (() => performance.now()))() >= execution.deadlineMs));
      if (!placements) return null;
      local = { epoch, layout, placements, positions: layout.pieces.map(piece => piece.at), focused: layout.focused,
        controls: previous.controls, evidence: previous.evidence, stopped: false, calibration };
    }
    const { layout, positions, placements, controls, focused } = local;
    if (local.stopped || !verifyDirectedBranches(rows, layout, positions, focused)) return null;
    const order = arrangeDirectedBranches(layout, positions, focused, placements);
    if (!order) return null;
    const current = order[0], launching = current === undefined, moving = current === focused;
    const mode = execution?.reasoningMode ?? 'solving', strategy = moving ? 'P07' : 'P05';
    const facts = { routeSupported: moving, eligibleProbe: !moving, knownInteraction: false, mode };
    const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
    if (decision?.result !== strategy) return null;
    const actions: NativeCommand[] = [], moves: DirectedMove[] = [];
    const region = current === undefined ? null : directedBranchBox(layout, positions[current]!, layout.pieces[current]!.offsets);
    const subject = current === undefined ? null : layout.pieces[current]!;
    const reason = launching ? 'Check the predicted straight and lateral arrivals by releasing the shared flow'
      : moving ? subject?.emitter ? 'Position the marked bar to start a second flow and guide the arriving front'
        : subject?.turn ? 'Move the corner to align its open side with the sideways receiver'
          : 'Position a straight contributor so its full outline guides the remaining branches'
        : 'Select the next contributor in the projected layout';
    const evidence: [string, ...string[]] = [ref, ...new Set(local.evidence.filter(value => value !== ref))];
    let pointBinding = null;
    let movesToPlacement = 0;
    if (launching) {
      const input = keys.find(key => !Object.hasOwn(controls, key));
      if (!input) return null;
      actions.push(plain(input));
      moves.push({ positions, focused });
    } else if (!moving) {
      const point = directedBranchSelection(layout, positions[current]!, current);
      pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason, evidence });
      if (!pointBinding || !observation.available_action_refs.includes('ACTION6')) return null;
      actions.push({ action_ref: 'ACTION6', data: { x: point[0], y: point[1] } });
      moves.push({ positions, focused: current });
    } else {
      const walk = directedBranchWalk(layout, positions, current, placements[current]!);
      movesToPlacement = walk?.length ?? 0;
      let at = positions[current]!;
      for (const step of walk?.slice(0, Math.min(remaining, maximumCommittedActions)) ?? []) {
        const key = keys.find(key => equal(controls[key], step));
        if (!key) break;
        actions.push(plain(key));
        at += step[0] + step[1] * layout.width;
        moves.push({ positions: positions.map((cell, i) => i === current ? at : cell), focused });
      }
    }
    if (!actions.length) return null;
    const parent = 'G_official_completion', goal = { kind: 'deliver_flow_into_oriented_openings', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['sources', 'directional_receiver_openings', 'branching_and_turning_contributors'], parentObjective: parent,
      satisfactionContract: 'official_progress_after_directional_receivers_fill' };
    const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = 'branch-alignment:' + need.id;
    const gridPoint = (cell: number): NativePoint => [cell % layout.width, Math.floor(cell / layout.width)];
    const location = (cell: number) => gridSquare(gridPoint(cell));
    // An elbow can have an empty upper-left corner. Follow the same occupied
    // square as directedBranchSelection throughout this walk.
    const anchor = (cell: number): NativePoint => {
      const [x, y] = gridPoint(cell), [dx, dy] = subject!.offsets[0]!;
      return [x + dx, y + dy];
    };
    const planned = current === undefined ? null : location(placements[current]!);
    const witness: DirectedBranchWitness | undefined = current === undefined ? undefined : { piece: current };
    const finalFlow = witness ? projectDirectedBranches(layout, placements, witness) : undefined;
    const deflection = witness?.deflection;
    const emission = witness?.emission;
    const flowReason = [
      ...(emission === undefined ? [] : [`After launch, the model starts a second flow at ${location(emission)}.`]),
      ...(deflection ? [`Flow is projected to meet this piece at ${location(deflection.obstacle)} and divert toward ${deflection.exits.map(location).join(' and ')}.`] : []),
      ...(finalFlow?.served.size === layout.targets.length ? [`The completed arrangement is projected to reach all ${layout.targets.length} openings.`] : []),
    ].join(' ');
    const steps = actions.map((action, i) => {
      const projection = moving ? projectDirectedBranches(layout, moves[i]!.positions) : undefined;
      const before = i ? moves[i - 1]!.positions : positions;
      const landing = current === undefined ? undefined : moves[i]!.positions[current];
      const toGo = movesToPlacement - i;
      const following = order.length - 1;
      const sequence = following > 0
        ? `This placement leaves a route for the ${following} remaining ${following === 1 ? 'piece' : 'pieces'}.`
        : 'This is the last placement before testing the flow.';
      const description = launching ? launchExplanation(layout.targets.length) : moving ? {
        why: `The selected ${subject?.emitter ? 'marked bar' : subject?.turn ? 'corner' : 'straight bar'} can reach ${planned} in ${toGo} ${toGo === 1 ? 'move' : 'moves'}, including this one. ${sequence} ${flowReason}`.trim(),
        expected: projection && landing !== undefined
          ? `Check the moving piece at ${location(landing)}. If released from this arrangement, the modeled flow reaches ${projection.served.size} of ${layout.targets.length} openings. SIC continues preparing the layout before launch.`
          : 'Check the bar’s new position before projecting where the flow can go.',
      } : { why: `Select the piece planned for ${planned}. ${sequence} ${flowReason}`.trim(),
        expected: 'Confirm that the selection moves to that piece while the arrangement stays fixed.' };
      return { action, expected_after: launching ? null : moves[i],
        resolutionExplanation: { ...description, evidence,
          choice: branchAlignmentChoice({ variant: 'directed', phase: launching ? 'launch' : moving ? 'move' : 'select',
            total: layout.targets.length, projected: projection?.served.size ?? null,
            final: finalFlow?.served.size ?? (launching ? layout.targets.length : null), remainingPieces: following,
            moves: moving ? toGo : null, emitting: emission !== undefined, deflecting: !!deflection,
            measuredControls: Object.keys(controls).length, untestedControls: keys.filter(key => !controls[key]).length, carried: false,
            model: layout, positions: before, placements,
            step: {
              command: action.action_ref,
              ...(current !== undefined && subject ? { piece: {
                shape: subject.emitter ? 'marked' : subject.turn ? 'turn'
                  : subject.offsets.every(([x]) => x === 0) ? 'vertical'
                  : subject.offsets.every(([, y]) => y === 0) ? 'horizontal' : 'bar',
                from: anchor(before[current]!), target: anchor(placements[current]!),
                ...(moving && landing !== undefined ? { landing: anchor(landing) } : {}),
              } } : {}),
              ...(emission === undefined ? {} : { emission: gridPoint(emission) }),
              ...(deflection ? { deflection: { obstacle: gridPoint(deflection.obstacle), exits: deflection.exits.map(gridPoint) } } : {}),
            },
            projection: { emission: emission ?? null, deflection: deflection ?? null,
              served: projection ? [...projection.served] : null, trace: projection?.trace ?? null }, minimumCost: null }, evidence) }, ...(pointBinding ? { point_binding: pointBinding } : {}) };
    });
    return { status: 'proposed', kind: family, actions, moves, directedPlan: local, needId: need.id, launch: launching,
      steps,
      binding: { observation_ref: ref, level_epoch: epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Bring every branch into its receiving opening in the right direction',
        mode, situation: reason, evidence, agenda: [], triggerCard: decision.receipt.workflow, contributor: region,
        goals: layout.targets.map(target => directedBranchBox(layout, target.opening)),
        turningContributor: layout.pieces.flatMap((piece, i) => piece.turn ? [directedBranchBox(layout, positions[i]!, piece.offsets)] : [])[0] },
      question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: reason, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label: reason, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  async function proposeStacked(observation: NativeObservation, rows: NativeRows, keys: readonly string[], execution?: NativeExecution): Promise<StackedProposal | null> {
    const ref = observation.observation_ref, epoch = observation.level_epoch;
    let local = stacked?.epoch === epoch ? stacked : null;
    if (!local) {
      if (confirmed?.epoch !== epoch - 1 || confirmed.axis !== 1) return null;
      const layout = measureStackedBranchLayout(rows);
      if (!layout) return null;
      const controls = Object.fromEntries(Object.entries(confirmed.controls).flatMap(([key, vector]) => {
        const step: NativePoint = [vector[0] / confirmed!.unit, vector[1] / confirmed!.unit];
        return keys.includes(key) && Math.abs(step[0]) + Math.abs(step[1]) === 1 && step.every(Number.isInteger) ? [[key, step]] : [];
      }));
      if (new Set(Object.values(controls).map(step => step.join(','))).size !== 4) return null;
      const placements = placeStackedBranches(layout, () => !!execution?.signal?.aborted
        || (execution?.deadlineMs !== undefined && (execution.now ?? (() => performance.now()))() >= execution.deadlineMs));
      if (!placements) return null;
      local = { epoch, layout, placements, focused: layout.focused, positions: layout.bars.map(bar => bar.at),
        controls, evidence: [...confirmed.evidence], stopped: false };
    }
    const { layout, positions, placements, focused, controls } = local;
    if (local.stopped || !verifyStackedBranchLayout(rows, layout, positions, focused)) return null;
    const notAligned = positions.flatMap((position, index) => equal(position, placements[index]) ? [] : [index]);
    const moving = notAligned.includes(focused), launching = notAligned.length === 0;
    const selection = moving || launching ? null : notAligned.flatMap(index => {
      const point = stackedBranchSelection(layout, positions, index);
      return point ? [{ index, point }] : [];
    })[0] ?? null;
    const next = [...positions], destination = placements[focused]!, position = positions[focused]!;
    const delta: NativePoint = position[0] !== destination[0]
      ? [Math.sign(destination[0] - position[0]), 0] : [0, Math.sign(destination[1] - position[1])];
    const input = moving ? keys.find(key => equal(controls[key], delta)) : launching ? keys.find(key => !controls[key]) : null;
    if (!input && !selection) return null;
    if (moving) next[focused] = [position[0] + delta[0], position[1] + delta[1]];
    const action: NativeCommand = selection ? { action_ref: 'ACTION6', data: { x: selection.point[0], y: selection.point[1] } } : plain(input!);
    const evidence: [string, ...string[]] = [ref, ...new Set(local.evidence.filter(value => value !== ref))];
    const mode = execution?.reasoningMode ?? 'solving', strategy = moving ? 'P07' : 'P05';
    const facts = { routeSupported: moving, eligibleProbe: !moving, knownInteraction: false, mode };
    const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
    if (decision?.result !== strategy) return null;
    const situation = launching ? 'Check that the assembled branches and the carried source fill the receiving openings'
      : moving ? 'Place this bar to form a shared branch or keep the flow clear' : 'Select the next bar to position';
    const parent = 'G_official_completion';
    const objective = { kind: 'place_stacked_contributors_for_shared_flow', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['stacked_contributors', 'carried_source', 'receiving_openings'], parentObjective: parent,
      satisfactionContract: 'official_progress_after_all_receivers_fill' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = 'branch-alignment:' + need.id;
    const plannedFocus = selection?.index ?? focused, actions = [action];
    const binding = selection && await ObservedInputDomain.makeLocusWitness(observation, rows, selection.point, { reason: situation, evidence });
    if (selection && !binding) return null;
    const planned = gridSquare(local.placements[plannedFocus]!);
    const description = launching ? launchExplanation(layout.targets.length) : {
      why: plannedFocus === layout.carried ? `Place the bar that carries the second source at ${planned} so it can feed the projected branches.`
        : `The joint layout needs this bar at ${planned} to leave the planned branch paths available.`,
      expected: selection ? 'Confirm that the intended bar becomes selected and the positions stay fixed.'
        : `Check this bar at ${gridSquare(next[plannedFocus]!)} and compare the other bars with their previous positions.`,
    };
    return { status: 'proposed', kind: verifyBranchAlignmentId, actions, needId: need.id,
      stackedPlan: { ...local, positions: next, focused: plannedFocus }, current: [positions, focused], launch: launching,
      steps: [{ action, expected_after: null, resolutionExplanation: { ...description, evidence,
        choice: branchAlignmentChoice({ variant: 'stacked', phase: launching ? 'launch' : moving ? 'move' : 'select',
          total: layout.targets.length, projected: null, final: layout.targets.length, remainingPieces: Math.max(0, notAligned.length - 1),
          moves: moving ? Math.abs(position[0] - destination[0]) + Math.abs(position[1] - destination[1]) : null,
          emitting: false, deflecting: false, measuredControls: Object.keys(controls).length,
          untestedControls: keys.filter(key => !controls[key]).length, carried: plannedFocus === layout.carried,
          step: { command: action.action_ref, ...(!launching ? { piece: {
            shape: plannedFocus === layout.carried ? 'marked' : 'horizontal', from: positions[plannedFocus]!,
            target: placements[plannedFocus]!, ...(moving ? { landing: next[plannedFocus]! } : {}),
          } } : {}) },
          model: layout, positions, placements, projection: next, minimumCost: null }, evidence) }, ...(binding ? { point_binding: binding } : {}) }],
      binding: { observation_ref: ref, level_epoch: epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Deliver branches from the fixed source and the source on the movable bar', mode, situation, evidence,
        agenda: [], triggerCard: decision.receipt.workflow, contributor: stackedBranchBox(layout, positions[plannedFocus]!, layout.bars[plannedFocus]!.length),
        goals: layout.targets.map(x => stackedBranchBox(layout, [x, layout.terminal], 1)) },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label: situation, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      const keys = observation.available_action_refs.filter(action => /^ACTION[1-5]$/.test(action)).sort();
      if (remaining < 1 || keys.length !== 5) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (directed?.epoch === observation.level_epoch) return proposeDirected(observation, rows, keys, remaining, execution);
      if (stacked?.epoch === observation.level_epoch) return proposeStacked(observation, rows, keys, execution);
      const directedTransfer = !learns && directed?.epoch === observation.level_epoch - 1;
      if (directedTransfer) {
        const transferred = await proposeDirected(observation, rows, keys, remaining, execution);
        if (transferred) return transferred;
      }
      const model = prior?.model ?? branchLayout(observation, rows, inputs);
      if (!model) return learns ? null : await proposeStacked(observation, rows, keys, execution)
        ?? (directedTransfer ? null : proposeDirected(observation, rows, keys, remaining, execution));
      if (model.bars.length > 5 || prior?.stopped || (prior?.tried.length ?? 0) >= 48) return null;
      const recalled = confirmed?.epoch === observation.level_epoch - 1 && confirmed.axis === model.axis
        && confirmed.unit === model.unit && confirmed.sources < model.sources.length
        && Object.keys(confirmed.controls).every(key => keys.includes(key)) ? confirmed : null;
      let local: State = prior ?? { epoch: observation.level_epoch, model, positions: model.bars.map(bar => bar.position),
        controls: recalled?.controls ?? {}, tried: [], evidence: [], stopped: false, recalledEvidence: recalled?.evidence ?? null };
      let current: BranchState | null, displacements: number[] | undefined;
      let minimumCost: number | null = null;
      try {
        current = await boundedBranchObservedStateCooperative(observation, model, local.positions, bounds, execution);
        if (!current) return null;
        if (learns && !prior) {
          const [positions, active] = current;
          const motion = execution?.readPriorDirectionalScene?.(first => {
            const before = [[-1, 0], [1, 0], [0, -1], [0, 1]].flatMap(([dx, dy]) => {
              const location = positions.map(([x, y], index): BranchPoint =>
                index === active ? [x + dx! * model.unit, y + dy! * model.unit] : [x, y]);
              const [left, top, right, bottom] = branchBbox(location[active]!, model.bars[active]!.length, model);
              if (left < 0 || top < 0 || bottom >= first.length || right >= (first[0]?.length ?? 0)) return [];
              const measured = branchReadState(first, model, location);
              return measured?.[1] === active ? [measured] : [];
            });
            return before.length === 1 ? before[0]! : null;
          });
          const delta = motion && movedContributor(motion.scene, current);
          if (!motion || motion.afterRef !== observation.observation_ref || motion.levelEpoch !== observation.level_epoch
            || !keys.includes(motion.command) || !delta || Math.abs(delta[0]) + Math.abs(delta[1]) !== model.unit) return null;
          local = { ...local, positions: current[0], controls: { [motion.command]: delta },
            controlEvidence: { [motion.command]: motion.afterRef }, evidence: [motion.beforeRef, motion.afterRef] };
        }
        if (new Set(Object.values(local.controls).map(vector => JSON.stringify(vector))).size === 4) {
          const placement = await costBoundedBranchPlacementCooperative(model, current[0], current[1], bounds, execution);
          displacements = placement?.displacement;
          minimumCost = placement?.cost ?? null;
          if (!displacements) return null;
        }
      } catch (error) {
        if (error instanceof BranchRoutingIncomplete) return null;
        throw error;
      }
      const [positions, active] = current, contextKey = (action: NativeCommand) => JSON.stringify([current, action]);
      const measured = (input: string) => !!local.controls[input];
      const triedHere = (input: string) => local.tried.includes(contextKey(plain(input)));
      const unused = keys.filter(input => !measured(input) && !triedHere(input));
      const displaced = displacements?.flatMap((value, index) => value === 0 ? [] : [index]);
      const index = displaced?.includes(active) ? active : displaced?.[0] ?? active;
      const box = branchBbox(positions[index]!, model.bars[index]!.length, model);
      const [l, t, r, b] = box, point: NativePoint = [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
      const select = displaced?.length && index !== active && observation.available_action_refs.includes('ACTION6')
        ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } } : null;
      const magnitude = displacements?.[index];
      const delta: BranchPoint = model.tangent === 0 ? [Math.sign(magnitude ?? 0) * model.unit, 0] : [0, Math.sign(magnitude ?? 0) * model.unit];
      const movement = magnitude && index === active ? keys.find(action => equal(local.controls[action], delta)) : undefined;
      const launch = displaced?.length === 0 ? unused[0] : undefined;
      const learn = !displaced ? unused[0] : undefined;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(local.recalledEvidence ?? [])].filter(value => value !== ref))];
      const trial = launch ? plain(launch) : select ?? (learn ? plain(learn) : null);
      const mode = execution?.reasoningMode ?? (learn ? 'exploration' : 'solving');
      const facts = { routeSupported: !!movement, eligibleProbe: !!trial, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || (strategy !== 'P07' && strategy !== 'P05')) return null;
      const action = strategy === 'P07' ? (movement ? plain(movement) : null) : trial;
      if (!action) return null;
      const selecting = action === select;
      const launching = strategy === 'P05' && !!launch;
      const phase = strategy === 'P07' ? 'align_contributor_to_openings' : launching ? 'test_aligned_propagation'
        : selecting ? 'select_unaligned_contributor' : 'learn_contributor_control';
      const probeExplanation = launching || phase === 'learn_contributor_control'
        ? explainOrderedControlProbe(action.action_ref, keys, 'with the bars in these positions and the same bar highlighted',
          measured, triedHere)
        : null;
      const attempt = contextKey(action);
      if (local.tried.includes(attempt)) return null;
      const label = branchAlignmentStrategies[phase], parent = 'G_official_completion';
      const objective = { kind: 'align_branches_with_openings', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['straight_contributors', 'receiving_openings'], parentObjective: parent, satisfactionContract: 'official_progress_after_propagation' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `branch-alignment:${need.id}`;
      const expected: BranchState | null = selecting ? [positions, index] : strategy === 'P07' ? [positions.map(([x, y], i): BranchPoint =>
        i === index ? [x + delta[0], y + delta[1]] : [x, y]), active] : null;
      const actions = [action], binding = selecting && await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
      const approach: BranchState[] = expected && strategy === 'P07' ? [expected] : [];
      if (approach.length && magnitude) {
        const length = Math.min(remaining, maximumCommittedActions, Math.floor(Math.abs(magnitude) / model.unit));
        for (let count = 2; count <= length; count++) {
          if (local.tried.includes(JSON.stringify([approach.at(-1), action]))) break;
          approach.push([positions.map(([x, y], member): BranchPoint =>
            member === index ? [x + delta[0] * count, y + delta[1] * count] : [x, y]), active]);
          actions.push(action);
        }
      }
      const planned = positions[index]!.map((coordinate, axis) => coordinate + (axis === model.tangent ? magnitude ?? 0 : 0)) as BranchPoint;
      const steps = actions.map((input, i) => {
        const projected = approach[i];
        const rays = projected && branchPropagated(projected[0].map(position => position[model.tangent] / model.unit), model);
        const predicted = rays ? model.goals.filter(goal => rays.has(goal)).length : undefined;
        const launchDescription = launching ? launchExplanation(model.goals.length) : null;
        const priorLaunch = launching ? local.recalledEvidence?.at(-1) : undefined;
        const description = launchDescription ? {
          ...launchDescription,
          why: `${launchDescription.why} ${probeExplanation!.why}`,
          alternatives: probeExplanation!.alternatives,
          ...(priorLaunch ? { primaryEvidence: priorLaunch } : {}),
        } : projected ? {
          why: `The bar needs to reach ${boardPoint(planned)} to direct the branches toward the marked openings. This move prepares that alignment.`,
          expected: `Check the bar at ${boardPoint(projected[0][index]!)}. The geometry at that position projects ${predicted} of ${model.goals.length} openings. The launch will test the flow.`,
          ...(local.controlEvidence?.[input.action_ref] ? { primaryEvidence: local.controlEvidence[input.action_ref] } : {}),
        } : selecting ? {
          why: `The next alignment needs the bar at ${boardPoint(positions[index]!)} to move toward ${boardPoint(planned)}.`,
          expected: 'Check that the highlight moves to that bar before moving it.',
        } : {
          why: `${probeExplanation!.why} SIC needs to measure how this command moves the selected bar so it can line it up with the openings.`,
          expected: 'Check where the bar moves and whether the same piece stays highlighted.',
          alternatives: probeExplanation!.alternatives,
        };
        return { action: input, expected_after: projected ?? null, resolutionExplanation: { ...description, evidence,
          choice: branchAlignmentChoice({ variant: 'linear', phase: launching ? 'launch' : selecting ? 'select' : projected ? 'move' : 'learn',
            total: model.goals.length, projected: predicted ?? null, final: displacements ? model.goals.length : null,
            remainingPieces: Math.max(0, (displaced?.length ?? 0) - 1), moves: magnitude ? Math.abs(magnitude) / model.unit - i : null,
            emitting: false, deflecting: false, measuredControls: Object.keys(local.controls).length,
            untestedControls: unused.length, carried: false, model, positions: i ? approach[i - 1]?.[0] ?? positions : positions,
            step: { command: input.action_ref, ...(probeExplanation ? { untested: unused } : {}),
              ...(!launching ? { piece: { shape: model.tangent === 0 ? 'horizontal' : 'vertical',
                from: (i ? approach[i - 1]![0] : positions)[index]!, ...(displacements ? { target: planned } : {}),
                ...(projected ? { landing: projected[0][index]! } : {}) } } : {}) },
            placements: displacements ?? null, projection: projected ?? null, minimumCost: minimumCost === null ? null : minimumCost - i }, evidence) },
          ...(binding ? { point_binding: binding } : {}) };
      });
      return { status: 'proposed', kind: family, actions, local, current, expected, approach, attempt, launch: launching, needId: need.id,
        steps,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Deliver every branch to a receiving opening', mode,
          situation: launching ? (model.sources.length > 1
            ? 'The visible sources feed a shared network. The launch checks that their combined branches reach the measured openings.'
            : 'The measured positions satisfy the proposed geometry. The launch tests whether propagation follows it.') : label,
          agenda: [], evidence, triggerCard: decision.receipt.workflow, contributor: box, goals: model.goal_boxes.slice(0, 6) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (isDirected(proposal)) {
        const next = proposal.moves[index - 1];
        const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
          : !!next && proposal.directedPlan.epoch === observation.level_epoch
            && verifyDirectedBranches(packet.frame_rows, proposal.directedPlan.layout, next.positions, next.focused);
        return { admitted, reason: admitted ? 'oriented_branch_setup_confirmed' : 'oriented_branch_setup_changed' };
      }
      const previous = index > 0 && !isStacked(proposal) ? proposal.approach[index - 1] : null;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!previous && proposal.binding?.level_epoch === observation.level_epoch && !isStacked(proposal)
          && equal(branchReadState(packet.frame_rows, proposal.local.model, previous[0]), previous);
      return { admitted, reason: admitted ? 'current_contributor_positions_bound' : 'current_contributor_positions_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isDirected(proposal)) {
        const move = proposal.moves[index];
        const matched = !proposal.launch && before.level_epoch === after.level_epoch && !!move
          && verifyDirectedBranches(second, proposal.directedPlan.layout, move.positions, move.focused);
        return { matched, seal_prefix: !matched, reason: 'compare_oriented_branch_setup_return' };
      }
      if (isStacked(proposal)) {
        const { layout, positions, focused, controls } = proposal.stackedPlan;
        if (proposal.launch && after.levels_completed > before.levels_completed) {
          confirmed = { epoch: before.level_epoch, axis: 1, unit: layout.unit, sources: 2,
            controls: Object.fromEntries(Object.entries(controls).map(([key, [dx, dy]]) => [key, [dx * layout.unit, dy * layout.unit]])),
            evidence: [...proposal.stackedPlan.evidence.slice(-4), after.observation_ref] };
        }
        const matched = !proposal.launch && verifyStackedBranchLayout(second, layout, positions, focused);
        return { matched, seal_prefix: true, reason: matched ? 'observed_stacked_contributor_positions' : 'stacked_projection_contradicted' };
      }
      const expected = proposal.approach[index] ?? proposal.expected;
      const matched = expected ? equal(branchReadState(second, proposal.local.model, expected[0]), expected) : null;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length, reason: 'compare_contributor_return' };
    },
    async record(before, after, issued, first: NativeRows, second, proposal, index, frames, execution) {
      const won = after.levels_completed > before.levels_completed;
      if (isDirected(proposal)) {
        if (won) {
          directed = { ...proposal.directedPlan, evidence: [...proposal.directedPlan.evidence.slice(-5), after.observation_ref] };
          const completion = proposal.launch ? reviewBranchFill(before, after, first, second, frames ?? [],
            directedBranchOpenings(proposal.directedPlan.layout)) : undefined;
          return { events: [], reviewEvidence: 'The directed branch projection was followed by official progress.', ...completion };
        }
        const local = index > 0 && directed?.epoch === before.level_epoch ? directed : proposal.directedPlan;
        const move = proposal.moves[index]!;
        const matched = !proposal.launch && before.level_epoch === after.level_epoch
          && verifyDirectedBranches(second, local.layout, move.positions, move.focused);
        directed = { ...local, ...(matched ? move : {}), stopped: !matched,
          evidence: [...new Set([...local.evidence.slice(-5), after.observation_ref])] };
        if (proposal.launch || before.level_epoch !== after.level_epoch) return { events: [] };
        if (!matched) return { events: [], reviewEvidence: 'The expected piece positions and highlight could not be confirmed.' };
        const gridPoint = (position: number): NativePoint => [position % local.layout.width, Math.floor(position / local.layout.width)];
        const evidence = describeBranchReturn([local.positions.map(gridPoint), local.focused],
          [move.positions.map(gridPoint), move.focused], gridSquare);
        const { layout } = local;
        const shape = layout.pieces[move.focused]!.offsets;
        const focus = [{ box: directedBranchBox(layout, local.positions[move.focused]!, shape), label: 'Piece before the action' },
          { box: directedBranchBox(layout, move.positions[move.focused]!, shape), label: 'Piece after the action' }];
        const resolutionAnimation = local.positions[move.focused] === move.positions[move.focused] ? undefined
          : observedTrackedRegions(frames ?? [], second, focus);
        return { events: [], reviewEvidence: evidence, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (isStacked(proposal)) {
        const { layout, positions, focused } = proposal.stackedPlan;
        const completion = won && proposal.launch ? reviewBranchFill(before, after, first, second, frames ?? [],
          layout.targets.map(x => ({ box: stackedBranchBox(layout, [x, layout.terminal], 1), direction: [0, 1] }))) : undefined;
        if (before.level_epoch !== after.level_epoch) return { events: [], ...completion };
        const matched = !proposal.launch && verifyStackedBranchLayout(second, layout, positions, focused);
        stacked = { ...proposal.stackedPlan,
          evidence: [...proposal.stackedPlan.evidence.slice(-5), after.observation_ref], stopped: !matched };
        if (proposal.launch) return { events: [], ...completion };
        return { events: [], reviewEvidence: matched ? describeBranchReturn(proposal.current, [positions, focused], gridSquare)
          : 'The expected piece positions and highlight could not be confirmed.', ...completion };
      }
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const current = proposal.approach[index - 1] ?? proposal.current;
      const expected = proposal.approach[index] ?? proposal.expected;
      const controls = { ...local.controls };
      const completion = won && proposal.launch ? reviewBranchFill(before, after, first, second, frames ?? [],
        local.model.goal_boxes.map(box => ({ box, direction: local.model.axis === 0 ? [local.model.sign, 0] : [0, local.model.sign] }))) : undefined;
      if (won && proposal.launch && Object.keys(controls).length === 4) {
        const { axis, unit, sources } = local.model;
        confirmed = { epoch: before.level_epoch, axis, unit, sources: sources.length, controls,
          evidence: [...new Set([...(local.recalledEvidence ?? []), ...Object.values(local.controlEvidence ?? {}), after.observation_ref])].slice(-5) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      let next: BranchState | null = null;
      try {
        next = branchReadState(second, local.model, expected?.[0] ?? current[0]) ??
          await boundedBranchObservedStateCooperative(after, local.model, current[0], bounds, execution);
      } catch (error) {
        if (!(error instanceof BranchRoutingIncomplete)) throw error;
      }
      const reviewEvidence = next && !proposal.launch ? describeBranchReturn(current, next, boardPoint) +
        (expected && !equal(next, expected) ? ' The return differs from the projected movement or selection.' : '') : undefined;
      if (local.recalledEvidence && controls[issued.action_ref] && expected && !equal(next, expected)) {
        state = { ...local, controls: {}, positions: next?.[0] ?? current[0], recalledEvidence: null, controlEvidence: {},
          tried: [], evidence: [after.observation_ref], stopped: !next };
        return { events: [], reviewEvidence, ...completion };
      }
      const controlEvidence = { ...local.controlEvidence };
      if (next && issued.action_ref !== 'ACTION6') {
        const [positions, active] = current;
        const moved = positions.flatMap((point, index) => equal(point, next![0][index]) ? [] : [index]);
        if (moved.length === 1 && moved[0] === active) {
          const [x, y] = positions[active]!, [nx, ny] = next[0][active]!;
          if ((x === nx) !== (y === ny)) {
            controls[issued.action_ref] = [nx - x, ny - y];
            controlEvidence[issued.action_ref] ??= after.observation_ref;
          }
        }
      }
      const attempt = index === 0 ? proposal.attempt : JSON.stringify([current, issued]);
      state = { ...local, controls, controlEvidence, positions: next?.[0] ?? current[0], stopped: !next || proposal.launch,
        tried: [...local.tried, attempt], evidence: [...local.evidence.slice(-4), after.observation_ref] };
      const learnedControl = !expected && !proposal.launch && !local.controls[issued.action_ref] && controls[issued.action_ref];
      return { events: [], reviewEvidence, ...completion, ...(learnedControl && reviewEvidence
        ? { resolutionFinding: { verdict: 'supported', observed: reviewEvidence } } : {}) };
    },
    state: () => ({ state, confirmed, stacked, ...(directed ? { directed } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      stacked = structuredClone(value.stacked as StackedState | null ?? null);
      directed = structuredClone(value.directed as DirectedState | undefined) ?? null;
      confirmed = structuredClone((value.confirmed ?? null) as ConfirmedControls | null);
    },
  };
}
