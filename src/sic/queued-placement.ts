import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { acquireQueuedField, activeQueueMemberCount, portableQueueHypothesis } from '../logos-engine/v6-queued-field-models.ts';
import { queuedFieldClosure, queuedFieldPlacement, type QueuedFieldValues } from '../logos-engine/v6-queued-field-mechanics.ts';
import { measureQueuedField, queuedFieldBoard, queuedFieldGrid } from '../logos-engine/v6-queued-field-observation.ts';
import { chooseQueuedField } from '../logos-engine/v6-queued-field-search.ts';
import { seekQueueHorizon } from './queue-horizon.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { observedCommandLabel } from './public-command-label.ts';

export const queuedPlacementId = 'sic_queued_placement';
export const learnQueuedPlacementId = 'sic_place_after_observed_queue_controls';
export const queuedPlacementStrategies = {
  test_queue_control: 'Test what this input does to the active group',
  prepare_queued_group: 'Prepare the active group for the projected placement',
  receive_queued_group: 'Place the prepared group and observe which lines clear',
} as const;
const graph = compileStrategyGraph({ id: 'place_groups_in_a_visible_field', version: 1, order: 'FALLBACK',
  priorities: ['receive_queued_group', 'prepare_queued_group', 'test_queue_control'],
  strategies: {
    test_queue_control: [{ fact: 'probe', expected: true, label: 'An input can distinguish the remaining effects on the current group' }],
    prepare_queued_group: [{ fact: 'prepare', expected: true, label: 'A projected placement starts with a measured preparation' }],
    receive_queued_group: [{ fact: 'receive', expected: true, label: 'The current group is ready for its projected placement' }],
  },
}, ['probe', 'prepare', 'receive']);

type Model = Parameters<typeof acquireQueuedField>[0];
type Grid = number[][];
type Preparation = { grid: Grid; column: number; values: number[] };
type Control = { kind: 'translate'; delta: number } | { kind: 'reorder'; permutations: number[][] } | { kind: 'receive' };
type Proposal = NativeProposal & { model: Model; geometry: NativeRecord; preparations: (Preparation | null)[];
  preview: unknown; needId: string; visibleInks?: number[] };
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function explainObservedControl(control: Control, previous: Control | undefined): string {
  if (control.kind === 'receive') return 'An animation frame shows the incoming group settle in its column.';
  if (control.kind === 'translate') {
    const distance = Math.abs(control.delta), direction = control.delta < 0 ? 'left' : 'right';
    return `The group moved ${distance} ${distance === 1 ? 'column' : 'columns'} ${direction} without changing order. The settled cells stayed in place.`;
  }
  const count = control.permutations.length;
  const earlierCount = previous?.kind === 'reorder' ? previous.permutations.length : null;
  const evidence = count === 0 ? 'The new order contradicts the reorderings SIC had kept.'
    : earlierCount !== null && earlierCount > count ? `This narrows the possible reorderings from ${earlierCount} to ${count}.`
    : count === 1 ? 'One reordering fits the observed groups.'
    : `${count} reorderings still fit the observed groups.`;
  return `The group changed order within its column. The settled cells stayed in place. ${evidence}`;
}

function projectPreparation(width: number, rows: readonly number[], empty: number, law: Control | undefined, current: Preparation): Preparation | null {
  if (!law || !(law.kind === 'translate' || law.kind === 'reorder' && law.permutations.length === 1)) return null;
  const column = current.column + (law.kind === 'translate' ? law.delta : 0);
  if (column < 0 || column >= width) return null;
  const grid = structuredClone(current.grid);
  const values = law.kind === 'translate' ? current.values : law.permutations[0]!.map(i => current.values[i]!);
  for (const row of rows) grid[row]![current.column] = empty;
  for (const [index, row] of rows.entries()) grid[row]![column] = values[index]!;
  return { grid, column, values };
}

function visibleQueueInks(scene: NonNullable<ReturnType<typeof measureQueuedField>>, empty: number | null) {
  const preview = scene.preview_alternatives.flatMap((item: { members: number[][] }) => item.members.flat());
  return [...new Set<number>([...scene.grid.flat(), ...preview])]
    .filter(ink => ink !== empty).sort((a, b) => a - b);
}

function fieldBounds(geometry: NonNullable<ReturnType<typeof measureQueuedField>>['geometry']): NativeBox {
  const [left, top] = geometry.origin, [width, height] = geometry.shape;
  const [dx, dy] = geometry.pitch, [cellWidth, cellHeight] = geometry.size;
  return [left, top, left + (width - 1) * dx + cellWidth - 1, top + (height - 1) * dy + cellHeight - 1];
}

function receivedGroup(proposal: Proposal, first: NativeRows, frames: readonly NativeRows[]) {
  const model = proposal.model;
  if (!model || !Number.isInteger(model.empty) || ![-1, 1].includes(model.gravity)) return;
  const scene = measureQueuedField(first, proposal.geometry, activeQueueMemberCount(model));
  if (!scene?.mark) return;
  const { mark, geometry } = scene;
  const placed = queuedFieldPlacement(queuedFieldBoard(scene, model.empty), mark.values, mark.column, model.gravity);
  if (!placed) return;
  const bounds = fieldBounds(geometry);
  const rendered = (board: QueuedFieldValues) => board.map(row => row.map(value => value ?? model.empty));
  const placedGrid = rendered(placed);
  const receipt = (frame: NativeRows) => {
    const phase = measureQueuedField(frame, geometry, mark.values.length);
    return phase && !phase.mark ? phase.grid : null;
  };
  const placement = observedCompletionFrame(frames, bounds, frame => equal(receipt(frame), placedGrid));
  if (!placement) return;
  const clears = (model.closure_models ?? []).map((rule: NativeRecord) => queuedFieldClosure(placed, rule))
    .filter((result: NativeRecord) => result.closed && typeof result.removed === 'number' && result.removed > 0)
    .map((result: NativeRecord) => ({ grid: rendered(result.board as QueuedFieldValues), removed: result.removed as number }));
  for (let index = placement.frameIndex + 1; index < frames.length; index++) {
    const phase = measureQueuedField(frames[index]!, geometry, mark.values.length);
    if (!phase || phase.mark) break;
    const match = clears.find((item: { grid: Grid }) => equal(item.grid, phase.grid));
    if (match) return { placement, clear: { frameIndex: index, beforeFrameIndex: placement.frameIndex, bounds },
      column: mark.column + 1, count: mark.values.length, removed: match.removed };
  }
  return { placement, column: mark.column + 1, count: mark.values.length };
}

export function createSicQueuedPlacement(family = queuedPlacementId): NativeFamily<Proposal> {
  const learns = family === learnQueuedPlacementId;
  let state: Model = null;
  let choose: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) choose = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || observation.available_action_refs.includes('ACTION6')) return null;
      const available = inputs.filter(command => /^ACTION[1-5]$/.test(command.action_ref)).map(command => command.action_ref).sort();
      if (available.length < 3) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const acquired = execution?.observedQueue?.epoch === observation.level_epoch ? execution.observedQueue : null;
      let local = prior ?? (learns ? acquired : null);
      if (learns && !local) return null;
      const scene = measureQueuedField(rows, local?.geometry ?? null, activeQueueMemberCount(local));
      if (!scene?.mark || (!local && !scene.preview_alternatives.length)) return null;
      const visibleInks = !learns ? visibleQueueInks(scene, local?.empty ?? scene.empty_appearance_hypothesis) : undefined;
      // Several visible colors lie outside the active group. A plan for only
      // that group can miss preparations for cascades of those other colors.
      const outsideGroup = visibleInks?.filter(ink => !scene.mark.values.includes(ink)).length ?? 0;
      // The input effects can transfer even when a longer queue horizon is
      // unnecessary. Revalidate each retained effect against the current field.
      if (!local && state?.epoch === observation.level_epoch - 1
        && observation.levels_completed > state.levelsCompleted) {
        const portable = portableQueueHypothesis(state, scene, observation);
        if (portable) local = { ...portable,
          wholeQueue: outsideGroup >= 2 && equal(state.observedInks, visibleInks) };
      }
      const controls = local?.controls ?? {};
      const laws = Object.values(controls) as { kind: string; delta?: number; permutations?: number[][] }[];
      const move = laws.filter(law => law.kind === 'translate');
      const complete = local && Object.hasOwn(local, 'empty') && Object.hasOwn(local, 'gravity')
        && laws.some(law => law.kind === 'receive')
        && (laws.some(law => law.kind === 'reorder' && law.permutations?.length === 1) || new Set(scene.mark.values).size === 1)
        && move.some(law => law.delta! < 0) && move.some(law => law.delta! > 0);
      if (learns && !prior && !complete) return null;
      const now = execution?.now ?? (() => performance.now());
      const horizon = local?.wholeQueue && complete ? seekQueueHorizon(scene, local,
        Math.min(execution?.remainingLevelActions ?? remaining, 64), Math.min(execution?.deadlineMs ?? Infinity, now() + 1800), now) : null;
      const direct = !horizon && local && complete ? chooseQueuedField(scene, local, Math.min(remaining, 16),
        Math.min(execution?.deadlineMs ?? Infinity, now() + 1200), 24000, 3, now) : null;
      const plan = horizon ?? direct;
      const first = plan?.actions[0]?.action_ref as string | undefined;
      const ambiguous = available.filter(action => controls[action]?.kind === 'reorder' && controls[action].permutations.length > 1);
      const untried = available.filter(action => !Object.hasOwn(controls, action));
      const probe = !complete ? (ambiguous.length ? ambiguous : untried).find(action =>
        !(local?.attempts ?? []).includes(symbolicDigest([scene.grid, scene.mark.column, { action_ref: action }]))) : undefined;
      const action_ref = first ?? probe;
      if (!action_ref || !available.includes(action_ref)) return null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set<string>((local?.evidence ?? []).slice(-10).filter((item: string) => item !== ref))];
      const command: NativeCommand = { action_ref, data: {} };
      const receive = controls[action_ref]?.kind === 'receive';
      const facts = { eligibleProbe: !first, routeSupported: !!first && !receive,
        knownInteraction: !!first && receive, mode: execution?.reasoningMode ?? 'exploration' };
      const decision = learns ? await choose?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const resolved = learns ? null : resolveStrategyGraph({ graph, mode: 'active', facts: {
        probe: { value: !first, evidence }, prepare: { value: !!first && !receive, evidence }, receive: { value: !!first && receive, evidence },
      }, planners: { test_queue_control: () => command, prepare_queued_group: () => command, receive_queued_group: () => command } });
      const strategy = learns ? decision?.result === 'P05' && facts.eligibleProbe ? 'test_queue_control'
        : decision?.result === 'P07' && facts.routeSupported ? 'prepare_queued_group'
        : decision?.result === 'P02' && facts.knownInteraction ? 'receive_queued_group' : null : resolved?.selected?.id;
      if (!strategy) return null;
      const label = queuedPlacementStrategies[strategy], parent = 'G_official_completion';
      const goal = { kind: 'contribute_active_group_to_field', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['active_group_and_receiving_field'], parentObjective: parent, satisfactionContract: 'observe_official_progress_after_group_receptions' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `queued-placement:${need.id}`, mark = scene.mark;
      const actions: NativeCommand[] = [command];
      const widthInCells = scene.geometry.shape[0];
      let preparation = local && Object.hasOwn(local, 'empty') ? projectPreparation(widthInCells, mark.rows, local.empty,
        controls[action_ref], { grid: scene.grid, column: mark.column, values: mark.values }) : null;
      const preparations = [preparation];
      if (strategy === 'prepare_queued_group' && local && plan) {
        for (const planned of plan.actions.slice(1, Math.min(remaining, 16))) {
          if (!preparation || !available.includes(planned.action_ref)) break;
          if (controls[planned.action_ref]?.kind === 'receive') {
            actions.push({ action_ref: planned.action_ref, data: {} });
            preparations.push(null);
            break;
          }
          preparation = projectPreparation(widthInCells, mark.rows, local.empty, controls[planned.action_ref], preparation);
          if (!preparation) break;
          actions.push({ action_ref: planned.action_ref, data: {} });
          preparations.push(preparation);
        }
      }
      const field = fieldBounds(scene.geometry);
      const placementColumn = direct?.column ?? mark.column;
      const inputLabel = observedCommandLabel(action_ref) ?? 'This input';
      const directOutcomes: readonly { removed: number }[] = direct?.outcomes ?? [];
      const reason = horizon
        ? horizon.groups === 1
          ? `This placement leads the options evaluated. It is projected to clear ${horizon.projected} cells with the current group.`
          : `This placement starts the best plan found for the ${horizon.groups} visible groups. The plan projects ${horizon.projected} cleared cells across those placements.`
        : local?.closure_models?.length && direct
          ? `Column ${placementColumn + 1} starts the plan that clears the most cells under the least favorable rule still in play. SIC projects ${direct.rank[0]} cleared cells, including later placements it could evaluate.`
          : `In column ${placementColumn + 1}, this arrangement clears cells under ${directOutcomes.filter(outcome => outcome.removed > 0).length} of ${directOutcomes.length} tested rules. The planner favors placements that work under more of those rules.`;
      return { status: 'proposed', kind: family, actions, model: local, geometry: scene.geometry, preparations,
        ...(visibleInks ? { visibleInks } : {}),
        preview: scene.preview_alternatives, needId: need.id,
        steps: actions.map((action, index) => {
          const change = preparations[index], control = controls[action.action_ref];
          const resolutionExplanation = change && control?.kind === 'translate' ? {
            why: reason, expected: `The group should shift to column ${change.column + 1} and keep the same order.`,
          } : change && control?.kind === 'reorder' ? {
            why: reason, expected: `The group should reorder within column ${change.column + 1} while the settled cells stay in place.`,
          } : control?.kind === 'receive' ? {
            why: reason, expected: `The group should settle in column ${(preparations[index - 1]?.column ?? mark.column) + 1}. Watch which occupied cells clear.`,
          } : { why: control?.kind === 'reorder' && control.permutations.length > 1
            ? `Earlier returns still fit ${control.permutations.length} ways for ${inputLabel} to reorder the group. SIC tests that ambiguity first, using the group now in column ${mark.column + 1}.`
            : control ? 'The earlier return identifies this control, but its effect on the current group still needs checking.'
              : `${inputLabel} comes first among the unmeasured controls that SIC can still test on this group in column ${mark.column + 1}. Finding which inputs move, reorder or place the group is needed to plan where it lands.`,
          expected: 'Compare the column, the order of the group and the settled cells after this input.' };
          return { action, expected_after: null, resolutionExplanation };
        }), binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Place each incoming group where it contributes to the field', mode: first ? 'solving' : 'exploration',
          situation: horizon ? 'Prepare this group for the projected clears across the visible queue' : label,
          agenda: resolved?.entries ?? [], evidence, field, activeGroup: mark.bbox,
          ...(horizon ? { visibleGroups: horizon.groups, projectedClears: horizon.projected } : {}) },
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const previous = proposal.preparations[index - 1];
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!previous && proposal.binding?.level_epoch === observation.level_epoch
          && equal(queuedFieldGrid(packet.frame_rows, proposal.geometry), previous.grid);
      return { admitted, reason: admitted ? 'queued_group_observation_bound' : 'queued_group_observation_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const expected = proposal.preparations[index];
      const matched = expected ? equal(queuedFieldGrid(second, proposal.geometry), expected.grid) : null;
      const next = matched && index + 1 < proposal.actions.length
        ? measureQueuedField(second, proposal.geometry, activeQueueMemberCount(proposal.model)) : null;
      const continuePreparation = !!next?.mark && !!expected && next.mark.column === expected.column
        && equal(next.mark.values, expected.values) && equal(next.preview_alternatives, proposal.preview);
      return { matched, seal_prefix: !continuePreparation, reason: matched === false ? 'queued_preparation_contradicted'
        : matched ? 'queued_preparation_confirmed' : 'observe_queued_control_or_reception' };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      // The acquisition kernel uses source-shaped commands in its attempt receipts.
      const previous = index > 0 && state?.epoch === before.level_epoch ? state : proposal.model;
      const boundary = before.level_epoch !== after.level_epoch || before.state !== after.state;
      const observed = after.levels_completed > before.levels_completed && proposal.model?.controls[command.action_ref]?.kind === 'receive'
        ? receivedGroup(proposal, first, frames) : undefined;
      const resolution = observed?.clear ? { resolutionCompletion: observed.clear,
        reviewEvidence: `The animation shows the group of ${observed.count} settle in column ${observed.column}. Then ${observed.removed} occupied cells clear.` }
        : observed ? { resolutionAnimation: observed.placement,
          reviewEvidence: `The animation shows the group of ${observed.count} settle in column ${observed.column}. Which cells cleared before the transition remains open.` } : {};
      if (boundary) return { events: [], ...resolution };
      state = acquireQueuedField(previous, before, after, { action_ref: command.action_ref }, first, second, frames) ?? previous;
      if (state && proposal.visibleInks) state = { ...state,
        levelsCompleted: before.levels_completed,
        observedInks: [...new Set<number>([...state.observedInks ?? [], ...proposal.visibleInks])].sort((a, b) => a - b) };
      const control = state?.controls?.[command.action_ref];
      const observation = control && equal(control.evidence, [before.observation_ref, after.observation_ref])
        ? explainObservedControl(control, previous?.controls?.[command.action_ref]) : undefined;
      return { events: [], ...(observation ? { reviewEvidence: observation } : {}), ...resolution };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as Model); },
  };
}
