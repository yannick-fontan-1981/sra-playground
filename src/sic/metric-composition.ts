import { measuredMetricScene, measuredMetricTransfer, METRIC_EMPTY, MetricComposition, metricVisible } from '../logos-engine/v6-metric-composition.ts';
import type { NativeCommand, NativeFamily, NativeObservation, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { sicNeedId } from './need-identity.ts';
import { metricChoiceRationale } from './choice-progress-rationales.ts';

export const metricCompositionId = 'sic_compose_measured_supports';
export const learnMetricCompositionId = 'sic_learn_metric_selection';

const supportedInputs = (observation: NativeObservation) =>
  observation.available_action_refs.includes('ACTION5') && observation.available_action_refs.includes('ACTION6');

type MetricCell = { left: number; top: number; right: number; bottom: number };
type MetricState = { cells: MetricCell[]; stacks: { occurrence_ref: string; color_ref: string }[][] };
type MetricTransition = { primitive: { kind: string; occurrence_ref: string; destination_ref?: string }; before: MetricState; after: MetricState };
type MetricPlan = { grid_ref: string; target_ref: string; complete_model_cost: number; transitions: MetricTransition[];
  target: { scale: [number, number]; requirements: [string, string][] };
  visible_obligations: unknown; conditional_law: unknown; control_facts: unknown; unknown_underlay: string;
  choice_basis: { method: string; candidates: { cost: number; anchor: unknown }[];
    route: (MetricTransition & { action: NativeCommand })[]; search_bound: number; remaining: number; action_vectors: unknown } };

function readableCell(state: MetricState, index: number) {
  const cell = state.cells[index]!;
  const column = new Set(state.cells.filter(item => item.left < cell.left).map(item => item.left)).size + 1;
  const row = new Set(state.cells.filter(item => item.top < cell.top).map(item => item.top)).size + 1;
  return `row ${row}, column ${column}`;
}

function interior(rows: NativeRows, cell: MetricCell) {
  const x = Number(cell.right - cell.left > 2), y = Number(cell.bottom - cell.top > 2);
  return rows.slice(cell.top + y, cell.bottom - y).flatMap(row => row.slice(cell.left + x, cell.right - x));
}

function supportColor(pixels: number[], background: readonly number[]) {
  const majority = [...new Set(pixels)].find(ink => pixels.filter(value => value === ink).length > pixels.length / 2);
  return majority === undefined ? undefined : background.includes(majority) ? METRIC_EMPTY : String(majority);
}

function describeMetricStep(plan: MetricPlan, index: number, measured: boolean) {
  const { before, after, primitive } = plan.transitions[index]!;
  const origin = before.stacks.findIndex(stack => stack.at(-1)?.occurrence_ref === primitive.occurrence_ref);
  const [numerator, denominator] = plan.target.scale;
  const scale = denominator === 1 ? `${numerator}×` : `${numerator}/${denominator}×`;
  const reason = index === 0 ? `At ${scale}, the small reference fits this area of the larger grid. The current model gives a route of ${plan.complete_model_cost} commands. ` : '';
  if (origin < 0) return undefined;
  const start = readableCell(before, origin);
  if (primitive.kind === 'SELECT') {
    const next = plan.transitions[index + 1]?.primitive.destination_ref;
    return { why: `${reason}Select the top piece at ${start}${next !== undefined ? ` so it can move to ${readableCell(before, Number(next))}` : ' for the next transfer'}.`,
      expected: `A selection border should appear at ${start} while the pieces stay in place.` };
  }
  const destination = Number(primitive.destination_ref), end = readableCell(before, destination);
  const required = plan.target.requirements.find(([cell]) => Number(cell) === destination)?.[1];
  const afterColors = metricVisible(after), beforeColors = metricVisible(before);
  const purpose = required && beforeColors[destination] !== required && afterColors[destination] === required
    ? 'If the piece arrives, the cell will have the requested color.' : 'This is an intermediate move in the route to the reference arrangement.';
  return { why: `${reason}${measured ? 'Move' : 'Test whether this direction moves'} the top piece from ${start} to ${end}. ${purpose}`,
    expected: `The piece should appear at ${end}. Check ${start} to see ${afterColors[origin] === METRIC_EMPTY ? 'whether it is now empty' : 'the piece predicted underneath'}.` };
}

function explainRejectedMetricStep(plan: MetricPlan, step: MetricTransition, before: NativeRows, after: NativeRows,
  palette: readonly string[]) {
  const fallback = 'The selection or visible pieces differed from the forecast. SIC stops this sequence to remeasure the arrangement.';
  if (step.primitive.kind !== 'TRANSFER') return fallback;
  const first = measuredMetricScene(before);
  if (!first || first.grid_ref !== plan.grid_ref) return fallback;
  const last = measuredMetricScene(after), move = measuredMetricTransfer(first, last);
  if (!move || !last) return fallback;
  const { origin, destination, revealed } = move;
  const actual = `The selected piece moved from ${readableCell(step.before, origin)} to ${readableCell(step.before, destination)}.`;
  const expected = Number(step.primitive.destination_ref);
  const originCell = readableCell(step.before, origin);
  const forecast = metricVisible(step.after);
  const anticipated = forecast[origin];
  const other = forecast.findIndex((fill, index) => index !== origin && index !== destination && last.fills[index] !== fill);
  const contents = (value: string) => value === METRIC_EMPTY ? 'was empty' : `showed a ${colorName(Number(value), palette)} piece`;
  const difference = destination !== expected ? `The planned destination was ${readableCell(step.before, expected)}.`
    : revealed !== anticipated && anticipated !== undefined
      ? `The former cell at ${originCell} ${contents(revealed)}. The forecast said it ${contents(anticipated)}.`
      : last.target_ref !== plan.target_ref ? 'SIC read a different pattern in the reference after this move.'
        : other >= 0 ? `The visible piece at ${readableCell(step.after, other)} differed from the forecast.`
          : 'The selection border differed from the forecast.';
  return `${actual} ${difference} SIC stops this sequence to remeasure the arrangement.`;
}

export function createSicMetricComposition(family = metricCompositionId): NativeFamily {
  const solver = new MetricComposition();
  const learns = family === learnMetricCompositionId;
  let selection: { epoch: number; grid: string; target: string; refs: string[] } | null = null;
  return {
    id: family,
    observePublicOutcome(before, after, command, oldRows, rows) {
      if (!learns || command.action_ref !== 'ACTION5' || !supportedInputs(before)
        || before.level_epoch !== after.level_epoch) return;
      const old = measuredMetricScene(oldRows), next = old && measuredMetricScene(rows);
      if (!old || !next || next.selected === null || next.selected === old.selected || next.grid_ref !== old.grid_ref
        || next.target_ref !== old.target_ref || !next.fills.every((fill: string, index: number) => fill === old.fills[index])) return;
      selection = { epoch: after.level_epoch, grid: next.grid_ref, target: next.target_ref,
        refs: [before.observation_ref, after.observation_ref] };
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (!supportedInputs(observation) || (learns && selection?.epoch !== observation.level_epoch)) return null;
      if (learns) {
        const scene = measuredMetricScene(rows);
        if (!scene || scene.grid_ref !== selection?.grid || scene.target_ref !== selection?.target) return null;
      }
      const planned = await solver.propose(observation, rows, inputs, remaining, execution) as NativeProposal | null;
      if (!planned?.question || !planned.steps || !planned.bundle_template) return null;
      const ref = observation.observation_ref, parent = 'G_official_completion';
      const evidence = [...new Set([ref, ...(selection?.refs ?? []),
        ...(Array.isArray(planned.route_refs) ? planned.route_refs as string[] : [])])];
      const objective = { kind: 'match_scaled_reference_with_measured_supports', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['movable_occurrences', 'visible_supports', 'scaled_reference'], parentObjective: parent,
        satisfactionContract: 'continue_while_selection_and_predicted_visible_occupancy_are_confirmed' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const label = 'Select a piece and follow its measured supports toward the reference arrangement';
      const actions: NativeCommand[] = planned.actions.map(action => ({ ...action, data: action.data ?? {} }));
      const plan = planned.support_plan as MetricPlan;
      const steps = planned.steps.map((step, index) => {
        const action = actions[index]!, resolutionExplanation = describeMetricStep(plan, index, action.action_ref in solver.directions);
        const transition = plan.transitions[index]!, { primitive, before, after } = transition;
        const origin = before.stacks.findIndex(stack => stack.at(-1)?.occurrence_ref === primitive.occurrence_ref);
        const selectionStep = primitive.kind === 'SELECT', fullRoute = plan.choice_basis.route;
        const next = fullRoute[index + 1], destinationRef = selectionStep ? next?.primitive.destination_ref : primitive.destination_ref;
        const destination = destinationRef === undefined ? null : Number(destinationRef);
        const beforeColors = metricVisible(before), afterColors = metricVisible(after);
        const effect = selectionStep && next?.primitive.kind === 'TRANSFER' ? next : transition;
        const effectBefore = metricVisible(effect.before), effectAfter = metricVisible(effect.after);
        const requiredColor = destination === null ? undefined : plan.target.requirements.find(([id]) => Number(id) === destination)?.[1];
        const requiredAtOrigin = plan.target.requirements.find(([id]) => Number(id) === origin)?.[1];
        const future = fullRoute.slice(index + 1).find(candidate => candidate.primitive.kind === 'TRANSFER'
          && candidate.primitive.occurrence_ref === primitive.occurrence_ref
          && plan.target.requirements.some(([id, ink]) => id === candidate.primitive.destination_ref
            && metricVisible(candidate.after)[Number(id)] === ink));
        const futureDestination = future?.primitive.destination_ref === undefined ? null : Number(future.primitive.destination_ref);
        const underneath = effect.after.stacks[origin]?.at(-1);
        const uncovered = underneath?.occurrence_ref !== primitive.occurrence_ref ? fullRoute.slice(index + 1).find(candidate =>
          candidate.primitive.kind === 'TRANSFER' && candidate.primitive.occurrence_ref === underneath?.occurrence_ref
          && plan.target.requirements.some(([id, ink]) => id === candidate.primitive.destination_ref
            && metricVisible(candidate.after)[Number(id)] === ink)) : undefined;
        const choice = origin < 0 ? undefined : metricChoiceRationale({ selection: selectionStep,
          known: action.action_ref in solver.directions, index, origin, destination, before: beforeColors, after: afterColors,
          effectAfter, plannedTransfer: effect,
          sourceColor: beforeColors[origin]!, requiredColor: requiredColor ?? null,
          exposedRequired: requiredAtOrigin !== undefined && effectBefore[origin] !== requiredAtOrigin && effectAfter[origin] === requiredAtOrigin,
          filledRequired: requiredColor !== undefined && destination !== null
            && effectBefore[destination] !== requiredColor && effectAfter[destination] === requiredColor,
          futureDestination, futureRequired: futureDestination === null ? null
            : plan.target.requirements.find(([id]) => Number(id) === futureDestination)?.[1] ?? null,
          uncoveredSupplier: uncovered && underneath ? { color: underneath.color_ref, destination: Number(uncovered.primitive.destination_ref) } : null,
          scale: plan.target.scale, cost: plan.complete_model_cost, candidates: plan.choice_basis.candidates,
          target: plan.target, transition, route: fullRoute, obligations: plan.visible_obligations,
          nextPrimitive: next?.primitive ?? null, empty: METRIC_EMPTY, cells: before.cells,
          model: { conditionalLaw: plan.conditional_law, controlFacts: plan.control_facts, unknownUnderlay: plan.unknown_underlay,
            searchBound: plan.choice_basis.search_bound, remaining: plan.choice_basis.remaining, actionVectors: plan.choice_basis.action_vectors },
        }, evidence);
        return { ...step, action, ...(resolutionExplanation ? { resolutionExplanation: { ...resolutionExplanation, ...(choice ? { choice } : {}) } } : {}) };
      });
      return { ...planned, kind: family, route_refs: evidence, actions, steps,
        bundle_template: { ...planned.bundle_template, actions },
        sicSituationCard: { strategy: 'P07', need: 'Reproduce the reference arrangement', situation: label,
          mode: execution?.reasoningMode ?? 'solving', agenda: [], evidence },
        sicLocalDecision: { strategy: 'P07', objective: { id: family + ':' + need.id, label, parent }, need } };
    },
    bind: proposal => solver.bind(proposal),
    before: (proposal, index, packet, observation) => solver.before(proposal, index, packet, observation),
    after(proposal, index, before, after, oldRows, rows) {
      const result = solver.after(proposal, index, before, after, oldRows, rows);
      if (after.levels_completed > before.levels_completed) return result;
      const plan = proposal.support_plan as MetricPlan, step = plan.transitions[index]!;
      if (!result.matched) return { ...result, observed: before.level_epoch === after.level_epoch
        ? explainRejectedMetricStep(plan, step, oldRows, rows, before.palette ?? []) : 'The board changed. SIC stops this sequence to remeasure the arrangement.' };
      if (step.primitive.kind === 'SELECT') return { ...result, observed: 'The border confirmed the selection and the pieces stayed in place.' };
      const visible = metricVisible(step.after);
      const matches = plan.target.requirements.filter(([id, color]) => visible[Number(id)] === color).length;
      return { ...result, observed: `The piece reached ${readableCell(step.after, Number(step.primitive.destination_ref))}. ${matches} of the ${plan.target.requirements.length} required grid cells now match the reference.` };
    },
    record(before, after, command, oldRows, rows, proposal, index, frames = []) {
      const result = solver.record(before, after, command, oldRows, rows, proposal, index, frames);
      if (after.levels_completed <= before.levels_completed || !proposal?.support_plan) return result;
      const plan = proposal.support_plan as MetricPlan;
      const bounds = [0, 0, oldRows[0]!.length - 1, oldRows.length - 1] as const;
      const resolutionCompletion = observedCompletionFrame(frames, bounds, frame => {
        const scene = measuredMetricScene(frame);
        return scene?.grid_ref === plan.grid_ref && scene?.target_ref === plan.target_ref
          && plan.target.requirements.every(([id, color]) => scene.fills[Number(id)] === color);
      });
      if (resolutionCompletion) return { ...result, resolutionCompletion,
        reviewEvidence: 'The winning animation shows every required grid cell matching the enlarged reference arrangement.' };
      const step = plan.transitions[index ?? 0];
      if (!step || step.primitive.kind !== 'TRANSFER') return result;
      const origin = step.before.stacks.findIndex(stack => stack.at(-1)?.occurrence_ref === step.primitive.occurrence_ref);
      const destination = Number(step.primitive.destination_ref), previous = metricVisible(step.before), projected = metricVisible(step.after);
      if (origin < 0 || previous[destination] === previous[origin]) return result;
      const scene = measuredMetricScene(oldRows);
      if (scene?.grid_ref !== plan.grid_ref) return result;
      const cells = step.before.cells, pixelsBefore = cells.map(cell => interior(oldRows, cell)), background = scene.background as number[];
      if (supportColor(pixelsBefore[origin]!, background) !== previous[origin]
        || supportColor(pixelsBefore[destination]!, background) !== previous[destination]) return result;
      let revealed: string | undefined;
      const animation = observedCompletionFrame(frames, bounds, frame => {
        const source = supportColor(interior(frame, cells[origin]!), background);
        if (source === undefined || source === previous[origin]
          || supportColor(interior(frame, cells[destination]!), background) !== previous[origin]
          || !cells.every((cell, id) => id === origin || id === destination
            || interior(frame, cell).every((ink, pixel) => pixelsBefore[id]![pixel] === ink))) return false;
        revealed = source;
        return true;
      });
      if (animation?.frameIndex != null && revealed !== undefined) {
        const former = readableCell(step.before, origin), next = readableCell(step.before, destination);
        const effect = revealed === METRIC_EMPTY ? 'the source was empty' : `a ${colorName(Number(revealed), before.palette ?? [])} piece was exposed at the source`;
        const forecast = revealed === projected[origin] ? 'The move matched the forecast.' : 'The source differed from the forecast.';
        const left = plan.complete_model_cost - (index ?? 0) - 1;
        const remaining = left > 0 ? ` SIC's route still had ${left} ${left === 1 ? 'command' : 'commands'} to go.` : '';
        return { ...result, resolutionCompletion: { frameIndex: animation.frameIndex, bounds, effectOnly: true },
          reviewEvidence: `The animation shows the move from ${former} to ${next}, and ${effect}. ${forecast}${remaining} The exact winning rule remains open.` };
      }
      return result;
    },
    state: () => ({ solver: solver.state(), selection }),
    restore(value: NativeRecord) {
      if (value.solver) solver.restore(value.solver as NativeRecord);
      selection = (value.selection as typeof selection | undefined) ?? null;
    },
  };
}
