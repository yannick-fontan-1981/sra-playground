import {fieldEffect,fieldResult} from './queue-transaction.ts';
import { queuedGroupChoice, type QueuedGroupFacts, type QueuedGroupDisplay } from './choice-queued-group-rationale.ts';
import { queuedPlacementChoice } from './choice-visual-rationales.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { acquireQueuedField, activeQueueMemberCount, portableQueueHypothesis } from '../logos-engine/v6-queued-field-models.ts';
import { queuedFieldClosure, queuedFieldPlacement, type QueuedFieldValues } from '../logos-engine/v6-queued-field-mechanics.ts';
import { measureQueuedField, queuedFieldBoard, queuedFieldGrid } from '../logos-engine/v6-queued-field-observation.ts';
import { chooseQueuedField, type QueuedFieldComparison } from '../logos-engine/v6-queued-field-search.ts';
import { seekQueueHorizon } from './queue-horizon.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeProgramHandle, NativeProposal, NativeRecord, NativeReturnAnimation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';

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
type Control = { kind: 'translate'; delta: number } | { kind: 'reorder'; permutations: number[][] }
  | { kind: 'receive'; phase_index: number };
type Proposal = NativeProposal & { operations:(NonNullable<ReturnType<typeof fieldEffect>>|null)[];model: Model; geometry: NativeRecord; preparations: (Preparation | null)[];
  preview: unknown; needId: string; visibleInks?: number[]; forecastClears: readonly number[] };
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function queueChoice(family: string, facts: QueuedGroupFacts, display: () => QueuedGroupDisplay, evidence: readonly string[]) {
  return family === queuedPlacementId ? queuedGroupChoice(facts, display(), evidence) : queuedPlacementChoice(facts, evidence);
}

function queuedLanding(scene: NonNullable<ReturnType<typeof measureQueuedField>>, model: Model,
  values: readonly number[], column: number) {
  if (!model || !Number.isInteger(model.empty) || ![-1, 1].includes(model.gravity)) return [];
  const board = queuedFieldBoard(scene, model.empty), placed = queuedFieldPlacement(board, values, column, model.gravity);
  return placed ? placed.flatMap((line, row) => board[row]?.[column] === null && line[column] !== null && line[column] !== undefined
    ? [{ cell: [column, row] as const, color: line[column]! }] : []) : [];
}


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

function placementComparison(comparison: QueuedFieldComparison, rules: number, measured: boolean, horizon: boolean) {
  const choice = comparison.selected;
  const describeScore = (rank: readonly number[]) => measured
    ? `${rank[0]} cells cleared in the least favorable forecast`
    : `an immediate clear under ${rank[0]} of ${rules} tested rules`;
  const criteria = measured
    ? ['It forecasts fewer clears under the least favorable rule.',
      horizon ? 'Its combined forecast across the retained rules is lower.' : 'Its average forecast across the tested futures is lower.',
      'It takes more commands to place the current group.']
    : ['An immediate clear works under fewer of the rules still in play.',
      'It clears fewer cells across those rules.', 'It takes more commands to place the current group.'];
  return comparison.alternatives.map(alternative => {
    const contrast = choice.rank.findIndex((value, index) => value !== alternative.rank[index]);
    const difference = criteria[contrast] ?? 'The evaluated scores tie, and the selected placement came first in the search order.';
    return { id: observedCommandLabel(alternative.firstInput) ?? alternative.firstInput, applicability: 'applicable', result: 'lower_priority',
      reason: `Its best evaluated placement is in column ${alternative.column + 1} in ${alternative.commands} ${alternative.commands === 1 ? 'command' : 'commands'}, with ${describeScore(alternative.rank)}. ${difference}` };
  });
}

function contrastBestPlacement(comparison: QueuedFieldComparison | undefined, measured: boolean, horizon: boolean) {
  if (!comparison?.alternatives.length) return '';
  const { selected, alternatives } = comparison;
  const best = alternatives.reduce((best, item) => {
    const criterion = item.rank.findIndex((score, i) => score !== best.rank[i]);
    return criterion >= 0 && item.rank[criterion]! > best.rank[criterion]! ? item : best;
  });
  const other = observedCommandLabel(best.firstInput) ?? best.firstInput;
  const firstDifference = selected.rank.findIndex((score, i) => score !== best.rank[i]);
  if (firstDifference === 0) return measured
    ? ` SIC chose this start because the best plan starting with ${other} has a lower minimum of ${best.rank[0]} cleared cells.`
    : ` The best plan starting with ${other} clears cells immediately under ${best.rank[0]} of the same rules.`;
  if (firstDifference === 1) {
    if (!measured) return ` Starting with ${other} works under as many rules and forecasts fewer total clears across them.`;
    return horizon ? ` Starting with ${other} ties on the lowest forecast and has fewer clears when the rule forecasts are added.`
      : ` Starting with ${other} ties on the lowest forecast and has a lower average across the evaluated futures.`;
  }
  const commands = `${best.commands} ${best.commands === 1 ? 'command' : 'commands'}`;
  if (firstDifference === 2) return ` Starting with ${other} ties on the clear forecasts and needs ${commands} to place the group, compared with ${selected.commands} for the chosen plan.`;
  return ` Starting with ${other} ties on the evaluated scores. SIC keeps the placement it encountered first.`;
}

function measuredLineRule(model: NativeRecord | undefined) {
  if (!model || typeof model.minimum_line !== 'number' || !Array.isArray(model.directions)) return '';
  const names = model.directions.map(axis => {
    if (!Array.isArray(axis)) return '';
    const [row, column] = axis;
    return row === 0 ? 'row' : column === 0 ? 'column' : column > 0 ? 'diagonal down and right' : 'diagonal down and left';
  }).filter(Boolean);
  if (!names.length) return '';
  const directions = new Intl.ListFormat('en', { type: 'disjunction' }).format([...new Set(names)]);
  return ` The measured rule clears runs of ${model.minimum_line} or more matching cells in a ${directions}.`;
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

function controlReturn(control: Control, proposal: Proposal, first: NativeRows, second: NativeRows, frames: readonly NativeRows[],
  empty: number): { animation?: NativeReturnAnimation; cleared?: number } | undefined {
  const scene = measureQueuedField(first, proposal.geometry, activeQueueMemberCount(proposal.model));
  if (!scene?.mark) return;
  const count = scene.mark.values.length;
  const after = measureQueuedField(second, proposal.geometry, count);
  if (control.kind === 'receive') {
    const placedFrame = frames[control.phase_index];
    if (!placedFrame) return;
    const bounds = fieldBounds(scene.geometry);
    const placement = { frameIndex: control.phase_index, bounds, comparison: 'tracked_sites' as const };
    const placed = measureQueuedField(placedFrame, proposal.geometry, count);
    if (!placed || placed.mark || !after?.mark || !Number.isInteger(empty)) return { animation: placement };
    const occupied = (field: QueuedFieldValues) => field.flat().filter(cell => cell !== null).length;
    const final = queuedFieldBoard(after, empty);
    const cleared = occupied(queuedFieldBoard(placed, empty)) - occupied(final);
    const finalWitness = observedCompletionFrame(frames, bounds, (frame, index) =>
      index > control.phase_index && equal(queuedFieldGrid(frame, proposal.geometry), after.grid));
    const animation = finalWitness ? { ...placement, frameIndex: finalWitness.frameIndex, beforeFrameIndex: control.phase_index } : placement;
    return { animation, ...(cleared >= 0 ? { cleared } : {}) };
  }
  if (!after?.mark) return;
  const focus = control.kind === 'translate' ? [
    { label: `Starting column ${scene.mark.column + 1}`, box: scene.mark.bbox as NativeBox },
    { label: `Observed column ${after.mark.column + 1}`, box: after.mark.bbox as NativeBox },
  ] : [{ label: `Group reordered in column ${after.mark.column + 1}`, box: after.mark.bbox as NativeBox }];
  return { animation: observedTrackedRegions(frames, second, focus) };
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
      let comparison: QueuedFieldComparison | undefined;
      const explain = (result: QueuedFieldComparison) => { comparison = result; };
      const horizon = local?.wholeQueue && complete ? seekQueueHorizon(scene, local,
        Math.min(execution?.remainingLevelActions ?? remaining, 64), Math.min(execution?.deadlineMs ?? Infinity, now() + 1800), now, explain) : null;
      const direct = !horizon && local && complete ? chooseQueuedField(scene, local, Math.min(remaining, 16),
        Math.min(execution?.deadlineMs ?? Infinity, now() + 1200), 24000, 3, now, explain) : null;
      const plan = horizon ?? direct;
      const first = plan?.actions[0]?.action_ref as string | undefined;
      const ambiguous = available.filter(action => controls[action]?.kind === 'reorder' && controls[action].permutations.length > 1);
      const untried = available.filter(action => !Object.hasOwn(controls, action));
      const probeCandidates = !complete ? (ambiguous.length ? ambiguous : untried) : [];
      const unmeasuredHere = (action: string) =>
        !(local?.attempts ?? []).includes(symbolicDigest([scene.grid, scene.mark.column, { action_ref: action }]));
      const probe = probeCandidates.find(unmeasuredHere);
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
      const placementColumn = comparison?.selected.column ?? direct?.column ?? mark.column;
      const inputLabel = observedCommandLabel(action_ref) ?? 'This input';
      const directOutcomes: readonly { removed: number }[] = direct?.outcomes ?? [];
      const clears = [...new Set(directOutcomes.map(outcome => outcome.removed))].sort((a,b) => a-b);
      const nextClear = clears.length === 1
        ? `The surviving rule projections agree that ${clears[0]} ${clears[0] === 1 ? 'cell clears' : 'cells clear'} immediately.`
        : clears.length > 1 ? `The remaining rules predict different immediate clears, from ${clears[0]} to ${clears.at(-1)} cells.`
          : 'Watch which occupied cells clear.';
      const alreadyMeasured = !!local?.closure_models?.length;
      const measuredRules = local?.closure_models as NativeRecord[] | undefined;
      const rule = measuredRules?.length === 1 ? measuredLineRule(measuredRules[0]) : '';
      const alternatives = comparison ? placementComparison(comparison, directOutcomes.length, alreadyMeasured, !!horizon) : [];
      const reason = horizon
        ? `The plan forecasts ${horizon.projected} clears across ${horizon.groups} visible ${horizon.groups === 1 ? 'group' : 'groups'}${measuredRules?.length === 1 ? '' : ' in the lowest forecast among the tested clearing rules'}.`
        : alreadyMeasured && direct
          ? `Across the tested clearing rules${direct.depth_bound > 1 ? ' and readings of the next groups' : ''}, the lowest forecast clears ${direct.rank[0]} cells for the current group${direct.depth_bound > 1 ? ` and up to ${direct.depth_bound - 1} later ${direct.depth_bound === 2 ? 'group' : 'groups'}` : ''}.`
          : `This placement is forecast to clear cells immediately under ${directOutcomes.filter(outcome => outcome.removed > 0).length} of ${directOutcomes.length} tested rules. SIC favors placements that work under more of those rules.`;
      const probeAlternatives = !first ? [...ambiguous, ...untried].filter(input => input !== action_ref && unmeasuredHere(input)).map(input => ({
        id: observedCommandLabel(input) ?? input, applicability: 'applicable', result: 'lower_priority',
        reason: ambiguous.length && !ambiguous.includes(input)
          ? `${inputLabel} can distinguish reorderings already supported by earlier trials. This input still has an unknown effect.`
          : `No return breaks the tie between these eligible tests on the current board. ${inputLabel} comes first in the test order.`,
      })) : [];
      const bestAlternative = comparison?.alternatives.reduce<typeof comparison.alternatives[number] | null>((best, item) => {
        if (!best) return item;
        const criterion = item.rank.findIndex((score, i) => score !== best.rank[i]);
        return criterion >= 0 && item.rank[criterion]! > best.rank[criterion]! ? item : best;
      }, null);
      const operations=actions.map((action,index)=>{
        const role=controls[action.action_ref]?.kind;
        if(!role||!local||!Number.isInteger(local.empty))return null;
        const prior=preparations[index-1]??mark;
        const landing=role==='receive'?queuedLanding(scene,local,prior.values,prior.column):[];
        return fieldEffect(observation,index,action,prior,local.empty,preparations[index]??null,landing,role)??null;
      });
      return { status: 'proposed', kind: family, actions, operations,model: local, geometry: scene.geometry, preparations,
        ...(visibleInks ? { visibleInks } : {}),
        preview: scene.preview_alternatives, needId: need.id, forecastClears: clears,
        steps: actions.map((action, index) => {
          const change = preparations[index], control = controls[action.action_ref];
          const previousColumn = preparations[index - 1]?.column ?? mark.column;
          const previousValues: readonly number[] = preparations[index - 1]?.values ?? mark.values;
          const primaryEvidence = control?.evidence?.at(-1);
          const options = index === 0 ? (first ? alternatives : probeAlternatives) : [];
          const motive = index === 0 ? reason + contrastBestPlacement(comparison, alreadyMeasured, !!horizon) + rule
            : `This continues the placement chosen before preparing the group. ${reason}`;
          const resolutionExplanation = change && control?.kind === 'translate' ? {
            why: `Shift the group from column ${previousColumn + 1} to ${change.column + 1} to reach the planned placement in column ${placementColumn + 1}. ${motive}`.trim(),
            expected: `The group should shift to column ${change.column + 1} and keep the same order.`,
          } : change && control?.kind === 'reorder' ? {
            why: `Change the group from ${previousValues.map(ink => colorName(ink, observation.palette ?? [])).join(', ')} to ${change.values.map(ink => colorName(ink, observation.palette ?? [])).join(', ')} for the planned placement in column ${placementColumn + 1}. ${motive}`.trim(),
            expected: `The group should reorder within column ${change.column + 1} while the settled cells stay in place.`,
          } : control?.kind === 'receive' ? {
            why: `Place the prepared group in column ${previousColumn + 1}. ${motive}`.trim(),
            expected: `The group should settle in column ${previousColumn + 1}. ${nextClear}`,
          } : { why: control?.kind === 'reorder' && control.permutations.length > 1
            ? `Earlier returns still fit ${control.permutations.length} ways for ${inputLabel} to reorder the group. SIC tests that ambiguity first, using the group now in column ${mark.column + 1}.`
            : control ? 'The earlier return identifies this control, but its effect on the current group still needs checking.'
              : `${inputLabel} comes first in the order for testing unmeasured controls on the group in column ${mark.column + 1}. Before planning a placement, SIC needs to know which controls move the group, change its order, or make it settle.`,
          expected: 'Compare the column, the order of the group and the settled cells after this input.' };
          return { action, expected_after: null, resolutionExplanation: { ...resolutionExplanation,
            choice: queueChoice(family, { phase: !first ? 'probe' : control?.kind === 'receive' ? 'receive' : 'prepare',
              control: control?.kind ?? null, ambiguity: control?.kind === 'reorder' ? control.permutations.length : 0,
              eligibleProbes: probeCandidates.filter(unmeasuredHere).length, measured: alreadyMeasured,
              rules: directOutcomes.length, clearingRules: directOutcomes.filter(outcome => outcome.removed > 0).length,
              rank: comparison?.selected.rank ?? direct?.rank ?? [], alternativeRank: bestAlternative?.rank ?? null,
              horizon: horizon ? { projected: horizon.projected, groups: horizon.groups } : null,
              currentColumn: previousColumn, nextColumn: change?.column ?? null, placementColumn,
              beforeValues: previousValues, afterValues: change?.values ?? null }, () => ({
                input: action.action_ref, rows: mark.rows, continued: index > 0,
                selectedStart: comparison?.selected.firstInput ?? first ?? null,
                selectedCommands: comparison?.selected.commands ?? plan?.actions.length ?? null,
                alternativeStart: bestAlternative?.firstInput ?? null, alternativeCommands: bestAlternative?.commands ?? null,
                lookedAheadGroups: direct?.depth_bound ?? horizon?.groups ?? 1, immediateClears: clears,
                landing: control?.kind === 'receive' ? queuedLanding(scene, local, previousValues, previousColumn) : [],
                ...(measuredRules?.length === 1 && typeof measuredRules[0]?.minimum_line === 'number' && Array.isArray(measuredRules[0]?.directions)
                  ? { clearingRule: { minimum: measuredRules[0].minimum_line,
                    directions: measuredRules[0].directions as readonly (readonly number[])[] } } : {}),
              }), evidence),
            ...(options.length ? { alternatives: options } : {}), ...(primaryEvidence ? { primaryEvidence } : {}) } };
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
    after(proposal, index, before, after, first, second, frames) {
      const contract=proposal.operations?.[index];
      const transaction=contract?fieldResult(contract,index,proposal.actions[index]!,before,after,
        proposal.geometry,first,second,frames??[]):undefined;
      const feedback=transaction?{resolutionObservation:{transaction}}:{};
      if (after.levels_completed > before.levels_completed) return { ...feedback,matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const expected = proposal.preparations[index];
      if(!expected&&transaction?.phase==='transaction'){
        // A witnessed deposit alone does not settle the subsequent closure.
        return {...feedback,matched:transaction.refuted?false:null,seal_prefix:true,reason:transaction.complete?'queued_arrival_observed':
          transaction.refuted?'queued_arrival_contradicted':'queued_arrival_unread'};
      }
      const matched = expected ? equal(queuedFieldGrid(second, proposal.geometry), expected.grid)
        && (!contract||!!transaction?.complete) : null;
      const next = matched && index + 1 < proposal.actions.length
        ? measureQueuedField(second, proposal.geometry, activeQueueMemberCount(proposal.model)) : null;
      const continuePreparation = !!next?.mark && !!expected && next.mark.column === expected.column
        && equal(next.mark.values, expected.values) && equal(next.preview_alternatives, proposal.preview);
      return { ...feedback,matched, seal_prefix: !continuePreparation, reason: matched === false ? 'queued_preparation_contradicted'
        : matched ? 'queued_preparation_confirmed' : 'observe_queued_control_or_reception' };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      // The acquisition kernel uses source-shaped commands in its attempt receipts.
      const previous = index > 0 && state?.epoch === before.level_epoch ? state : proposal.model;
      const boundary = before.level_epoch !== after.level_epoch || before.state !== after.state;
      const expected=proposal.operations?.[index];
      const receipt=expected?.contract.phase==='transaction'?fieldResult(expected,index,command,before,after,
        proposal.geometry,first,second,frames):undefined;
      if(expected?.contract.phase==='transaction'&&!receipt?.complete){
        if(!boundary&&receipt?.refuted&&previous){
          const controls={...previous.controls};delete controls[command.action_ref];
          state={...previous,controls};
        }
        return {events:[]};
      }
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
      const visual = observation ? controlReturn(control, proposal, first, second, frames, state?.empty) : undefined;
      const cleared = visual?.cleared;
      const clearResult = cleared === undefined ? '' : cleared === 0 ? ' The settled field has the same number of occupied cells.'
        : ` After it settles, the field has ${cleared} fewer occupied ${cleared === 1 ? 'cell' : 'cells'}.`;
      const observedResult = observation ? observation + clearResult : undefined;
      const forecast = proposal.forecastClears ?? [];
      const verdict = observedResult && cleared !== undefined && forecast.length
        ? { resolutionFinding: { verdict: forecast.includes(cleared) ? 'supported' as const : 'refuted' as const,
          observed: observedResult } } : {};
      return { events: [], ...(observedResult ? { reviewEvidence: observedResult } : {}), ...verdict,
        ...(visual?.animation ? { resolutionAnimation: visual.animation } : {}), ...resolution };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as Model); },
  };
}
