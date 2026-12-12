import { completesPortPairing, pairingObservation, shapeObservation } from './port-pairing-return.ts';
import { portPairingChoiceRationale, portPairingLandmarks } from './choice-port-pairing.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeCompletionWitness, NativeExecution, NativeFamily, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { assemblePorts, closestPortPoseMatches, compatiblePorts, inferPortPoses, measurePortLayout, placedPorts, portAccessPath, portAgreement, portCells,
  updatePorts, type PortModel, type PortPose } from '../logos-engine/v6-port-assembly.ts';
import { PointSet, pointKey, type Point, type PointSetState } from '../logos-engine/v6-point-set.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { motionIntoFootprint } from './observed-translation.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { measureGeometryControl, measureSelectedGeometryControl, observeGeometryControl, type GeometryControl } from './port-geometry-control.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { publicActionLabels } from './public-command-label.ts';

export const portPairingId = 'sic_port_pairing';
export const learnPortPairingId = 'sic_connect_pieces_after_observed_motion';
export const portPairingStrategies = {
  learn_piece_motion: 'Measure the movement of the active piece',
  test_piece_geometry: 'Test the separate cell attached to a piece and measure how the piece changes',
  reveal_piece_connectors: 'Select a piece to reveal its connection points',
  orient_piece_for_matching: 'Rotate the piece toward a paired arrangement',
  translate_piece_for_matching: 'Move the piece toward paired connection points',
} as const;
const graph = compileStrategyGraph({ id: 'pair_connectors_with_disjoint_shapes', version: 1, order: 'FALLBACK',
  priorities: ['test_piece_geometry', 'translate_piece_for_matching', 'orient_piece_for_matching', 'reveal_piece_connectors', 'learn_piece_motion'],
  strategies: {
    test_piece_geometry: [{ fact: 'geometryControl', expected: true, label: 'A separate cell is attached to a single piece with visible connectors' }],
    learn_piece_motion: [{ fact: 'calibration', expected: true, label: 'Some directions have no measured effect on the selected piece' }],
    reveal_piece_connectors: [{ fact: 'selection', expected: true, label: 'The needed piece differs from the active piece' }],
    orient_piece_for_matching: [{ fact: 'orientation', expected: true, label: 'The paired arrangement requires the piece to turn' }],
    translate_piece_for_matching: [{ fact: 'translation', expected: true, label: 'A route leads to the paired arrangement using measured displacements' }],
  },
}, ['geometryControl', 'calibration', 'selection', 'orientation', 'translation']);

type Strategy = keyof typeof portPairingStrategies;
export const portPairingCardStrategies = { ...portPairingStrategies, P02: navigationPrimitives.P02, P05: navigationPrimitives.P05 };
type Local = { epoch: number; model: PortModel; poses: readonly PortPose[]; active: number | null; motion: Record<string, Point>;
  rotate: { action: string; turn: number } | null; attempts: string[]; evidence: string[]; blockedOverlap: boolean; stopped: boolean; frame: string;
  control?: GeometryControl | null; reshaped?: boolean;
  motionProofRefs?: Record<string, string>; rotationProofRef?: string };
type Choice = { command: NativeCommand; part: number | null; expected?: readonly PortPose[]; overlapping?: boolean };
type Saved = Omit<Local, 'model'> & { model: StoredModel };
type Proposal = NativeProposal & { local: Saved; choices: Choice[]; strategy: Strategy; needId: string };
type StoredModel = Omit<PortModel, 'bodies'> & { bodies: { material: PointSetState; ports: PointSetState; known: boolean }[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const packModel = (model: PortModel): StoredModel => ({ ...model,
  bodies: model.bodies.map(body => ({ ...body, material: body.material.state(), ports: body.ports.state() })) });
const unpackModel = (model: StoredModel) => ({ ...model,
  bodies: model.bodies.map(body => ({ ...body, material: PointSet.restore(body.material), ports: PointSet.restore(body.ports) })) }) as PortModel;
const command = (action_ref: string): NativeCommand => ({ action_ref, data: {} });
const contextKey = (frame: string, action: string, part: number | null) => JSON.stringify([frame, action, part]);
const centerOf = (model: PortModel, [x, y]: Point): Point => [model.phase[0] + x * model.unit + Math.floor(model.unit / 2),
  model.phase[1] + y * model.unit + Math.floor(model.unit / 2)];

function tileBounds(model: PortModel, cells: PointSet): NativeBox {
  const xs = [...cells].map(([x]) => model.phase[0] + x * model.unit);
  const ys = [...cells].map(([, y]) => model.phase[1] + y * model.unit);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) + model.unit - 1, Math.max(...ys) + model.unit - 1];
}

const gridCellLabel = ([column, row]: Point) => `row ${row + 1}, column ${column + 1}`;
const positionLabel = ([, x, y]: PortPose) => gridCellLabel([x, y]);
const rotationNames: Readonly<Record<number, string>> = {
  1: 'a quarter turn clockwise', 2: 'a half turn', 3: 'a quarter turn counterclockwise',
};
const directionNames: Readonly<Record<string, string>> = {
  ACTION1: 'up', ACTION2: 'down', ACTION3: 'left', ACTION4: 'right',
};

function describeGridDisplacement([dx, dy]: Point) {
  const distance = (count: number, negative: string, positive: string) =>
    `${Math.abs(count)} ${Math.abs(count) === 1 ? 'cell' : 'cells'} ${count < 0 ? negative : positive}`;
  return [dx && distance(dx, 'left', 'right'), dy && distance(dy, 'up', 'down')].filter(Boolean).join(' and ');
}

function describeConnectorSelection(model: PortModel, poses: readonly PortPose[], part: number, wasKnown: boolean,
  moved: boolean, returned: NativeRows, frames: readonly NativeRows[]) {
  const pose = poses[part]!;
  const raw = portCells(returned, model), [material] = placedPorts(model, part, pose);
  const visible = material.sorted().filter(point => raw.get(pointKey(point))?.value === model.marker);
  const selection = `The piece at ${positionLabel(pose)} changed appearance.${moved ? ' The pieces also moved or turned during the click.' : ' All pieces kept their positions.'}`;
  const markers = visible.length
    ? `${wasKnown ? 'The selected piece shows' : 'SIC measured'} ${visible.length} ${visible.length === 1 ? 'connector marker' : 'connector markers'} at ${visible.map(gridCellLabel).join(' and ')}.`
    : 'The marker check for this piece remains open after the click.';
  const missing = model.bodies.flatMap((body, index) => body.known ? [] : [positionLabel(poses[index]!)]);
  const pending = missing.length === 1 ? `The piece at ${missing[0]} still needs its connector positions measured.`
    : missing.length ? `Connector positions still need measuring on the pieces at ${missing.join(' and ')}.`
      : 'SIC now has measured connectors for every piece and can compare possible pairings.';
  const observed = [selection, markers, pending].join(' ');
  const verdict = moved ? 'refuted' : visible.length ? 'supported' : 'undecided';
  const resolutionAnimation = observedTrackedRegions(frames, returned, [
    { label: 'Selected piece', box: tileBounds(model, material) },
    ...visible.slice(0, 3).map(point => ({ label: `Connector at ${gridCellLabel(point)}`, box: tileBounds(model, new PointSet([point])) })),
  ]);
  return { events: [], reviewEvidence: observed, resolutionFinding: { verdict, observed } as const,
    ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

function describePortStep(strategy: Strategy, step: Choice, prior: readonly PortPose[], plan: {
  pairing?: string; target?: PortPose; movesLeft: number; allowsOverlap: boolean;
  unseenCommands: string[]; measuredTurn?: number; lastMotion?: [string, Point];
}) {
  if (strategy === 'learn_piece_motion') {
    const input = step.command.action_ref, name = publicActionLabels[input] ?? input, direction = directionNames[input];
    const choice = plan.unseenCommands.length > 1
      ? `${name} is next in the test order (${plan.unseenCommands.join(', ')}).` : `${name} is the remaining unmeasured command.`;
    if (step.part === null) return {
      why: `${choice} To plan a fit between the connectors, SIC first needs to see which piece responds.`,
      expected: 'Compare each piece’s position and orientation after the command.',
    };
    const previous = plan.lastMotion
      ? `The measured response to ${publicActionLabels[plan.lastMotion[0]] ?? plan.lastMotion[0]} is a move of ${describeGridDisplacement(plan.lastMotion[1])}. `
      : '';
    const piece = `the piece with its top-left corner at ${positionLabel(prior[step.part]!)}`;
    const test = direction ? `Check whether ${piece} moves ${direction} and measure how far.`
      : `Check whether ${piece} moves or turns when this command is used.`;
    return {
      why: `${previous}${choice} SIC needs to measure its effect before using it to line up the connectors.`,
      expected: `${test} Compare the other pieces for any change.`,
    };
  }
  if (strategy === 'test_piece_geometry') return {
    why: 'The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.',
    expected: 'Compare the selected piece and its connection points while the other pieces keep their positions.',
  };
  if (strategy === 'reveal_piece_connectors') {
    const selected = step.part === null ? undefined : prior[step.part];
    const piece = selected ? `the piece at ${positionLabel(selected)}` : 'the piece';
    return {
      why: plan.pairing ? `Select ${piece} so it can move next. ${plan.pairing}`
        : `SIC selects ${piece}, the first piece whose connector positions are still unmeasured. Visible markers will let SIC check how it pairs with other pieces.`,
      expected: plan.pairing ? 'Check that the selection changes and the pieces keep their positions.'
        : 'Look for connector markers on the selected piece while the pieces keep their positions.',
    };
  }
  const part = step.part;
  const target = plan.target;
  if (strategy === 'orient_piece_for_matching' && target) {
    const turn = rotationNames[plan.measuredTurn ?? 0];
    return { why: `${plan.pairing} ${turn ? 'The measured turn is available to change its orientation toward that fit.'
      : 'This is the remaining unmeasured command. Try it to see whether it turns the selected piece.'}`,
    expected: turn ? `Check for ${turn} of the selected piece while the other pieces stay in place.`
      : 'Check whether the selected piece turns and whether the other pieces stay in place.' };
  }
  const from = part === null ? undefined : prior[part];
  const to = part === null ? undefined : step.expected?.[part];
  if (!from || !to || !target) return undefined;
  const route = step.overlapping ? 'This step tests whether the piece can move through a temporary overlap.'
    : plan.allowsOverlap ? 'No route with the solid parts separated was found. This step approaches the overlap to be tested.'
    : `The shortest route found with the solid parts separated has ${plan.movesLeft} ${plan.movesLeft === 1 ? 'move' : 'moves'} left, including this one.`;
  return { why: `${plan.pairing} ${route}`,
    expected: `Check that the top-left corner of the piece moves from ${positionLabel(from)} to ${positionLabel(to)} on the grid while the other pieces stay in place.`,
  };
}

function describePairingTarget(local: Local, goal: readonly PortPose[], part: number): string {
  const target = goal[part]!;
  const attachment = placedPorts(local.model, part, target)[1].sorted();
  const points = attachment.slice(0, 2).map(gridCellLabel).join(' and ');
  const remaining = attachment.length > 2 ? ` and ${attachment.length - 2} other ${attachment.length === 3 ? 'site' : 'sites'}` : '';
  const hasOtherMoves = goal.some((pose, index) => index !== part && !same(pose, local.poses[index]));
  const pairing = attachment.length ? `The projected fit pairs this piece at ${points}${remaining}${hasOtherMoves ? ' once the other pieces also reach their planned positions' : ''}. ` : '';
  return `${pairing}The moving piece's top-left corner needs to reach ${positionLabel(target)} on the grid.`;
}

function selectionChanged(local: Local, part: number, first: NativeRows, second: NativeRows) {
  const a = portCells(first, local.model), b = portCells(second, local.model);
  return [...placedPorts(local.model, part, local.poses[part]!)[0]].some(cell => a.get(pointKey(cell))?.value !== b.get(pointKey(cell))?.value);
}

function acquiredMotion(model: PortModel, ref: string, epoch: number, execution: NativeExecution | undefined) {
  const receipt = execution?.readDirectionalMotion?.();
  if (!receipt || receipt.afterRef !== ref || receipt.levelEpoch !== epoch) return null;
  const candidates = model.poses.flatMap((pose, index) => {
    const [material] = placedPorts(model, index, pose);
    const displacement = motionIntoFootprint(receipt, tileBounds(model, material));
    if (!displacement || Math.abs(displacement[0]) + Math.abs(displacement[1]) !== model.unit
      || !(displacement[0] === 0 || displacement[1] === 0)) return [];
    const move: Point = [displacement[0] / model.unit, displacement[1] / model.unit];
    const previous = [...model.poses];
    previous[index] = [pose[0], pose[1] - move[0], pose[2] - move[1]];
    const prior = execution?.readPriorDirectionalScene?.(rows => portAgreement(rows, model, previous));
    return prior?.scene && prior.beforeRef === receipt.beforeRef ? [{ active: index, move }] : [];
  });
  return candidates.length === 1 ? { ...candidates[0]!, command: receipt.command, beforeRef: receipt.beforeRef } : null;
}

function resumeAfterDirection(local: Local, rows: NativeRows, frame: string, ref: string, execution: NativeExecution | undefined): Local | null {
  const previous = execution?.readPriorDirectionalScene?.(first => portAgreement(first, local.model, local.poses));
  if (!previous?.scene || previous.beforeRef !== local.evidence.at(-1) || previous.afterRef !== ref ||
    previous.levelEpoch !== local.epoch) return null;
  const poses = inferPortPoses(rows, local.model, local.poses);
  const moved = poses?.flatMap((pose, index) => same(pose, local.poses[index]) ? [] : [index]);
  if (!poses || moved?.length !== 1) return null;
  const active = moved[0]!, [beforeTurn, x, y] = local.poses[active]!, [turn, nx, ny] = poses[active]!;
  const move: Point = [nx - x, ny - y];
  if (beforeTurn !== turn || Math.abs(move[0]) + Math.abs(move[1]) !== 1) return null;
  return { ...local, poses, active, motion: { ...local.motion, [previous.command]: move }, frame,
    motionProofRefs: { ...local.motionProofRefs, [previous.command]: same(local.motion[previous.command], move)
      && local.motionProofRefs?.[previous.command] || ref },
    evidence: [...local.evidence.slice(-3), ref] };
}

export function createSicPortPairing(family = portPairingId): NativeFamily<Proposal> {
  const learns = family === learnPortPairingId;
  let state: Local | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const plain = observation.available_action_refs.filter(action => /^ACTION[1-5]$/.test(action)).sort();
      if (remaining < 1 || plain.length < 2 || !observation.available_action_refs.includes('ACTION6')) return null;
      const ref = observation.observation_ref;
      const sameLevel = state?.epoch === observation.level_epoch ? state : null;
      const prior = sameLevel?.frame === observation.frame_hash ? sameLevel
        : learns && sameLevel && !sameLevel.stopped ? resumeAfterDirection(sameLevel, rows, observation.frame_hash, ref, execution) : null;
      if (prior?.stopped || prior && !prior.reshaped && prior.attempts.length >= 48) return null;
      const model = prior?.model ?? measurePortLayout(observation, rows);
      if (!model || model.bodies.length > 5 || model.bodies.some(body => body.material.size > 40 || body.ports.size > 8)) return null;
      const control = prior ? prior.control ?? null : measureGeometryControl(rows, model, model.poses);
      const acquired = learns && !prior && !control ? acquiredMotion(model, ref, observation.level_epoch, execution) : null;
      if (learns && !prior && !acquired && !control) return null;
      const previousControls = control && state?.epoch === observation.level_epoch - 1 && state.model.unit === model.unit ? state : null;
      const local: Local = prior ?? { model, epoch: observation.level_epoch, poses: model.poses, active: acquired?.active ?? null,
        motion: acquired ? { [acquired.command]: acquired.move } : previousControls?.motion ?? {}, rotate: previousControls?.rotate ?? null,
        motionProofRefs: acquired ? { [acquired.command]: ref } : previousControls?.motionProofRefs ?? {},
        ...(previousControls?.rotationProofRef ? { rotationProofRef: previousControls.rotationProofRef } : {}),
        attempts: [], evidence: acquired ? [acquired.beforeRef, ref] : previousControls?.evidence.slice(-3) ?? [],
        blockedOverlap: false, stopped: false, frame: observation.frame_hash, ...(control ? { control } : {}) };
      const { poses, active } = local;
      const unknown = plain.filter(action => !local.motion[action] && action !== local.rotate?.action &&
        !local.attempts.includes(contextKey(observation.frame_hash, action, active)));
      const vectors = new Map(Object.entries(local.motion).filter(([action]) => plain.includes(action)));
      let calibration: Choice | null = null, selection: Choice | null = null, orientation: Choice | null = null, translation: Choice | null = null;
      let reshaping: Choice | null = null;
      let goal: readonly PortPose[] | null = null, part = active;
      let pathLength = 0, allowsOverlap = false;
      const route: Choice[] = [];
      if (control) {
        const [x, y] = centerOf(model, control.cell);
        reshaping = { command: { action_ref: 'ACTION6', data: { x, y } }, part: control.part };
      } else if (active === null || vectors.size < 4 && unknown.length) {
        if (unknown[0]) calibration = { command: command(unknown[0]), part: active };
      } else {
        const hidden = model.bodies.findIndex(body => !body.known);
        if (hidden >= 0) part = hidden;
        else {
          goal = assemblePorts(model, poses, active, local.rotate?.turn ?? null, model.bodies.length > 3 ? 50_000 : Infinity);
          if (!goal) return null;
          const off = poses.flatMap((pose, index) => same(pose, goal![index]) ? [] : [index]);
          if (!off.length) return null;
          part = off.includes(active) ? active : off[0]!;
        }
        const current = poses[part]!;
        if (part !== active) {
          const [material, connectors] = placedPorts(model, part, current);
          const cell = material.difference(connectors).sorted()[0];
          if (!cell) return null;
          const [x, y] = centerOf(model, cell);
          selection = { command: { action_ref: 'ACTION6', data: { x, y } }, part, expected: poses };
        } else if (goal) {
          const target = goal[part]!;
          if (current[0] !== target[0]) {
            const rotate = local.rotate?.action ?? (unknown.length === 1 ? unknown[0] : null);
            if (rotate) orientation = { command: command(rotate), part };
          } else {
            const separated = portAccessPath(model, poses, part, target, vectors);
            const path = separated ??
              (!local.blockedOverlap ? portAccessPath(model, poses, part, target, vectors, true) : null);
            allowsOverlap = !separated && !!path;
            pathLength = path?.length ?? 0;
            const other = new Map(poses.flatMap((pose, index) => index === part ? [] : [[index, pose] as const]));
            let [turn, x, y] = current;
            const allowance = local.reshaped ? remaining : Math.min(remaining, 48 - local.attempts.length);
            for (const action of path?.slice(0, Math.min(allowance, maximumCommittedActions)) ?? []) {
              const [dx, dy] = vectors.get(action)!;
              x += dx;
              y += dy;
              const expected = [...poses];
              expected[part] = [turn, x, y];
              const overlapping = !compatiblePorts(model, part, expected[part]!, other);
              const next = { command: command(action), part, expected, overlapping };
              if (overlapping && route.length) break;
              route.push(next);
              if (overlapping) break;
            }
            translation = route[0] ?? null;
          }
        }
      }
      const unused = (choice: Choice | null) => choice && !local.attempts.includes(contextKey(observation.frame_hash, choice.command.action_ref, choice.part));
      const evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const { selected, entries } = resolveStrategyGraph({ graph, mode: 'active', facts: {
        geometryControl: { value: !!unused(reshaping), evidence },
        calibration: { value: !!unused(calibration), evidence }, selection: { value: !!unused(selection), evidence },
        orientation: { value: !!unused(orientation), evidence }, translation: { value: !!unused(translation), evidence },
      }, planners: { test_piece_geometry: () => reshaping, learn_piece_motion: () => calibration, reveal_piece_connectors: () => selection,
        orient_piece_for_matching: () => orientation, translate_piece_for_matching: () => translation } });
      if (!selected) return null;
      const strategy = selected.id, choice = selected.plan, label = portPairingStrategies[strategy], parent = 'G_official_completion';
      const mode = execution?.reasoningMode ?? 'exploration';
      const repeated = strategy === 'translate_piece_for_matching' ||
        (strategy === 'orient_piece_for_matching' && local.rotate?.action === choice.command.action_ref);
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = repeated ? 'P02' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const selectedStrategy = learns ? primitive : strategy;
      const objective = { kind: 'pair_visible_connectors', scope: ref.split(':revision:', 1)[0]!, subjects: ['rigid_pieces', 'matching_connectors'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_pairing_disjoint_pieces' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `port-pairing:${need.id}`, choices = choice === translation ? route : [choice];
      const actions = choices.map(step => step.command);
      const pairing = goal && choice.part !== null ? describePairingTarget(local, goal, choice.part) : undefined;
      const target = goal && choice.part !== null ? goal[choice.part] : undefined;
      const unseenCommands = unknown.map(action => publicActionLabels[action] ?? action);
      const lastMotion = strategy === 'learn_piece_motion' ? Object.entries(local.motion).at(-1) : undefined;
      const binding = choice === selection || choice === reshaping
        ? await ObservedInputDomain.makeLocusWitness(observation, rows, [choice.command.data.x!, choice.command.data.y!], { reason: label, evidence }) : undefined;
      if ((learns && strategy === 'reveal_piece_connectors' || strategy === 'test_piece_geometry') && !binding) return null;
      return { status: 'proposed', kind: family, actions, local: { ...local, model: packModel(model) }, choices, strategy, needId: need.id,
        steps: choices.map((step, index) => {
          const explanation = describePortStep(strategy, step, choices[index - 1]?.expected ?? poses, {
            pairing, target, unseenCommands, lastMotion, allowsOverlap, movesLeft: pathLength - index,
            measuredTurn: local.rotate?.action === choice.command.action_ref ? local.rotate.turn : undefined,
          });
          return { action: step.command, expected_after: null, ...(binding ? { point_binding: binding } : {}),
            resolutionExplanation: { ...explanation, evidence,
              ...(strategy === 'orient_piece_for_matching' && local.rotate?.action === step.command.action_ref && local.rotationProofRef
                ? { primaryEvidence: [local.rotationProofRef] } : {}),
              choice: portPairingChoiceRationale({ strategy, input: step.command.action_ref,
              part: step.part, active, poses: choices[index - 1]?.expected ?? poses, expected: step.expected, goal, unknown,
              ...portPairingLandmarks(model, choices[index - 1]?.expected ?? poses, step.part, goal,
                local.rotate?.action === step.command.action_ref ? local.rotate.turn : undefined),
              ...(step.command.data.x !== undefined && step.command.data.y !== undefined
                ? { point: [step.command.data.x, step.command.data.y] as const } : {}),
              knownBodies: model.bodies.map(body => body.known), connectionCounts: model.bodies.map(body => body.ports.size),
              measuredTurn: local.rotate?.action === step.command.action_ref ? local.rotate.turn : undefined, motion: local.motion,
              rotationProofRef: local.rotate?.action === step.command.action_ref ? local.rotationProofRef : undefined,
              ...(lastMotion ? { lastMotion: { input: lastMotion[0], delta: lastMotion[1], proofRef: local.motionProofRefs?.[lastMotion[0]] } } : {}),
              allowsOverlap, overlapping: !!step.overlapping, movesLeft: pathLength - index, control }, evidence) } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy: selectedStrategy, need: 'Pair the connectors while keeping the solid parts separate',
          mode: learns ? mode : strategy === 'learn_piece_motion' || strategy === 'test_piece_geometry' ? 'exploration' : 'solving',
          situation: choice.overlapping ? 'The direct route is blocked. This step tests a temporary overlap before the final fit.' : label,
          ...(decision ? { triggerCard: decision.receipt.workflow } : {}),
          agenda: entries, evidence, pieces: poses.map((pose, index) => tileBounds(model, placedPorts(model, index, pose)[0])) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy: selectedStrategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const expected = proposal.choices[index - 1]?.expected;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!expected && proposal.local.epoch === observation.level_epoch
          && portAgreement(packet.frame_rows, unpackModel(proposal.local.model), expected);
      return { admitted, reason: admitted ? 'connector_arrangement_bound' : 'connector_arrangement_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { local, strategy } = proposal, choice = proposal.choices[index]!;
      const measured = { ...local, model: unpackModel(local.model) };
      if (strategy === 'test_piece_geometry' && local.control) {
        const changed = observeGeometryControl(after, first, second, measured.model, local.poses, local.control);
        const matched = !!changed;
        return { matched, seal_prefix: true,
          ...(changed ? { resolutionObservation: shapeObservation(family, measured.model, local.poses, local.control,
            changed, before.observation_ref, after.observation_ref) } : {}),
          reason: matched ? 'piece_geometry_changed_at_local_control' : 'local_control_did_not_verify_piece_geometry',
          observed: matched ? 'The selected piece changed shape while the other pieces kept their positions.'
            : 'The return did not verify a shape change caused by the attached cell.' };
      }
      const matched = choice.expected ? portAgreement(second, measured.model, choice.expected) &&
        (strategy !== 'reveal_piece_connectors' || selectionChanged(measured, choice.part!, first, second)) : null;
      let observed: string | undefined;
      // A multi-command route may still be open. Bind the current step,
      // never the last pose of that route, to its own public return.
      let resolutionObservation: ReturnType<typeof pairingObservation> | undefined;
      if (strategy === 'reveal_piece_connectors' && matched && choice.expected) {
        // Bind the poses and the knowledge *before* updatePorts learns the marks.
        resolutionObservation = pairingObservation(measured.model, local.poses, choice.expected,
          before.observation_ref, after.observation_ref);
      }
      if (strategy === 'translate_piece_for_matching' && matched && choice.expected) {
        resolutionObservation = pairingObservation(measured.model, proposal.choices[index - 1]?.expected ?? local.poses,
          choice.expected, before.observation_ref, after.observation_ref);
      }
      if (strategy === 'learn_piece_motion') {
        const matches = closestPortPoseMatches(second, measured.model, local.poses);
        const poses = matches.length === 1 ? matches[0] : undefined;
        if (poses) resolutionObservation = pairingObservation(measured.model, local.poses, poses,
          before.observation_ref, after.observation_ref);
        const moved = (poses ?? []).flatMap(([rotation, x, y], i) => {
          const [previous, px, py] = local.poses[i]!;
          if (rotation === previous && x === px && y === py) return [];
          const shift = describeGridDisplacement([x - px, y - py]);
          const turn = rotationNames[(rotation - previous + 4) % 4];
          const effects = [shift && `moved ${shift}`, turn && `made ${turn}`].filter(Boolean).join(' and ');
          return [`The piece with its top-left corner at ${gridCellLabel([px, py])} ${effects}.`];
        });
        observed = !poses ? matches.length
          ? `The returned board fits ${matches.length} arrangements tied for the smallest change from the earlier positions. The command's exact movement remains open.`
          : 'The returned board falls outside the arrangements predicted by moving or turning one tracked piece. The command’s effect remains open.'
          : !moved.length ? 'The tracked pieces stayed in the same positions and orientations.'
          : [moved.join(' '), moved.length < poses.length ? 'The other tracked pieces kept their positions and orientations.' : '']
            .filter(Boolean).join(' ');
      } else if (strategy === 'translate_piece_for_matching' && choice.part !== null && choice.expected) {
        const landing = positionLabel(choice.expected[choice.part]!);
        observed = !matched ? 'The visible arrangement differs from the projected move. SIC ends this route and checks the new arrangement.'
          : choice.overlapping ? `The visible arrangement matches the projected overlap with the moving piece's top-left corner at ${landing} on the grid.`
          : `The moved piece's top-left corner reached ${landing} on the grid. The other pieces kept their positions.`;
      } else if (strategy === 'reveal_piece_connectors') {
        observed = matched ? 'The selected piece changed appearance while the pieces kept their positions.'
          : 'The return did not verify a selection change for this piece.';
      }
      return { matched, seal_prefix: !matched || index + 1 >= proposal.choices.length, reason: 'compare_visible_rigid_piece_poses',
        ...(resolutionObservation ? { resolutionObservation } : {}), ...(observed ? { observed } : {}) };
    },
    record(before, after, issued, first, second, proposal, index, frames) {
      const { local: saved, strategy } = proposal, choice = proposal.choices[index]!;
      let completion: { resolutionCompletion: NativeCompletionWitness; reviewEvidence: string;
        resolutionObservation: ReturnType<typeof pairingObservation> } | undefined;
      if (after.levels_completed > before.levels_completed && strategy === 'translate_piece_for_matching' && choice.expected) {
        const model = unpackModel(saved.model);
        const expected = choice.expected;
        const pairs = completesPortPairing(model, expected);
        if (pairs && !portAgreement(first, model, expected)) {
          const positions = proposal.choices[index - 1]?.expected ?? saved.poses;
          const regions = [...positions, ...expected].map((pose, i) => tileBounds(model, placedPorts(model, i % positions.length, pose)[0]));
          const resolutionCompletion = observedCompletionFrame(frames ?? [], encloseReturnRegions(regions[0]!, regions.slice(1)),
            frame => portAgreement(frame, model, expected));
          if (resolutionCompletion) completion = { resolutionCompletion,
            resolutionObservation: pairingObservation(model, positions, expected, before.observation_ref,
              after.observation_ref, resolutionCompletion.frameIndex),
            reviewEvidence: `The winning animation shows the predicted piece positions. The connectors measured earlier form ${pairs} ${pairs === 1 ? 'pair' : 'pairs'} in this arrangement, with the solid parts separate.` };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      const local = (index > 0 && state?.frame === before.frame_hash ? state : null) ?? { ...saved, model: unpackModel(saved.model) };
      const { model } = local;
      if (strategy === 'test_piece_geometry' && local.control) {
        const changed = observeGeometryControl(after, first, second, model, local.poses, local.control);
        state = { ...local, ...(changed ? { model: changed.model, poses: changed.model.poses, active: changed.part,
          control: changed.next, reshaped: true } : {}), stopped: !changed, frame: after.frame_hash,
          attempts: [...local.attempts, contextKey(before.frame_hash, issued.action_ref, choice.part)],
          evidence: [...local.evidence.slice(-3), after.observation_ref] };
        return { events: [], ...(changed ? { reviewEvidence: 'The clicked cell changed the piece geometry while the other pieces kept their pose.' } : {}) };
      }
      const predicted = strategy === 'translate_piece_for_matching' && choice.expected &&
        portAgreement(second, model, choice.expected) && !portAgreement(second, model, local.poses);
      const next = predicted ? choice.expected! : inferPortPoses(second, model, local.poses, strategy === 'learn_piece_motion' ? null : choice.part);
      let active = local.active, rotate = local.rotate, rotationProofRef = local.rotationProofRef;
      const motion = { ...local.motion };
      const motionProofRefs = { ...local.motionProofRefs };
      let control = local.control;
      let selectionObserved = false;
      if (next && strategy === 'reveal_piece_connectors') {
        selectionObserved = selectionChanged(local, choice.part!, first, second);
        active = selectionObserved ? choice.part : null;
        if (active !== null) control = measureSelectedGeometryControl(first, second, model, next, active);
      }
      const moved = next?.flatMap((pose, index) => same(pose, local.poses[index]) ? [] : [index]);
      if (moved?.length === 1) {
        const part = moved[0]!, [oldTurn, x, y] = local.poses[part]!, [turn, nx, ny] = next![part]!;
        active = part;
        if (oldTurn !== turn) {
          const measured = { action: issued.action_ref, turn: (turn - oldTurn + 4) % 4 };
          // Keep the return that established this measured value. A later
          // compatible turn, symmetric image, or selection is not its source.
          rotationProofRef = same(rotate, measured) && rotationProofRef || after.observation_ref;
          rotate = measured;
        } else if ((nx === x) !== (ny === y)) {
          const move: Point = [nx - x, ny - y];
          motionProofRefs[issued.action_ref] = same(motion[issued.action_ref], move)
            && motionProofRefs[issued.action_ref] || after.observation_ref;
          motion[issued.action_ref] = move;
        }
      }
      const selectedKnown = choice.part !== null && model.bodies[choice.part]!.known;
      // Snapshot the old connector map before learning newly visible ports.
      const rotationObservation = next && strategy === 'orient_piece_for_matching'
        ? pairingObservation(model, local.poses, next, before.observation_ref, after.observation_ref) : undefined;
      if (next && active !== null) updatePorts(second, model, next, active);
      state = { ...local, model, active, motion, rotate, motionProofRefs,
        ...(rotationProofRef ? { rotationProofRef } : {}),
        poses: next ?? local.poses, ...(control ? { control } : {}),
        blockedOverlap: local.blockedOverlap || !!choice.overlapping && same(next, local.poses), stopped: !next,
        frame: after.frame_hash, attempts: [...local.attempts, contextKey(before.frame_hash, choice.command.action_ref, choice.part)],
        evidence: [...local.evidence.slice(-3), after.observation_ref] };
      if (strategy === 'reveal_piece_connectors' && choice.part !== null) {
        if (next && selectionObserved && active === choice.part) {
          return describeConnectorSelection(model, next, active, selectedKnown, !!moved?.length, second, frames ?? []);
        }
        const observed = 'The return leaves the selected piece unresolved. SIC will remeasure the arrangement before pairing the connectors.';
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'undecided', observed } };
      }
      if (strategy === 'orient_piece_for_matching' && choice.part !== null) {
        const posed = next?.[choice.part];
        if (!posed) {
          const observed = 'The settled board leaves the orientation unresolved. SIC ended this route and will reassess the pieces.';
          return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'undecided', observed } };
        }
        const turn = (posed[0] - local.poses[choice.part]![0] + 4) % 4;
        const expectedTurn = local.rotate?.action === issued.action_ref ? local.rotate.turn : undefined;
        const name = rotationNames[turn];
        const observed = name ? `The selected piece made ${name}. The other pieces kept their positions.`
          : 'The selected piece kept its orientation. This return does not establish a turn for the command.';
        const verdict = name && (!expectedTurn || expectedTurn === turn) ? 'supported' : 'refuted';
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict, observed },
          ...(rotationObservation ? { resolutionObservation: rotationObservation } : {}) };
      }
      return { events: [], ...completion };
    },
    state: () => ({ state: state && { ...state, model: packModel(state.model) } }),
    restore(value: NativeRecord) {
      const saved = structuredClone(value.state as Saved | null);
      state = saved && { ...saved, model: unpackModel(saved.model) };
    },
  };
}
