import { localTraceEffect } from '../logos-engine/v6-trace-field-access.ts';
import { constructTraceField } from '../logos-engine/v6-trace-field-mechanics.ts';
import { measureTraceField, traceFieldCenter } from '../logos-engine/v6-trace-field-observation.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { LocusWitness } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { pointKey, comparePoints } from '../logos-engine/v6-point-set.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { sicNeedId } from './need-identity.ts';
import type { TraceConstraint } from './choice-spatial-rationales.ts';
import { traceCoverageChoice } from './choice-trace-coverage-rationale.ts';

export const traceCoverageId = 'sic_trace_coverage';
export const verifyTraceCoverageId = 'sic_verify_trace_coverage';
export const traceCoverageStrategies = {
  test_adjacent_trace_step: 'Test whether clicking the adjacent cell extends the trace',
  extend_verified_trace: 'Continue the trace through the remaining cells',
} as const;
type Scene = NonNullable<ReturnType<typeof measureTraceField>>;
type State = { epoch: number; geometry: Scene['geometry']; geometryRef: string; evidence: string[]; count: number; stopped: boolean };
type TraceLeg = { action: NativeCommand; binding: LocusWitness; to: NativePoint };
type Proposal = NativeProposal & { local: State; scene: Scene; from: NativePoint; to: NativePoint; needId: string;
  route?: readonly TraceLeg[] };
const options = { distinguishCellSupport: true };
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const tracePosition = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;

function traceChoices(scene: Scene, forbiddenEdges: readonly string[]) {
  const forbidden = new Set(forbiddenEdges);
  const edges = scene.allowed_edges_hypothesis as [NativePoint, NativePoint][];
  const edgeKey = (a: NativePoint, b: NativePoint) => [pointKey(a), pointKey(b)].sort().join('|');
  const available = new Set(edges.map(([a, b]) => edgeKey(a, b)));
  const excluded = new Set(edges.flatMap(([a, b], index) => forbidden.has(`e:${index}`) ? [edgeKey(a, b)] : []));
  const adjacency = new Map<string, string[]>();
  for (const [a, b] of edges) {
    if (excluded.has(edgeKey(a, b))) continue;
    const first = pointKey(a), second = pointKey(b);
    if (!adjacency.has(first)) adjacency.set(first, []);
    if (!adjacency.has(second)) adjacency.set(second, []);
    adjacency.get(first)!.push(second);
    adjacency.get(second)!.push(first);
  }
  const [width, height] = scene.geometry.shape;
  const endpoint = pointKey(scene.receiver_hypothesis.cell);
  return (path: readonly NativePoint[], index: number) => {
    const from = path[index - 1]!, selected = pointKey(path[index]!);
    const used = new Set(path.slice(0, index).map(pointKey)), remaining = path.slice(index);
    const unfinished = new Set(remaining.map(pointKey));
    const alternatives = [];
    const constraints: TraceConstraint[] = [];
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
      const next: NativePoint = [from[0] + dx, from[1] + dy];
      if (next[0] < 0 || next[0] >= width || next[1] < 0 || next[1] >= height) continue;
      const key = pointKey(next);
      if (key === selected) continue;
      const link = edgeKey(from, next);
      let reason: string | undefined;
      let constraint: TraceConstraint = { point: next, reason: 'first_complete' };
      if (used.has(key)) {
        reason = 'The trace already visited this cell. This route allows one visit per cell.';
        constraint = { point: next, reason: 'visited' };
      } else if (!available.has(link)) {
        reason = 'The wider separator is treated as closed in the current model.';
        constraint = { point: next, reason: 'closed' };
      } else if (key === endpoint && remaining.length > 1) {
        reason = `This would reach the end marker with ${remaining.length - 1} cells still uncovered.`;
        constraint = { point: next, reason: 'endpoint', remaining: remaining.length - 1 };
      } else if (excluded.has(link)) {
        reason = 'The remaining cells force other links here. The route search ruled out this connection.';
        constraint = { point: next, reason: 'forced' };
      } else {
        const links = (cell: string) => (adjacency.get(cell) ?? []).filter(neighbor => unfinished.has(neighbor)).length;
        const required = (cell: string) => cell === key || cell === endpoint ? 1 : 2;
        const stranded = remaining.find(cell => links(pointKey(cell)) < required(pointKey(cell)));
        if (stranded) {
          const strandedKey = pointKey(stranded), count = links(strandedKey);
          reason = `Starting here would leave ${tracePosition(stranded)} with ${count} remaining ${count === 1 ? 'link' : 'links'}. It needs ${required(strandedKey)} to finish the trace.`;
          constraint = { point: next, reason: 'degree', stranded, links: count, required: required(strandedKey) };
        }
      }
      alternatives.push({ id: `Click ${tracePosition(next)}`, applicability: 'applicable', result: reason ? 'no_plan' : 'lower_priority',
        reason: reason ?? 'This neighbor passes the visible local checks. The search found a complete route through the chosen neighbor first.' });
      constraints.push(constraint);
    }
    const candidateOrder = (adjacency.get(pointKey(from)) ?? []).filter(point => unfinished.has(point)).map(point => {
      const [x, y] = point.split(',').map(Number);
      return { point: [x!, y!] as NativePoint,
        onwardLinks: (adjacency.get(point) ?? []).filter(neighbor => unfinished.has(neighbor)).length };
    }).sort((a, b) => a.onwardLinks - b.onwardLinks || comparePoints(a.point, b.point));
    return { alternatives, constraints, candidateOrder };
  };
}

/** The same geometry and eliminations serve native tracing and recalled trace effects. */
export function traceChoiceFromScene(scene: Scene, path: readonly NativePoint[], index: number,
  forbiddenEdges: readonly string[], evidence: readonly string[], support: {
    measuredExtensions?: number; transferredEffect?: boolean; searchReceipt?: unknown;
  } = {}) {
  const { constraints, candidateOrder } = traceChoices(scene, forbiddenEdges)(path, index);
  return traceCoverageChoice({ covered: index, total: path.length, measuredExtensions: support.measuredExtensions ?? 0,
    transferredEffect: support.transferredEffect === true, endpoint: scene.receiver_hypothesis.cell,
    path, chosen: path[index]!, alternatives: constraints, candidateOrder, searchReceipt: support.searchReceipt ?? null,
    allowedEdges: scene.allowed_edges_hypothesis, forbiddenEdges }, evidence);
}

function extensionReceipt(proposal:Proposal,index:number,beforeRef:string,afterRef:string,frameIndex?:number) {
  const to = proposal.route?.[index]?.to ?? proposal.to;
  const from = index === 0 ? proposal.from : proposal.route?.[index-1]?.to;
  return { schema:'sic.trace-extension.v1',beforeRef,afterRef,from,to,
    click:traceFieldCenter(proposal.scene.geometry,to),covered:proposal.scene.prefix.length+index+1,
    earlierPreserved:true,...(frameIndex === undefined ? {} : {frameIndex}) };
}

function predictedExtension(proposal: Proposal, index: number, before: NativeRows, after: NativeRows) {
  const scene = index === 0 ? proposal.scene : measureTraceField(before, proposal.scene.geometry, options);
  if (!scene) return false;
  const from = scene.head.cell as NativePoint, to = proposal.route?.[index]?.to ?? proposal.to;
  if (!localTraceEffect(scene, from, to, before, after)) return false;
  const next = measureTraceField(after, scene.geometry, options);
  return next !== null && next.geometry_ref === scene.geometry_ref && equal(next.prefix, [...scene.prefix, to]);
}

function completedTrace(proposal: Proposal, index: number, first: NativeRows, frames: readonly NativeRows[]) {
  const scene = index === 0 ? proposal.scene : measureTraceField(first, proposal.scene.geometry, options);
  if (!scene || scene.geometry_ref !== proposal.scene.geometry_ref) return undefined;
  const { geometry } = scene, [columns, rows] = geometry.shape as NativePoint;
  const target = proposal.route?.[index]?.to ?? proposal.to, count = scene.prefix.length;
  if (count + 1 !== columns * rows || !equal(target, scene.receiver_hypothesis.cell)
    || scene.prefix.some((cell: NativePoint) => equal(cell, target))) return undefined;
  const from = scene.head.cell, ink = scene.head.center_value;
  const edges = scene.edge_measurements as { cells: NativePoint[]; midpoint: NativePoint; value: number }[];
  const last = edges.find(edge => edge.cells.some(cell => equal(cell, from)) && edge.cells.some(cell => equal(cell, target)));
  if (!last || last.value === ink || edges.filter(edge => edge.value === ink).length !== count - 1) return undefined;
  const bounds = geometry.bbox as NativeBox;
  const [left, top, right, bottom] = bounds;
  const witness = observedCompletionFrame(frames, bounds, frame =>
    frame[top]![left] === geometry.outer_value && frame[bottom]![right] === geometry.outer_value
    && edges.every(edge => {
      const [x, y] = edge.midpoint;
      return (frame[y]?.[x] === ink) === (edge === last || edge.value === ink);
    }));
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: `The winning animation shows the missing link reaching the marked endpoint. The measured trace now connects all ${count + 1} cells in order.` };
  return { events: [], resolutionCompletion: { frameIndex: null, bounds, effectOnly: true as const },
    reviewEvidence: `The board at submission shows the trace covering ${count} of ${count + 1} cells, next to the marked endpoint. The last link remains unverified in the animation.` };
}

export function createSicVerifyTraceCoverage(): NativeFamily<Proposal> {
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyTraceCoverageId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6') || execution?.signal?.aborted) return null;
      const local = state?.epoch === observation.level_epoch ? state : null;
      if (local?.stopped) return null;
      const scene = measureTraceField(rows, local?.geometry ?? null, options);
      if (!scene || (local && local.geometryRef !== scene.geometry_ref)) return null;
      const now = execution?.now ?? (() => performance.now());
      const estimate = constructTraceField(scene, observation, remaining, Math.min(now() + 40, execution?.deadlineMs ?? Infinity), now);
      const to = estimate?.path[scene.prefix.length] as NativePoint | undefined;
      if (!to) return null;
      const from = scene.head.cell as NativePoint, point = traceFieldCenter(scene.geometry, to);
      const command = { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } };
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...(local?.evidence.filter(value => value !== ref) ?? [])];
      const confirmed = (local?.count ?? 0) >= 2;
      const mode = execution?.reasoningMode ?? (confirmed ? 'solving' : 'exploration');
      const facts = { routeSupported: confirmed, eligibleProbe: !confirmed, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = confirmed ? 'P07' : 'P05';
      if (decision?.result !== strategy) return null;
      const label = confirmed ? traceCoverageStrategies.extend_verified_trace : traceCoverageStrategies.test_adjacent_trace_step;
      const parent = 'G_official_completion';
      const objective = { kind: 'extend_trace_to_cover_visible_field', scope: scene.geometry_ref, subjects: ['measured_cells', 'distinct_endpoint'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_covering_each_visible_cell_once' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `trace-coverage:${need.id}`;
      const binding = await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
      const route: TraceLeg[] = [{ action: command, binding, to }];
      if (confirmed) {
        for (const next of estimate!.path.slice(scene.prefix.length + 1, scene.prefix.length + Math.min(remaining, maximumCommittedActions)) as NativePoint[]) {
          const locus = traceFieldCenter(scene.geometry, next);
          try {
            const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, locus, { reason: label, evidence });
            route.push({ action: { action_ref: 'ACTION6', data: { x: locus[0], y: locus[1] } }, binding: witness, to: next });
          } catch (error) { if (!(error instanceof TypeError)) throw error; break; }
        }
      }
      const actions = route.map(leg => leg.action);
      const path = estimate!.path as NativePoint[];
      const alternativesAt = traceChoices(scene, estimate!.receipt.values.forbidden_edge_refs ?? []);
      const initial: State = local ?? { epoch: observation.level_epoch, geometry: scene.geometry, geometryRef: scene.geometry_ref,
        evidence: [], count: 0, stopped: false };
      const half = Math.floor((scene.geometry.pitch - 2) / 2);
      const box = (cell: NativePoint): NativeBox => {
        const [x, y] = traceFieldCenter(scene.geometry, cell);
        return [x - half, y - half, x + half, y + half];
      };
      return { status: 'proposed', kind: verifyTraceCoverageId, actions, local: initial, scene, from, to, needId: need.id,
        ...(route.length > 1 ? { route } : {}),
        steps: route.map((leg, index) => {
          const count = scene.prefix.length + index, remainingCells = path.length - count;
          const { alternatives } = alternativesAt(path, count);
          const onlyRoute = alternatives.every(option => option.result === 'no_plan');
          const next = tracePosition(leg.to);
          const reason = remainingCells === 1 ? 'The marked endpoint is the only remaining cell.'
            : onlyRoute ? `The current passage model rules out the other neighboring clicks. Choosing ${next} keeps a route through all ${remainingCells} unvisited cells, with the marked endpoint last.`
              : `The first complete route found starts at ${next}, visits all ${remainingCells} unvisited cells and reaches the marked endpoint last. Other neighbors still pass the local checks.`;
          return { action: leg.action, expected_after: route.length > 1 ? leg.to : null, point_binding: leg.binding,
            resolutionExplanation: {
              choice: traceChoiceFromScene(scene, path, count, estimate!.receipt.values.forbidden_edge_refs ?? [], evidence,
                { measuredExtensions: local?.count ?? 0, searchReceipt: { receipt: estimate!.receipt, searchNodes: estimate!.search_nodes } }),
              why: `The trace covers ${count} of ${path.length} cells. ${reason}`,
              expected: `The trace should extend to ${next} while its earlier links stay visible.`,
              ...(alternatives.length ? { alternatives } : {}),
              ...(index === 0 && remainingCells > 1 ? { projectedPaths: {
                destination: `End marker at ${tracePosition(scene.receiver_hypothesis.cell)}`,
                paths: [path.slice(count - 1).map(cell => traceFieldCenter(scene.geometry, cell))],
              } } : {}),
            } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Reach the other marker by covering the visible cells once', mode,
          situation: `The trace covers ${scene.prefix.length} of ${estimate!.path.length} measured cells. The proposed cell keeps a route to the other marker.`,
          agenda: [], evidence, triggerCard: decision.receipt.workflow, head: box(from), next: box(to), endpoint: box(scene.receiver_hypothesis.cell),
          ...(route.length > 1 ? { plannedSeries: route.map(leg => traceFieldCenter(scene.geometry, leg.to)) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && proposal.route) {
        const visible = measureTraceField(packet.frame_rows, proposal.scene.geometry, options);
        const expected = [...proposal.scene.prefix, ...proposal.route.slice(0, index).map(leg => leg.to)];
        const admitted = proposal.binding?.level_epoch === observation.level_epoch && !!visible && visible.geometry_ref === proposal.scene.geometry_ref
          && equal(visible.prefix, expected);
        return { admitted, reason: admitted ? 'confirmed_trace_prefix_still_visible' : 'trace_head_or_support_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_trace_head_bound' : 'trace_head_or_support_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const matched = predictedExtension(proposal, index, first, second);
      return { matched, ...(matched ? { resolutionObservation:extensionReceipt(proposal,index,before.observation_ref,after.observation_ref) } : {}), seal_prefix: !matched || index + 1 >= proposal.actions.length,
        reason: matched ? 'local_trace_extension_observed' : 'trace_extension_unconfirmed' };
    },
    record(before, after, _command, first, second, proposal, index, frames) {
      const completion = after.levels_completed > before.levels_completed ? completedTrace(proposal, index, first, frames) : undefined;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        const frame = completion?.resolutionCompletion?.frameIndex;
        return typeof frame === 'number' ? { ...completion,events:[],resolutionObservation:
          extensionReceipt(proposal,index,before.observation_ref,after.observation_ref,frame) } : completion ?? { events: [] };
      }
      const local = index > 0 && state?.epoch === proposal.local.epoch ? state : proposal.local;
      const matched = predictedExtension(proposal, index, first, second);
      state = { ...local, count: local.count + 1, stopped: !matched,
        evidence: [...local.evidence.slice(-3), after.observation_ref] };
      return completion ?? { events: [], ...(matched ? { reviewEvidence:
        `The trace extended to ${tracePosition(proposal.route?.[index]?.to ?? proposal.to)} and the previous links stayed in place.` } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}

