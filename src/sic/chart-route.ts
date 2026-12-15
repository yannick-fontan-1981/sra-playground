import { chartEdgeKey, chartInventory, chartPointKey, chartScene, measureChart,
  type ChartEdge, type ChartPoint, type MeasuredChart } from '../logos-engine/v6-chart-navigation-geometry.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeReturnAnimation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chartContinuations } from './chart-continuations.ts';
import type { Viability } from './inner-voice-continuations.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { compileStrategyGraph, observedMechanicsGroup, resolveStrategyGraph } from './strategy-agenda.ts';
import { measureCompactChart } from './compact-chart.ts';
import { colorName } from './contact-discoveries.ts';
import { boardPixelLocation, publicActionLabels } from './public-command-label.ts';
import { observedTrackedRegions } from './completion-evidence.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { regionChanged } from './observed-click-regions.ts';
import { describeMeasuredPatch, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { chartRouteExplanation, measureChartCompletion, measureChartRoomChange, measureChartSlotGain } from './chart-route-explanation.ts';
import { measureChartSlotConsumption, measureChartUnchangedRoom, measureChartRegisteredView } from './chart-route-continuation-explanation.ts';

export const chartRouteId = 'sic_chart_route';
export const learnChartRouteId = 'sic_follow_observed_links';
export const chartRouteStrategies = {
  visit_visible_prerequisite: 'Test the node whose color matches a link',
  follow_shared_chart_direction: 'Take the direction shared by the remaining chart routes',
} as const;
const graph = compileStrategyGraph({ id: 'route_by_visible_links_and_prerequisites', version: 1, order: 'FALLBACK',
  priorities: ['visit_visible_prerequisite', 'follow_shared_chart_direction'],
  strategies: {
    visit_visible_prerequisite: [{ fact: 'prerequisite', expected: true, label: 'A reachable annotated node matches a link we cannot yet explain' }],
    follow_shared_chart_direction: [{ fact: 'destination', expected: true, label: 'The remaining plausible positions agree on the next direction' }],
  },
}, ['prerequisite', 'destination']);
const directions = { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] } as const;
type Local = { chart: MeasuredChart; positions: ChartPoint[]; open: string[]; visited: string[]; attempts: string[];
  evidence: string[]; frame: string; startFrame?: string; chartFrame?: string; chartRooms?: string[]; chartBoardRef?: string;
  unlocatedView?: boolean; witnessedMarks?: readonly [ink: number, observation: string][] };
type Proposal = NativeProposal & { viability?: Viability; local: Local; edges: ChartEdge[]; attempt: string; needId: string; landingOptions: number;
  goalTarget?: ChartPoint; prerequisiteInk?: number; chartBoard?: true;
  explanationTarget: { point: ChartPoint; ink: number } };
const same = (a: ChartPoint, b: ChartPoint) => a[0] === b[0] && a[1] === b[1];
const chartLocation = (point: ChartPoint) => boardPixelLocation(...point);
const positionList = new Intl.ListFormat('en', { type: 'conjunction' });

function finishingBranches(edges: readonly ChartEdge[], target: ChartPoint) {
  return edges.filter(edge => same(edge.to, target));
}

function roomsOnChart(edges: readonly ChartEdge[]) {
  return edges.length === 1 ? `the chart room at ${chartLocation(edges[0]!.from)}`
    : `the chart rooms at ${positionList.format(edges.map(edge => chartLocation(edge.from)))}`;
}

function describeUnlocatedRoom(first: NativeRows, second: NativeRows, frames: readonly NativeRows[],
  fieldBottom: number, positions: readonly ChartPoint[], unregisteredMark: boolean) {
  const width = first[0]?.length;
  const height = Math.min(fieldBottom, first.length, second.length);
  const bounds: NativeBox | undefined = width && height > 0
    && first.slice(0, height).every(row => row.length === width)
    && second.slice(0, height).every(row => row.length === width) ? [0, 0, width - 1, height - 1] : undefined;
  const patch = bounds && previewChangedRegions(first, second, measureChangedRegions(first, second, [], bounds));
  const region = patch?.samples[0];
  const spansRoom = region && width && region.box[2] - region.box[0] + 1 >= 0.8 * width
    && region.box[3] - region.box[1] + 1 >= 0.8 * height;
  const roomChange = spansRoom ? 'The change spans most of the room view in both directions.'
    : (patch && describeMeasuredPatch(patch)) || 'The room view changed.';
  const resolutionAnimation = region && observedTrackedRegions(frames, second, [{ label: 'Largest visible change in the room view', box: region.box }]);
  const locations = positionList.format(positions.slice(0, 3).map(chartLocation));
  const inference = positions.length === 1 ? `The link predicts the room at ${locations} on the chart.`
    : positions.length > 3 ? `The chart leaves ${positions.length} rooms possible, including ${locations}.`
      : positions.length > 1 ? `The chart still allows the rooms at ${locations}.` : 'The chart gives no confirmed position.';
  const observed = [roomChange, inference,
    unregisteredMark ? 'The new position mark could not be matched to a room on the earlier chart.'
      : 'This view has no position mark that verifies where the move ended.'].join(' ');
  return {
    events: [],
    reviewEvidence: observed,
    resolutionFinding: { verdict: 'undecided' as const, observed },
    ...(resolutionAnimation ? { resolutionAnimation } : {}),
  };
}

function boundaryAdmission(edge: ChartEdge, color: number, chart: MeasuredChart, frames: readonly NativeRows[], final: NativeRows) {
  const [dx, dy] = edge.delta, width = final[0]!.length, height = chart.field_bottom, thickness = 2 * chart.nodes[0]!.size;
  const bounds: NativeBox = [dx > 0 ? Math.max(0, width - thickness) : 0, dy > 0 ? Math.max(0, height - thickness) : 0,
    dx < 0 ? Math.min(width, thickness) - 1 : width - 1, dy < 0 ? Math.min(height, thickness) - 1 : height - 1];
  const [left, top, right, bottom] = bounds;
  const index = frames.findIndex(frame => {
    if (frame.length !== final.length || frame.some((row, y) => row.length !== final[y]!.length)) return false;
    let removed = false;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (frame[y]![x] === final[y]![x]) continue;
      if (x < left || x > right || y < top || y > bottom) return false;
      if (frame[y]![x] === color) removed = true;
    }
    return removed;
  });
  return index < 0 ? null : { index, bounds };
}

function admittedLink(point: ChartPoint, color: number, chart: MeasuredChart, frames: readonly NativeRows[], final: NativeRows) {
  const links = chart.links.filter(edge => same(edge.from, point) && edge.annotation === color);
  const edge = links.length === 1 ? links[0] : undefined;
  const admission = edge && boundaryAdmission(edge, color, chart, frames, final);
  return edge && admission ? { edge, admission } : undefined;
}

function chartTransition(before: NativeObservation, after: NativeObservation, first: NativeRows,
  second: NativeRows, frames: readonly NativeRows[]): NativeReturnAnimation | undefined {
  const width = first[0]?.length, height = first.length;
  if (!width || frames.length < 4) return;
  const [a, b, c, d] = frames;
  if (!a || !b || !c || !d) return;
  const publicFrames = new Set(publicCompletionFrames(before, after, second, frames));
  if (![a, b, c, d].every(frame => publicFrames.has(frame)
      && frame.length === height && frame.every(row => row.length === width))) return;
  const bounds: NativeBox = [0, 0, width - 1, height - 1];
  if (!regionChanged(a, b, bounds) || regionChanged(a, c, bounds) || regionChanged(b, d, bounds)) return;
  return { beforeFrameIndex: 0, frameIndex: 1, bounds, comparison: 'level_transition' };
}

type ChartRegistration = { local: Local; previousPosition: ChartPoint; shared: { from: ChartPoint; to: ChartPoint }[] };

function alignFragment(local: Local, next: MeasuredChart, positions: ChartPoint[]): ChartRegistration | null {
  const { chart } = local;
  const transform = ([x, y]: ChartPoint): ChartPoint => [
    next.origin[0] + (x - chart.origin[0]) / chart.pitch * next.pitch,
    next.origin[1] + (y - chart.origin[1]) / chart.pitch * next.pitch,
  ];
  const previousPosition = positions.find(point => same(transform(point), next.current));
  if (!previousPosition) return null;
  const linkKeys = new Set(next.links.map(chartEdgeKey)), nodeKeys = new Set(next.nodes.map(node => chartPointKey(node.center)));
  const shared = chart.links.map(link => {
    const from = transform(link.from), to = transform(link.to);
    return { previous: chartEdgeKey(link), current: chartEdgeKey({ from, to }), from, to };
  }).filter(link => linkKeys.has(link.current));
  if (!shared.length) return null;
  const open = shared.filter(link => local.open.includes(link.previous)).map(link => link.current);
  const visited = chart.nodes.filter(node => local.visited.includes(chartPointKey(node.center)))
    .map(node => chartPointKey(transform(node.center))).filter(key => nodeKeys.has(key));
  const previousRooms = chart.nodes.filter(node => local.chartRooms?.includes(chartPointKey(node.center)))
    .map(node => chartPointKey(transform(node.center))).filter(key => nodeKeys.has(key));
  const chartRooms = [...new Set([...previousRooms, chartPointKey(next.current)])];
  const sameSlot = (a: typeof next.slots[number], b: typeof next.slots[number]) =>
    a.bbox.every((value, index) => value === b.bbox[index]) && a.edge === b.edge;
  const sameInventory = next.slot_background === chart.slot_background
    && next.slots.every(slot => chart.slots.some(previous => sameSlot(previous, slot)));
  const slots = sameInventory ? chart.slots : next.slots;
  return { local: { ...local, chart: { ...next, slots, evidence: chart.evidence }, positions: [next.current], open, visited, chartRooms },
    previousPosition, shared };
}

function describeChartRegistration(fragment: ChartRegistration, rows: NativeRows, frames: readonly NativeRows[]) {
  const { chart } = fragment.local;
  const shared = new Set(fragment.shared.map(({ from, to }) => [chartPointKey(from), chartPointKey(to)].sort().join('|')));
  const current = chartLocation(chart.current);
  const previous = same(chart.current, fragment.previousPosition) ? ''
    : ` This is the room previously projected at ${chartLocation(fragment.previousPosition)} on the earlier chart.`;
  const observed = `Aligning the charts on the starting mark at ${chartLocation(chart.origin)} matches ${shared.size} visible ${shared.size === 1 ? 'connection' : 'connections'}. The position mark confirms the room at ${current} on the returned chart.${previous}`;
  const marks: { label: string; point: ChartPoint }[] = [{ label: 'Starting mark used to align the charts', point: chart.origin },
    { label: 'Current room mark', point: chart.current }];
  const connection = fragment.shared[0]!;
  for (const point of [connection.from, connection.to]) {
    if (!marks.some(mark => same(mark.point, point))) marks.push({ label: 'End of a shared chart connection', point });
  }
  const focus = marks.flatMap(({ label, point }) => {
    const node = chart.nodes.find(candidate => same(candidate.center, point));
    return node ? [{ label, box: node.bbox }] : [];
  });
  return { observed, animation: observedTrackedRegions(frames, rows, focus) };
}

export function createSicChartRoute(family = chartRouteId): NativeFamily<Proposal> {
  const learns = family === learnChartRouteId;
  let state: Local | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group === observedMechanicsGroup && (state?.chart.epoch !== observation.level_epoch
        || state.frame !== observation.frame_hash || !state.chartFrame || state.positions.length !== 1)) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !Object.keys(directions).some(action => observation.available_action_refs.includes(action))) return null;
      const retained = state?.chart.epoch === observation.level_epoch && state.frame === observation.frame_hash ? state : null;
      const fresh = retained ? null : measureChart(rows, observation);
      const local = retained ?? (fresh && { chart: fresh, positions: [fresh.origin], open: [], visited: [], attempts: [],
        evidence: [observation.observation_ref], frame: observation.frame_hash, startFrame: observation.frame_hash });
      if (!local || local.attempts.length >= 36 || local.positions.length > 4) return null;
      const { chart, positions, visited } = local;
      const chartRooms = new Set(local.chartRooms);
      const goals = chart.nodes.filter(node => !same(node.center, chart.origin) && !same(node.center, chart.current)
        && !chartRooms.has(chartPointKey(node.center)) && node.inside === chart.goal_annotation_hypothesis);
      if (goals.length !== 1) return null;
      const held = chartInventory(rows, chart), annotations = new Set(chart.links.map(link => link.annotation));
      const dependencies = chart.nodes.filter(node => node.inside !== null && annotations.has(node.inside) && node.inside !== chart.goal_annotation_hypothesis);
      const blocked = chart.links.filter(edge => !held.includes(edge.annotation) && !local.open.includes(chartEdgeKey(edge))
        && dependencies.some(node => node.inside === edge.annotation)).map(chartEdgeKey);
      const targets = [...dependencies.filter(node => !held.includes(node.inside!) && !visited.includes(chartPointKey(node.center))), goals[0]!];
      const excludedTargets: { target: MeasuredChart['nodes'][number]; reason: string; criterion: string }[] = [];
      const offers = targets.flatMap(target => {
        const excluded = new Set(chart.nodes.filter(node => node.inside !== null && node !== target
          && !same(node.center, chart.origin) && !positions.some(point => same(node.center, point))
          && !chartRooms.has(chartPointKey(node.center))
          && !visited.includes(chartPointKey(node.center))).map(node => chartPointKey(node.center)));
        const choice = chartContinuations(chart, positions, target.center, excluded, blocked, directions,
          observation.available_action_refs, observation.observation_ref, remaining);
        if (!choice.routes) {
          const reason = choice.reason === 'first_directions_disagree' ? 'The possible starting rooms require different first moves.'
            : choice.reason === 'directional_command_unavailable' ? 'The next direction on the chart has no available command.'
            : choice.reason === 'route_exceeds_budget' ? 'The route exceeds the remaining number of actions.'
            : positions.length === 1 ? 'The usable chart links leave this room without a route to the marker.'
            : 'The usable chart links leave at least one possible room without a route to the marker.';
          excludedTargets.push({ target, criterion: choice.reason, reason });
          return [];
        }
        const { command, routes, viability } = choice;
        const edges = routes.map(path => path[0]!);
        const attempt = JSON.stringify([observation.frame_hash, positions, command, local.open, held]);
        if (local.attempts.includes(attempt)) {
          excludedTargets.push({ target, criterion: 'same_position_and_inventory_already_tried', reason: 'SIC already tried this first move from the same chart positions and inventory.' });
          return [];
        }
        return [{ target, edges, routes, viability, action: { action_ref: command, data: {} } satisfies NativeCommand, attempt,
          distance: Math.max(...routes.map(path => path!.length)) }];
      }).sort((a, b) => a.distance - b.distance);
      const prerequisite = offers.find(offer => offer.target !== goals[0]);
      const destination = offers.find(offer => offer.target === goals[0]);
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const facts = { eligibleProbe: !!prerequisite, routeSupported: !prerequisite && !!destination, knownInteraction: false,
        mode: execution?.reasoningMode ?? 'exploration' };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const navigation = learns ? null : resolveStrategyGraph({ graph, mode: 'active', facts: {
        prerequisite: { value: !!prerequisite, evidence }, destination: { value: !!destination, evidence },
      }, planners: { visit_visible_prerequisite: () => prerequisite ?? null, follow_shared_chart_direction: () => destination ?? null } });
      const strategy = learns
        ? decision?.result === 'P05' ? 'visit_visible_prerequisite' : decision?.result === 'P07' ? 'follow_shared_chart_direction' : null
        : navigation?.selected?.id;
      if (!strategy) return null;
      const offer = strategy === 'visit_visible_prerequisite' ? prerequisite : destination;
      if (!offer) return null;
      const label = chartRouteStrategies[strategy], parent = 'G_official_completion';
      const provisional = Array.isArray(chart.unconfirmed) && offer.edges.some(edge => chart.unconfirmed.includes(chartEdgeKey(edge)));
      const reason = provisional ? 'Test the next connection suggested by touching rooms on the compact chart' : label;
      const isPrerequisite = strategy === 'visit_visible_prerequisite';
      const goalTarget = isPrerequisite ? undefined : offer.target.center;
      const endingBranches = goalTarget ? finishingBranches(offer.edges, goalTarget) : [];
      const landingOptions = endingBranches.length;
      const isFinalLink = landingOptions === offer.edges.length;
      const ink = colorName(offer.target.inside!, observation.palette ?? []);
      const direction = publicActionLabels[offer.action.action_ref];
      const goalMarker = `the ${ink} marker matching the start`;
      const locationsAtGoal = `${landingOptions} of the ${offer.edges.length} possible locations`;
      const uncertainReturn = positions.length > 1 || local.unlocatedView ? local.evidence.at(-1) : undefined;
      const primaryEvidence = uncertainReturn ?? local.chartBoardRef;
      const knownPosition = positions.length === 1 ? chartLocation(positions[0]!) : null;
      const room = fresh ? 'the starting room' : knownPosition && local.chartFrame === observation.frame_hash
        ? `the room marked at ${knownPosition} on the returned chart`
        : knownPosition ? `the room inferred at ${knownPosition} on the chart` : 'the inferred room';
      const why = isPrerequisite
        ? `Visit the ${ink} marker before the destination. Its color matches a link and is absent from the visible slots. ${direction} starts the ${offer.distance === 1 ? 'one-move' : `${offer.distance}-move`} route to the marker.`
        : isFinalLink ? `${direction} leads to ${goalMarker} on the chart from ${positions.length === 1 ? room : 'every possible room'}.`
          : positions.length > 1 ? `The return leaves ${positions.length} possible rooms. ${direction} is the first move on a shortest usable route from each room.${landingOptions
            ? ` It can reach ${goalMarker} now from ${locationsAtGoal}.` : ` The longest route takes ${offer.distance} moves to reach ${goalMarker}.`}`
            : `${direction} starts the shortest usable route of ${offer.distance} moves to ${goalMarker} from ${room}.`;
      const expected = isFinalLink ? 'Check whether this last connection advances the game, and look for a position mark that confirms the landing.'
        : landingOptions > 0 ? `This move reaches ${goalMarker} on the chart only from ${roomsOnChart(endingBranches)}. Check for a position mark at the destination or an advance to the next level.`
        : provisional ? 'Check whether this direction really leads through the suggested connection.'
        : isPrerequisite && offer.distance === 1 ? `Check whether reaching this marker adds ${ink} to a visible slot.`
          : isPrerequisite ? `Look for a position mark on this step. The planned arrival at the marker should add ${ink} to a visible slot.`
          : 'Compare the returned room and any visible position mark with the next link in the chart.';
      const goal = { kind: 'reach_corresponding_chart_marker', scope: chart.evidence[0]!, subjects: ['linked_nodes', 'matching_marker'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_following_visible_links' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `chart-route:${need.id}`, actions = [offer.action];
      const visibleChart = fresh || local.chartFrame === observation.frame_hash;
      const fragmentAnchors = visibleChart && !same(chart.current, chart.origin) ? {
        chartOrigin: chart.nodes.find(node => same(node.center, chart.origin))?.bbox,
        chartPosition: chart.nodes.find(node => same(node.center, chart.current))?.bbox,
      } : {};
      const projectedPaths = { destination: isPrerequisite ? `the ${ink} marker with the matching link color` : goalMarker,
        paths: offer.routes.map((route, index) => [positions[index]!, ...route!.map(edge => edge.to)]) };
      const targetName = (node: MeasuredChart['nodes'][number]) => node === goals[0]
        ? `Head to the ${colorName(node.inside!, observation.palette ?? [])} marker matching the start`
        : `Visit the ${colorName(node.inside!, observation.palette ?? [])} marker at ${chartLocation(node.center)}`;
      const alternatives = [
        ...offers.filter(candidate => candidate !== offer).map(candidate => ({
          id: targetName(candidate.target), applicability: 'applicable', result: 'lower_priority',
          reason: candidate === destination
            ? `The chart gives a route of up to ${candidate.distance} ${candidate.distance === 1 ? 'move' : 'moves'}. SIC first checks the marker whose color matches a link still to be tested.`
            : candidate.distance === offer.distance
              ? 'The longest projected routes take the same number of moves. SIC uses the order in which the chart markers were read.'
              : `From the remaining possible rooms, the longest route to this marker takes ${candidate.distance} moves, compared with ${offer.distance} for the chosen marker.`,
        })),
        ...excludedTargets.map(({ target, reason }) => ({
          id: targetName(target), applicability: 'inapplicable', result: 'skipped', reason,
        })),
      ];
      const startingRoom = fresh && chart.nodes.find(node => same(node.center, chart.origin));
      const boardFocus: NativeBoardFocus[] | null = startingRoom ? [
        { label: 'Starting room on the chart', box: startingRoom.bbox },
        { label: 'Matching marker considered as the destination', box: goals[0]!.bbox },
        ...(isPrerequisite ? [{ label: 'Marker to test before heading to the destination', box: offer.target.bbox }] : []),
      ] : null;
      return { status: 'proposed', kind: family, actions, local, ...(positions.length > 1 ? { viability: offer.viability } : {}), edges: offer.edges, attempt: offer.attempt, needId: need.id, landingOptions,
        explanationTarget: { point: offer.target.center, ink: offer.target.inside! },
        ...(goalTarget ? { goalTarget } : {}), ...(isPrerequisite && offer.distance === 1 ? { prerequisiteInk: offer.target.inside! } : {}),
        ...(boardFocus ? { chartBoard: true as const } : {}),
        steps: [{ action: offer.action, expected_after: null, resolutionExplanation: { why, expected, projectedPaths, alternatives,
          choice: chartRouteExplanation({ prerequisite: isPrerequisite, provisional, input: offer.action.action_ref,
            positionKnowledge: fresh ? 'initial' : local.chartFrame === observation.frame_hash ? 'marked' : 'inferred',
            positions, target: offer.target.center, targetInk: offer.target.inside!, held, blocked, open: local.open,
            visited, routes: offer.routes.map(route => route!), distance: offer.distance, landingOptions,
            offers: offers.map(candidate => ({ prerequisite: candidate.target !== goals[0], target: candidate.target.center,
              ink: candidate.target.inside, distance: candidate.distance })),
            excluded: excludedTargets.map(({ target, criterion }) => ({ target: target.center, criterion })),
            unlocated: local.unlocatedView === true, chart,
          }, [...new Set([...evidence, ...(primaryEvidence ? [primaryEvidence] : []), ...(local.chartBoardRef ? [local.chartBoardRef] : [])])]),
          ...(boardFocus ? { boardFocus, retainDecisionBoard: true } : {}),
          ...(primaryEvidence ? { primaryEvidence } : {}),
          ...(uncertainReturn && local.chartBoardRef && local.chartBoardRef !== uncertainReturn ? { evidence: [local.chartBoardRef] } : {}),
        } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Reach the marker that matches the starting one',
          mode: strategy === 'visit_visible_prerequisite' ? 'exploration' : 'solving', agenda: navigation?.entries ?? [],
          evidence, distance: offer.distance,
          situation: fresh ? label : [
            positions.length === 1 ? 'The next move uses the inferred map location.' : `The return leaves ${positions.length} plausible map locations.`,
            held.length ? 'A visible slot now contains a matching color.' : local.open.length ? 'An animation showed the matching color disappear at a boundary.' : '',
            reason + '.',
          ].filter(Boolean).join(' '),
          marker: visibleChart ? offer.target.bbox : null, slots: chart.slots.map(slot => slot.bbox), ...fragmentAnchors },
        question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'measured_chart_route_bound' : 'measured_chart_route_changed' };
    },
    after(proposal, _index, before, after) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      return { matched: null, seal_prefix: true, reason: 'compare_chart_scene_inventory_and_returned_boundary' };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      const { local, edges } = proposal;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        if (after.levels_completed <= before.levels_completed || proposal.landingOptions === 0) return { events: [] };
        const direction = publicActionLabels[command.action_ref];
        const paths = proposal.landingOptions === edges.length ? 'every plausible position'
          : `${proposal.landingOptions} of the ${edges.length} plausible positions`;
        const target = proposal.goalTarget;
        const favored = target && proposal.landingOptions < edges.length ? finishingBranches(edges, target) : [];
        const inference = favored.length
          ? `If the marker triggered the advance, SIC was likely in ${roomsOnChart(favored)} before the move.`
          : 'The advance supports the hypothesis that reaching this marker completes the level.';
        const transition = chartTransition(before, after, first, second, frames);
        const observed = transition ? 'The transition animation alternates two views without showing where the move ended.'
          : 'The return provides no position mark that confirms where the move ended.';
        return { events: [], reviewEvidence: `The chart predicted that ${direction} would reach the marker matching the start from ${paths}. ${inference} ${observed}`,
          ...(target ? { resolutionObservation: measureChartCompletion({ before, after, input: command.action_ref,
            target, targetInk: proposal.explanationTarget.ink, edges, alternatingViews: !!transition }) } : {}),
          ...(transition ? { resolutionAnimation: transition } : {}) };
      }
      const from = chartInventory(first, local.chart);
      const changed = chartScene(first, local.chart) !== chartScene(second, local.chart);
      const plausible = [...new Map([...(changed ? [] : local.positions), ...edges.map(edge => edge.to)]
        .map(point => [chartPointKey(point), point])).values()];
      const anchor = measureChart(second, after, local.chart) ?? measureCompactChart(second, after, local.chart, plausible);
      const fragment = anchor && !same(anchor.current, anchor.origin) ? alignFragment(local, anchor, plausible) : null;
      const basis = fragment?.local ?? local, { chart } = basis;
      const to = chartInventory(second, chart);
      const atStart = !!anchor && same(anchor.current, anchor.origin);
      const reset = atStart && !same(local.chart.current, local.chart.origin) && local.startFrame === after.frame_hash;
      let positions: ChartPoint[] = fragment ? fragment.local.positions : atStart ? [chart.origin] : plausible;
      const lost = reset ? [] : from.filter(value => !to.includes(value));
      if (positions.length > 1 && lost.length) {
        // Two rooms can render the same scene. A disappearing inventory color
        // can distinguish them when the animation locates its matching link.
        const consistent = positions.filter(point => lost.every(color => admittedLink(point, color, chart, frames, second)));
        if (consistent.length === 1) positions = consistent;
      }
      const open = reset ? [] : [...basis.open], visited = reset ? [] : [...basis.visited];
      const gained = to.filter(value => !from.includes(value));
      const located = positions.length === 1 ? chart.nodes.find(candidate => same(candidate.center, positions[0]!)) : null;
      let opening: { color: number; animation?: NativeReturnAnimation; side: string; edge: ChartEdge; bounds: NativeBox;
        beforeFrameIndex: number | null } | undefined;
      if (positions.length === 1) {
        const point = positions[0]!;
        if (located?.inside != null && gained.includes(located.inside)) visited.push(chartPointKey(point));
        for (const color of lost) {
          const link = admittedLink(point, color, chart, [first, ...frames], second);
          if (!link) continue;
          const key = chartEdgeKey(link.edge);
          if (!opening && !open.includes(key)) {
            const { index, bounds } = link.admission, [dx, dy] = link.edge.delta;
            const side = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'bottom' : 'top';
            const comparison = observedTrackedRegions(frames.slice(index), second, [{ label: `Cleared ${side} boundary`, box: bounds }]);
            opening = { color, side, edge: link.edge, bounds, beforeFrameIndex: index ? index - 1 : null, ...(comparison ? { animation: {
              ...comparison, frameIndex: comparison.frameIndex + index,
              ...(index ? { beforeFrameIndex: index - 1 } : {}),
            } } : {}) };
          }
          open.push(key);
        }
      }
      const compact = Array.isArray(chart.unconfirmed);
      const comparable = local.chart.pitch === chart.pitch && same(local.chart.origin, chart.origin);
      const witnessedPosition = !!fragment || located?.inside != null && gained.includes(located.inside);
      const accepted = compact && !reset && changed && comparable && witnessedPosition && positions.length === 1 && local.positions.length === 1
        ? edges.filter(edge => same(edge.to, positions[0]!)).map(chartEdgeKey) : [];
      const updated = accepted.length ? { ...chart, unconfirmed: chart.unconfirmed.filter((key: string) => !accepted.includes(key)) } : chart;
      state = { ...basis, chart: updated, positions, open: [...new Set(open)], visited: [...new Set(visited)], frame: after.frame_hash,
        unlocatedView: changed && !atStart && !witnessedPosition && !opening,
        witnessedMarks: reset ? [] : (basis.witnessedMarks ?? []).filter(([ink]) => to.includes(ink)),
        ...(fragment ? { chartFrame: after.frame_hash } : {}),
        ...(proposal.chartBoard ? { chartBoardRef: after.observation_ref } : {}),
        attempts: [...local.attempts, proposal.attempt], evidence: [...new Set([chart.evidence[0]!, ...local.evidence.slice(-3), after.observation_ref])] };
      const acquiredMark = opening && !reset
        ? basis.witnessedMarks?.find(([ink]) => ink === opening.color)?.[1] : undefined;
      const openEvidence = opening ? `The ${colorName(opening.color, before.palette ?? [])} mark disappeared from the inventory. The animation shows the same color disappear from part of the ${opening.side} boundary.`
        + (acquiredMark ? ' The earlier test at the marker had added this color to a visible slot.' : '') : '';
      const prerequisiteInk = proposal.prerequisiteInk;
      if (prerequisiteInk !== undefined && gained.includes(prerequisiteInk)) {
        const color = colorName(prerequisiteInk, before.palette ?? []);
        const focus = chart.slots.flatMap(slot => {
          const oneSlot = { ...chart, slots: [slot] };
          return chartInventory(second, oneSlot).includes(prerequisiteInk) && !chartInventory(first, oneSlot).includes(prerequisiteInk)
            ? [{ label: `Slot that gained ${color}`, box: slot.bbox }] : [];
        });
        if (focus.length) {
          if (!reset) state.witnessedMarks = [...(state.witnessedMarks ?? []), [prerequisiteInk, after.observation_ref]];
          const animation = observedTrackedRegions(frames, second, focus);
          const observed = `A visible slot gained ${color}, the color predicted from the chosen marker.${local.unlocatedView
            ? ' This supports the route to the marker after the earlier room change left the intermediate position unverified.' : ''}`;
          return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
            resolutionObservation: measureChartSlotGain({ before, after, input: command.action_ref, first, second,
              sourceChart: local.chart, returnedChart: chart, marker: proposal.explanationTarget.point, ink: prerequisiteInk,
              intermediatePositionUnconfirmed: local.unlocatedView === true }),
            ...(animation ? { resolutionAnimation: animation } : {}) };
        }
      }
      const registration = fragment && !openEvidence ? describeChartRegistration(fragment, second, frames) : undefined;
      const reviewEvidence = openEvidence || (registration ? registration.observed
        : located?.inside != null && gained.includes(located.inside)
          ? `A visible slot gained ${colorName(located.inside, before.palette ?? [])}, matching the marker at the inferred map position.`
          : reset ? 'The starting chart returned. SIC resumed from its starting marker.' : '');
      if (!reviewEvidence && atStart) {
        const marker = anchor.nodes.find(node => same(node.center, anchor.current));
        const resolutionAnimation = marker && observedTrackedRegions(frames, second, [{ label: 'Position mark at the starting room', box: marker.bbox }]);
        return { events: [], reviewEvidence: `The returned chart marks the starting room at ${chartLocation(anchor.current)} as the current position.`,
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (!reviewEvidence && changed) return { ...describeUnlocatedRoom(first, second, frames, local.chart.field_bottom, positions, !!anchor),
        resolutionObservation: measureChartRoomChange({ before, after, input: command.action_ref, first, second,
          fieldBottom: local.chart.field_bottom, predictedRooms: positions, unregisteredMark: !!anchor }) };
      const unchanged = `The room display stayed the same. SIC keeps ${positions.length} possible ${positions.length === 1 ? 'position' : 'positions'} because this view cannot confirm whether the move crossed the chart link.`;
      const observed = reviewEvidence || unchanged;
      const width = second[0]?.length;
      const comparedRoom = !reviewEvidence && positions.length > 1 && width && chart.field_bottom > 0
        ? observedTrackedRegions(frames, second, [{ label: 'Unchanged room view', box: [0, 0, width - 1, chart.field_bottom - 1] }]) : undefined;
      const resolutionAnimation = opening?.animation
        ? { ...opening.animation, ...(acquiredMark ? { supportingObservationRef: acquiredMark } : {}) }
        : registration?.animation ?? comparedRoom;
      const resolutionObservation = opening ? measureChartSlotConsumption({ before, after, input: command.action_ref,
        first, second, frames, sourceChart: local.chart, returnedChart: chart, ink: opening.color, edge: opening.edge,
        bounds: opening.bounds, beforeFrameIndex: opening.beforeFrameIndex, frameIndex: opening.animation?.frameIndex ?? null,
        ...(acquiredMark ? { acquiredMarkRef: acquiredMark } : {}), recordedOpen: state.open })
        : registration && fragment ? measureChartRegisteredView({ before, after, input: command.action_ref, first, second,
          sourceChart: local.chart, returnedChart: state.chart, earlierCandidates: plausible, previousOpen: local.open, returnedOpen: state.open,
          previousVisits: local.visited, returnedVisits: state.visited, returnedChartRooms: state.chartRooms })
          : !reviewEvidence && !changed ? measureChartUnchangedRoom({ before, after, input: command.action_ref, first, second,
            fieldBottom: chart.field_bottom, previousRooms: local.positions, attemptedRooms: edges.map(edge => edge.to), possibleRooms: positions }) : undefined;
      return { events: [], reviewEvidence: observed, ...(resolutionObservation ? { resolutionObservation } : {}),
        ...(opening || registration ? { resolutionFinding: { verdict: 'supported', observed } as const }
          : !reviewEvidence ? { resolutionFinding: { verdict: 'undecided', observed } as const } : {}),
        ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as Local | null); },
  };
}
