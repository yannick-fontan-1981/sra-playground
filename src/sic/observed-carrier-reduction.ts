import { carrierChoiceRationale, type CarrierChoiceFacts } from './choice-structure-rationales.ts';
import { boundedReductionRouteCooperative, mergeReductionScene, packReductionState, reductionLayout, reductionMoved, reductionScan,
  reductionState, reductionSuccessors, reductionVisibleCells, REDUCTION_VECTORS,
  type ReductionModel, type ReductionOperation, type ReductionPoint, type ReductionScene, type ReductionSearchResult,
} from '../logos-engine/v6-reduction-transport.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sicNeedId } from './need-identity.ts';
import { acquireCarrierView, carrierView, reconcileCarrierTraffic, unpackCarrierView,
  type CarrierBoundaryTraffic, type CarrierView } from './carrier-camera.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { observeFinalReduction } from './reduction-completion.ts';
import { completionAnimationOnOldBoard } from './observed-role-completion.ts';
import { observedTrackedRegions } from './completion-evidence.ts';

export const observedCarrierReductionId = 'sic_transport_and_reduce_visible_population';
export const observedCarrierStrategies = {
  identify_carrier_motion: 'Test how the outlined piece moves along the visible rail',
  move_carrier_into_range: 'Move along the rail toward the planned landing or transfer',
  position_carried_intermediate: 'Move along the rail and verify the intermediate piece',
  select_piece_for_reduction: 'Select the piece that can jump over its neighbor',
  verify_reduction_landing: 'Jump to the measured landing and verify that one piece is removed',
  verify_preserved_intermediate: 'Use the intermediate for access and verify that it stays in place',
  verify_dock_transfer: 'Test a transfer between the carrier and the fixed landing across the gap',
} as const;

type Packed = ReturnType<typeof packReductionState>;
type Motion = { vector: ReductionPoint; ref: string };
type Calibration = { epoch: number; model: ReductionModel | null; refs: string[] };
type Witness = { epoch: number; unit: number; pitch: number; token: number; refs: string[] };
type RecalledControls = { epoch: number; controls: Record<string, Motion> };
type Supports = { floor: string[]; rails: string[]; edges: string[] };
type Segment = { purpose: 'solve' | 'reduce' | 'reveal' | 'survey_ingress'; path: ReductionOperation[] };
type State = { epoch: number; model: ReductionModel; controls: Record<string, Motion>; tested: string[];
  selected: ReductionPoint | null; selectedSupports: Supports | null; stopped: boolean; refs: string[]; view?: CarrierView;
  followVacated?: boolean; peerJumpEvidence?: string; peerJumpRefuted?: true;
  ingress?: ReductionPoint; traffic?: CarrierBoundaryTraffic;
  routeRevision?: { observationRef: string; explanation: string; facts?: CarrierChoiceFacts['revision'] };
  segment?: Segment; reveal?: { direction: ReductionPoint; testedLandings: string[] } };
type Choice = { stage: 'probe' | 'move' | 'select' | 'jump'; command: NativeCommand; effect: Packed | null;
  addressed: ReductionPoint | null; source: ReductionPoint | null; landing: ReductionPoint | null; intermediate?: ReductionPoint;
  carried?: boolean; dock?: boolean; peerTrial?: boolean; reframes?: true };
type Proposal = NativeProposal & { local: State; choice: Choice; current: Packed; needId: string; directionalSeries?: Choice[] };
const same = (first: unknown, second: unknown) => JSON.stringify(first) === JSON.stringify(second);
const hasPosition = (positions: readonly ReductionPoint[] | undefined, point: ReductionPoint) =>
  !!positions?.some(([x, y]) => x === point[0] && y === point[1]);
const directionName = ([x, y]: ReductionPoint) => x > 0 ? 'right' : x < 0 ? 'left' : y > 0 ? 'down' : 'up';
type PlannedJump = { source: ReductionPoint; landing: ReductionPoint; railMoves: number; arrangement: Packed };

function nextSupportedJump(scene: ReductionScene, segment: Segment, stage: Choice['stage']): PlannedJump | undefined {
  if (stage !== 'move') return undefined;
  const railMoves = segment.path.findIndex(step => step[0] === 'jump');
  const jump = segment.path[railMoves];
  if (jump?.[0] !== 'jump') return undefined;
  let arrangement = reductionState(scene);
  for (const step of segment.path.slice(0, railMoves)) {
    if (step[0] === 'move') arrangement = reductionMoved(arrangement, step[1], scene.edges, scene.plots, scene.followVacated);
  }
  return { source: jump[1], landing: jump[2], railMoves, arrangement: packReductionState(arrangement) };
}

function visibleBoardPosition({ model, view }: Pick<State, 'model' | 'view'>, point: ReductionPoint) {
  const [l, t, r, b] = boxFor(model, point, view?.offset);
  return l >= 0 && t >= 1 && r < model.width && b < model.height
    ? boardPixelLocation(Math.floor((l + r + 1) / 2), Math.floor((t + b + 1) / 2)) : null;
}

function boardPlace(location: Pick<State, 'model' | 'view'>, point: ReductionPoint) {
  return visibleBoardPosition(location, point) ?? 'a square beyond the current view';
}

function describeJumpPreparation(local: State, before: Packed, jump: PlannedJump, index: number) {
  const { source, landing, arrangement } = jump;
  const middle: ReductionPoint = [(source[0] + landing[0]) / 2, (source[1] + landing[1]) / 2];
  const at = boardPlace(local, landing);
  const here = boardPlace(local, source);
  const available = (positions: Packed, point: ReductionPoint) =>
    hasPosition(positions[0], point) || hasPosition(positions[3], point);
  const steps = jump.railMoves - index;
  const connection = hasPosition(arrangement[1], landing) && !hasPosition(before[1], landing)
    ? `The next jump needs a platform at its landing at ${at}.`
    : !available(before, source) && available(arrangement, source)
      ? `Move a piece to the planned jump start at ${here}.`
      : (hasPosition(arrangement[2], middle) && !hasPosition(before[2], middle))
        ? `Bring a support between the jump start at ${here} and its landing at ${at}.`
        : !available(before, middle) && available(arrangement, middle)
          ? `Bring a piece between ${here} and ${at} so the next jump has something to cross.`
          : available(before, landing) && !available(arrangement, landing)
            ? `Clear the occupied landing at ${at} for the next jump.`
            : `The measured route leads to a jump from ${here} to ${at}.`;
  return `${connection} ${steps === 1 ? 'One rail move remains' : `${steps} rail moves remain`} before the jump.`;
}

function describeFollowingJump(local: State, segment: Segment, landing: ReductionPoint, support: ReductionPoint) {
  const railMoves = segment.path.slice(1).findIndex(step => step[0] === 'jump');
  if (railMoves < 0) return ' The jump is projected to keep the intermediate support in place.';
  const next = segment.path[railMoves + 1]!;
  if (next[0] !== 'jump') return '';
  const [, source, destination] = next;
  const start = boardPlace(local, source), end = boardPlace(local, destination);
  if (railMoves > 0) return ` The plan then has ${railMoves} rail ${railMoves === 1 ? 'move' : 'moves'} before the jump from ${start} to ${end}.`;
  if (same(source, landing)) return ` This landing is the starting point for the next planned jump to ${end}.`;
  const middle = [(source[0] + destination[0]) / 2, (source[1] + destination[1]) / 2];
  return same(middle, support) ? ` Leaving the support in place also prepares the next jump from ${start} to ${end}.`
    : ` The next planned jump goes from ${start} to ${end}.`;
}

function describeLaterRailLanding(local: State, scene: ReductionScene, before: Packed, choice: Choice, segment: Segment, index: number) {
  if (choice.stage !== 'move' || choice.reframes || !choice.effect) return undefined;
  const newLandings = choice.effect[1].filter(point => !hasPosition(before[1], point) && !scene.floor.has(point.join(',')));
  if (!newLandings.length) return undefined;
  let jumps = 0;
  for (const operation of segment.path.slice(index + 1)) {
    if (operation[0] === 'move') break;
    if (++jumps > 1 && hasPosition(newLandings, operation[2])) {
      return `The platform moves into place for a later jump to ${boardPlace(local, operation[2])}.`;
    }
  }
}

function describeRouteComparison(local: State, segment: Segment, comparison: NonNullable<ReductionSearchResult['comparison']>,
  fullSearchStatus?: ReductionSearchResult['status']) {
  const destination = segment.purpose === 'solve' ? 'leave one piece in the tracked group'
    : segment.purpose === 'reduce' ? 'remove a piece the current map makes reachable' : 'reach a position that can reveal more of the board';
  const prior = segment.purpose === 'solve' ? ''
    : fullSearchStatus === 'resource_bound' ? 'The search for a complete route reached its limit. '
      : fullSearchStatus === 'exhausted' ? 'The current map and command budget gave no complete route. ' : '';
  const cost = comparison.commandCost;
  const start = segment.path[0];
  const prepared = start?.[0] === 'jump' && same(local.selected, start[1]);
  const commandCount = `${cost} modeled ${cost === 1 ? 'command' : 'commands'}`;
  const selection = prepared ? ' That count includes the selection already made for this jump.' : '';
  const ranking = comparison.ordering === 'pair_alignment'
    ? `SIC prioritizes positions where the pieces can line up for a jump. This route costs ${commandCount} to ${destination}.`
    : `The lowest-cost route the model found uses ${commandCount} to ${destination}.`;
  const count = comparison.firstOperationCount;
  const alternatives = comparison.firstOperations.filter(operation => !same(operation, segment.path[0])).slice(0, 3)
    .map(operation => ({
      id: operation[0] === 'move' ? `Move the rail platform ${directionName(operation[1])} first`
        : `Jump first from ${boardPlace(local, operation[1])} to ${boardPlace(local, operation[2])}`,
      applicability: 'applicable', result: 'lower_priority',
      reason: 'The model admitted this start. The search reached its target with the selected route first.',
    }));
  return { why: prior + ranking + selection + (count > 1 ? ` SIC considered ${count} ways to start the route.` : ''), alternatives };
}

function describeCarrierChoice(choice: Choice, local: State, before: Packed, segment: Segment,
  jump: PlannedJump | undefined, index: number, vector: ReductionPoint | undefined, revealGoal: string | undefined) {
  if (choice.stage === 'probe') return {
    mode: 'measurement',
    why: vector ? `The proposed route first needs a move ${directionName(vector)}. This input is untested and SIC still needs to match a command to that direction.`
      : 'The outline sits on the visible rail. Test this input to check whether that outline moves.',
    expected: 'Compare the outline’s position with the rail and check whether any other piece moves with it.',
  };
  if (choice.reframes) return {
    why: 'Part of the planned jump is outside the current view. SIC needs to see both ends to check the landing.',
    expected: 'Check whether both the starting square and the landing square come into view.',
  };
  if (choice.stage === 'move') {
    const preparation = jump ? describeJumpPreparation(local, before, jump, index) : undefined;
    const motion = local.controls[choice.command.action_ref];
    const knownMovement = motion && `An earlier return confirmed that this command moves the outline ${directionName(motion.vector)} along the rail.`;
    const goal = segment.purpose === 'survey_ingress' ? 'The rail continues beyond the visible board. SIC follows the loaded platform to see what arrives along it.'
      : [preparation, revealGoal].filter(Boolean).join(' ') || 'SIC follows a route built from measured rail moves and jump landings.';
    return {
      why: [knownMovement, goal].filter(Boolean).join(' '),
      expected: describePlatformMotion(before, choice.effect, local)
        ?? 'Check which outlines move along their rails and whether any piece rides with them.',
      ...(motion ? { primaryEvidence: motion.ref } : {}),
    };
  }
  const start = boardPlace(local, choice.source!);
  const end = boardPlace(local, choice.landing!);
  if (choice.stage === 'select') return {
    why: `Select the piece at ${start} because the reachable jump starts there and ends at ${end}.`,
    expected: `Check for the selection at ${start} before issuing the jump.`,
  };
  const reduces = !!choice.effect && choice.effect[0].length < before[0].length;
  const middle: ReductionPoint = choice.intermediate ?? [(choice.source![0] + choice.landing![0]) / 2, (choice.source![1] + choice.landing![1]) / 2];
  const between = boardPlace(local, middle);
  return {
    why: choice.peerTrial ? `Two matching pieces are in position at ${start} and ${between}. A jump to ${end} tests whether both pieces stay in play.`
      : choice.dock ? `The platform and the fixed landing at ${end} are aligned across the gap. That makes this transfer reachable now.`
        : reduces ? `The jump from ${start} to ${end} crosses the piece at ${between}. The model predicts its removal, leaving ${choice.effect![0].length} pieces in the tracked group.`
          : `The support at ${between} gives the piece a way to jump from ${start} to ${end}.${describeFollowingJump(local, segment, choice.landing!, middle)}`,
    expected: reduces ? `Look for the jumping piece at ${end} and check whether the crossed piece at ${between} disappears.`
      : choice.intermediate ? `Look for the jumping piece at ${end} and check that the piece or support at ${between} remains in place.`
        : `Look for the jumping piece at ${end} and compare the remaining positions with the projected route.`,
  };
}

function describePlatformMotion(before: Packed, after: Packed | null, local: State) {
  if (!after || before[1].length !== after[1].length) return undefined;
  const moves = after[1].flatMap((point, index) => same(point, before[1][index]) ? [] : [{ from: before[1][index]!, point }]);
  if (moves.length === 0) return 'Check whether the rail outlines keep their current positions.';
  const follows = moves.filter(({ from, point }) => [0, 2, 3].some(slot => hasPosition(before[slot], from)
    && hasPosition(after[slot], point) && !hasPosition(after[slot], from))).length;
  const motion = moves.length === 1 ? `The rail outline should move to ${boardPlace(local, moves[0]!.point)}.`
    : `${moves.length} rail outlines should move together.`;
  return motion + (follows ? ` Compare the ${follows === 1 ? 'piece or support' : 'pieces or supports'} expected to move with them.` : '');
}

function observedRailLoads(before: Packed, after: Packed, moves: readonly { from: ReductionPoint; to: ReductionPoint }[],
  local: State, priorView: State = local) {
  const followed = moves.flatMap(({ from, to }) => {
    const start = visibleBoardPosition(priorView, from), end = visibleBoardPosition(local, to);
    if (!start || !end || !visibleBoardPosition(local, from) || !visibleBoardPosition(priorView, to)) return [];
    const moved = [0, 2, 3].some(slot => hasPosition(before[slot], from) && !hasPosition(before[slot], to)
      && hasPosition(after[slot], to) && !hasPosition(after[slot], from));
    return moved ? [{ start, end }] : [];
  });
  if (followed.length === 1) {
    const { start, end } = followed[0]!;
    return priorView !== local ? `A piece or support moved with a rail outline. It appears at ${start} before the view shifts and at ${end} afterward.`
      : `A piece or support moved with a rail outline from ${start} to ${end}.`;
  }
  return followed.length > 1 ? `${followed.length} rail outlines moved together with a tracked piece or support on each.` : '';
}

function observedRailComparison(before: Packed, after: Packed, prior: State, returned: State, rows: NativeRows,
  frames: readonly NativeRows[]) {
  const arrivals = after[1].filter(point => visibleBoardPosition(returned, point));
  if (!arrivals.length) return undefined;
  const focus = arrivals.map(point => ({
    label: [0, 2, 3].some(slot => hasPosition(after[slot], point)) ? 'Rail outline and its occupant at return' : 'Rail outline at return',
    box: boxFor(returned.model, point, returned.view?.offset),
  }));
  for (const point of before[1]) {
    const from = boxFor(prior.model, point, prior.view?.offset);
    if (visibleBoardPosition(prior, point) && !focus.some(({ box }) => same(from, box))) {
      focus.push({ label: 'Rail outline before the command', box: from });
    }
  }
  return observedTrackedRegions(frames, rows, focus);
}

function projectedOffscreenRailChanges(before: Packed, choice: Choice, local: State) {
  return (choice.effect?.[1] ?? []).filter(point => !hasPosition(before[1], point) && !visibleBoardPosition(local, point)).length;
}

function describeRailPositionChanges(before: Packed, after: Packed, local: State, prior: State, choice: Choice) {
  const arrivals = after[1].filter(point => !hasPosition(before[1], point));
  const departures = before[1].filter(point => !hasPosition(after[1], point));
  const visibleArrivals = arrivals.flatMap(point => {
    const location = visibleBoardPosition(local, point);
    return location ? [location] : [];
  });
  const visibleDepartures = departures.filter(point => visibleBoardPosition(prior, point) && visibleBoardPosition(local, point));
  const hidden = projectedOffscreenRailChanges(before, choice, local);
  const entered = visibleArrivals.length === 1 ? `A rail outline is visible at ${visibleArrivals[0]} in the return.`
    : visibleArrivals.length > 1 ? `${visibleArrivals.length} new visible positions show rail outlines, including ${visibleArrivals[0]}.` : '';
  const left = visibleDepartures.length === 1 ? 'One previously occupied rail position is visibly empty.'
    : visibleDepartures.length > 1 ? `${visibleDepartures.length} previously occupied rail positions are visibly empty.` : '';
  const projected = hidden === 1 ? 'The model projects one additional position change beyond the current view.'
    : hidden > 1 ? `The model projects ${hidden} additional position changes beyond the current view.` : '';
  return [left, entered, projected].filter(Boolean).join(' ') || undefined;
}

function describeCarrierReturn(before: Packed, after: Packed, choice: Choice, local: State, matched: boolean | null,
  priorView?: State): string | undefined {
  if (choice.stage === 'select') return matched ? `The selection appeared at ${boardPlace(local, choice.source!)}. The piece is ready for the planned jump.`
    : 'The click did not show the selection needed for the jump.';
  if (choice.stage === 'move' || choice.stage === 'probe') {
    const name = 'rail outline';
    const prior = priorView ?? local;
    if (before[1].length !== 1 || after[1].length !== 1) {
      if (!before[1].length || !after[1].length) return describeRailPositionChanges(before, after, local, prior, choice);
      if (same(before[1], after[1])) return before[1].some(point => visibleBoardPosition(prior, point) && visibleBoardPosition(local, point))
        ? 'The rail outlines visible in both views stayed in the same positions on the map.' : undefined;
      const [x, y] = before[1][0]!, [u, v] = after[1][0]!, offset: ReductionPoint = [u - x, v - y];
      const squares = Math.abs(offset[0]) + Math.abs(offset[1]);
      if (squares > 0 && (offset[0] === 0 || offset[1] === 0) && before[1].length === after[1].length
        && before[1].every(([a, b]) => hasPosition(after[1], [a + offset[0], b + offset[1]]))) {
        const moves = before[1].map(from => ({ from, to: [from[0] + offset[0], from[1] + offset[1]] as ReductionPoint }));
        const visible = moves.filter(({ from, to }) => visibleBoardPosition(prior, from) && visibleBoardPosition(local, to));
        if (visible.length === moves.length) {
          const moved = `The ${moves.length} tracked rail outlines shifted ${squares} ${squares === 1 ? 'square' : 'squares'} ${directionName(offset)} together${priorView ? ' on the mapped rails' : ''}.`;
          return [moved, observedRailLoads(before, after, visible, local, priorView)].filter(Boolean).join(' ');
        }
      }
      return describeRailPositionChanges(before, after, local, prior, choice);
    }
    const from = before[1][0]!, to = after[1][0]!, [x, y] = from, [u, v] = to;
    if (!visibleBoardPosition(prior, from) || !visibleBoardPosition(local, to)) {
      return describeRailPositionChanges(before, after, local, prior, choice);
    }
    if (x === u && y === v) return `The ${name} stayed on the same square.`;
    const steps = Math.abs(u - x) + Math.abs(v - y);
    const moved = x === u || y === v ? `${steps} ${steps === 1 ? 'square' : 'squares'} ${directionName([u - x, v - y])}`
      : `to ${boardPlace(local, to)}`;
    return [`The ${name} moved ${moved}.`, observedRailLoads(before, after, [{ from, to }], local, priorView)].filter(Boolean).join(' ');
  }
  const reduced = before[0].length - after[0].length;
  const landing = choice.landing && visibleBoardPosition(local, choice.landing);
  const earlierLanding = priorView && choice.landing && visibleBoardPosition(priorView, choice.landing);
  const arrived = !matched || !choice.landing ? '' : !landing ? 'The planned landing is outside the current view.'
    : priorView && earlierLanding !== landing ? `The piece reached the planned landing, now shown at ${landing}.`
      : `The piece reached ${landing}.`;
  let crossing: string | undefined;
  if (matched && choice.source && choice.landing && choice.effect && choice.effect[0].length < before[0].length) {
    const middle: ReductionPoint = [(choice.source[0] + choice.landing[0]) / 2, (choice.source[1] + choice.landing[1]) / 2];
    if (hasPosition(before[0], middle) && !hasPosition(after[0], middle)) {
      const position = visibleBoardPosition(local, middle);
      crossing = position ? `The crossed piece disappeared from ${position}${priorView ? ' in the shifted view' : ''}.`
        : 'The crossed square is outside the current view. This return leaves its occupancy unverified.';
    }
  }
  const count = reduced > 0 ? reduced === 1 ? 'The measured piece count decreased by one.' : `The measured piece count decreased by ${reduced}.`
    : reduced === 0 ? matched && choice.intermediate ? 'The intermediate piece or support stayed in place.' : 'The tracked piece count stayed the same.' : '';
  return [arrived, crossing, count].filter(Boolean).join(' ') || undefined;
}

const packed = (scene: ReductionScene) => packReductionState(reductionState(scene));
const scopeAttempt = (input: string, current: Packed) => JSON.stringify([input, current]);

function verifyCarrierReductionFinish(choice: Choice, local: State, current: Packed, first: NativeRows, frames: readonly NativeRows[]) {
  const { source, landing, effect } = choice, { model, view } = local;
  if (choice.stage !== 'jump' || !source || !landing || effect?.[0].length !== 1 || current[0].length !== 2
    || !hasPosition(current[0], source) || !hasPosition(effect[0], landing)) return undefined;
  const middle: ReductionPoint = [(source[0] + landing[0]) / 2, (source[1] + landing[1]) / 2];
  if (!hasPosition(current[0], middle) || hasPosition(current[0], landing)) return undefined;
  const offset = view?.offset, known = view && unpackCarrierView(view);
  return observeFinalReduction(first, frames, boxFor(model, source, offset), boxFor(model, middle, offset), boxFor(model, landing, offset),
    model.token, rows => {
      const measured = reductionScan(rows, model);
      return same(packed(view ? mergeReductionScene(known!, measured, model, view.offset) : measured), effect);
    }, { allowPartial: true });
}

function describeUnseenFinalJump(choice: Choice, local: State, current: Packed) {
  const { stage, landing, source, intermediate, effect } = choice;
  if (stage !== 'jump' || !source || !landing || !effect) return undefined;
  const from = boardPlace(local, source), to = boardPlace(local, landing);
  const reduced = effect[0].length < current[0].length;
  const over = intermediate ? ` over the piece or support at ${boardPlace(local, intermediate)}` : '';
  const expected = reduced ? ` SIC expected the jump to leave ${effect[0].length} ${effect[0].length === 1 ? 'piece' : 'pieces'} in the tracked group.` : '';
  return { reviewEvidence: `The final command targeted a jump from ${from} to ${to}${over}.${expected} The level advanced before the landing and the remaining pieces could be verified.` };
}

const origin: ReductionPoint = [0, 0];
function remeasureAuxiliaryLayout(observation: NativeObservation, rows: NativeRows, previous: ReductionModel): ReductionModel | null {
  const { floor, token, ring, rail, unit, pitch } = previous;
  const squares = observation.entities.filter(entity => entity.palette_value === floor && entity.rectangular && entity.area === unit ** 2
    && entity.bbox[2] - entity.bbox[0] + 1 === unit && entity.bbox[3] - entity.bbox[1] + 1 === unit);
  const phases = new Map(squares.map(({ bbox: [x, y] }) => [`${x % pitch},${y % pitch}`, [x % pitch, y % pitch] as ReductionPoint]));
  if (squares.length < 4 || phases.size !== 1 || ring === null || rail === null) return null;
  const phase = [...phases.values()][0]!;
  const cells = observation.entities.filter(({ bbox: [x, y, r, b], area, palette_value }) =>
    ![floor, ring, rail].includes(palette_value) && r - x + 1 === unit && b - y + 1 === unit && area > unit ** 2 / 2 && area < unit ** 2
    && x % pitch === phase[0] && y % pitch === phase[1]);
  const tokens = cells.filter(cell => cell.palette_value === token);
  const others = cells.filter(cell => cell.palette_value !== token);
  // The earlier witness identifies the token; the matching auxiliary and scanned rail corroborate the layout.
  if (!tokens.length || !others.length || new Set(others.map(cell => cell.palette_value)).size !== 1
    || !others.every(cell => tokens.some(peg => same(peg.mask, cell.mask)))) return null;
  const model = { floor, token, ring, rail, unit, pitch, phase, width: rows[0]!.length, height: rows.length, auxiliary: others[0]!.palette_value };
  const scan = reductionScan(rows, model);
  if (scan.carriers.length && scan.edges.size) return model;
  if (others.length < 2) return null;
  const clipped = { ...model, trackCoveredRails: true, trackClippedCarrierRows: true };
  const recovered = reductionScan(rows, clipped);
  return recovered.carriers.length && recovered.edges.size ? clipped : null;
}

function boundaryLandings(model: ReductionModel, view: CarrierView, scene: ReductionScene, reveal: NonNullable<State['reveal']>) {
  const visible = reductionVisibleCells(model, view.offset), [dx, dy] = reveal.direction;
  const depth = (cell: string) => {
    const [x, y] = cell.split(',').map(Number);
    return x! * dx + y! * dy;
  };
  const edge = Math.max(...[...visible].map(depth));
  const attempted = new Set(reveal.testedLandings);
  return new Set([...scene.floor, ...scene.rails].filter(cell =>
    visible.has(cell) && depth(cell) >= edge - 1 && !attempted.has(cell)));
}

function carrierScopeForPair(scene: ReductionScene, direction: ReductionPoint) {
  const points = [...scene.pegs].map(cell => cell.split(',').map(Number) as ReductionPoint), [dx, dy] = direction;
  const depth = ([x, y]: ReductionPoint) => x * dx + y * dy;
  if (points.length !== 2 || depth(points[0]!) === depth(points[1]!)) return scene;
  const anchor = depth(points[0]!) > depth(points[1]!) ? points[0]! : points[1]!;
  const support = (cell: string) => (scene.floor.has(cell) || scene.rails.has(cell)) && !scene.plots?.has(cell);
  const nearby = new Set<string>();
  const shifted = ([x, y]: ReductionPoint, [u, v]: ReductionPoint, times: number): string => [x + u * times, y + v * times].join(',');
  for (const vector of REDUCTION_VECTORS) {
    for (const roles of [[0, 1, 2], [-1, 0, 1]]) {
      const triplet = roles.map(step => shifted(anchor, vector, step));
      if (triplet.every(support)) for (const cell of triplet) if (scene.rails.has(cell)) nearby.add(cell);
    }
  }
  if (!nearby.size) return scene;
  for (const carrier of scene.carriers) {
    const cell = carrier.join(',');
    if (scene.pegs.has(cell) || scene.auxiliaries?.has(cell)) nearby.add(cell);
  }
  for (const cell of nearby) {
    const [x, y] = cell.split(',').map(Number) as ReductionPoint;
    for (const [dx, dy] of REDUCTION_VECTORS) {
      const next = [x + dx, y + dy].join(',');
      if (scene.edges.has(cell + '>' + next)) nearby.add(next);
    }
  }
  const carriers = scene.carriers.filter(cell => nearby.has(cell.join(',')));
  if (!carriers.length || carriers.length === scene.carriers.length) return scene;
  const carriedPlots = scene.carriedPlots && new Set([...scene.carriedPlots].filter(cell => nearby.has(cell)));
  return { ...scene, carriers, ...(carriedPlots ? { carriedPlots } : {}) };
}

function projectReductionPath(scene: ReductionScene, path: readonly ReductionOperation[], visible?: ReadonlySet<string>) {
  let state = reductionState(scene);
  for (const step of path) {
    if (step[0] === 'move') {
      state = reductionMoved(state, step[1], scene.edges, scene.plots, scene.followVacated);
    } else {
      if (visible && (!visible.has(step[1].join(',')) || !visible.has(step[2].join(',')))) return undefined;
      const jump = [...reductionSuccessors(state, scene)].find(([, option]) => same(option, step));
      if (!jump) return undefined;
      state = jump[0];
    }
  }
  return state;
}

function describeRevealGoal(local: State, scene: ReductionScene, segment: Segment) {
  if (segment.purpose !== 'reveal') return undefined;
  const last = segment.path.at(-1);
  if (last?.[0] === 'jump') return `The route ends with a jump to ${boardPlace(local, last[2])} to test what comes into view there.`;
  if (last?.[0] !== 'move') return undefined;
  const known = scene.known_cells;
  const end = projectReductionPath(scene, segment.path);
  if (known && end) {
    const loadedAtEdge = end[1].filter(([x, y]) => {
      const cell = [x, y].join(',');
      return (end[0].has(cell) || end[3]?.has(cell))
        && REDUCTION_VECTORS.some(([dx, dy]) => !known.has([x + 2 * dx, y + 2 * dy].join(',')));
    });
    if (loadedAtEdge.length === 1) {
      return `The route is projected to bring the platform and piece to ${boardPlace(local, loadedAtEdge[0]!)} beside squares SIC has yet to see. Check whether the piece stays on the platform and what comes into view.`;
    }
    if (loadedAtEdge.length > 1) return `The model projects ${loadedAtEdge.length} platforms with pieces aboard beside gaps in the map. Check which pieces move with the platforms and which landings come into view.`;
  }
  return `The last rail move goes ${directionName(last[1])}. SIC will check what comes into view after it.`;
}

function boundaryIngress(scene: ReductionScene, controls: State['controls'], current: Packed): Segment | null {
  if (!scene.known_cells || !scene.auxiliaries?.size) return null;
  const candidates = REDUCTION_VECTORS.filter(([dx, dy]) =>
    Object.values(controls).some(({ vector }) => same(vector, [dx, dy]))
    && scene.carriers.some(([x, y]) => scene.auxiliaries!.has([x, y].join(','))
      && !scene.known_cells!.has([x - dx, y - dy].join(','))
      && scene.edges.has([x, y].join(',') + '>' + [x + dx, y + dy].join(','))));
  if (candidates.length !== 1) return null;
  return continuingIngress(scene, candidates[0]!, current);
}

function continuingIngress(scene: ReductionScene, vector: ReductionPoint, current: Packed): Segment | null {
  const projected = packReductionState(reductionMoved(reductionState(scene), vector, scene.edges, scene.plots, scene.followVacated));
  return same(projected[3], current[3]) ? null : { purpose: 'survey_ingress', path: [['move', vector]] };
}

function readPlot(observation: NativeObservation, model: ReductionModel): ReductionModel['plot'] {
  const { unit, pitch, phase, floor, token, rail, ring } = model;
  const groups = new Map<string, { plot: NonNullable<ReductionModel['plot']>; count: number }>();
  for (const entity of observation.entities) {
    const [l, t, r, b] = entity.bbox, ink = entity.palette_value;
    if ([floor, token, rail, ring, model.auxiliary].includes(ink) || r - l + 1 !== unit || b - t + 1 !== unit || entity.rectangular
      || entity.area < unit ** 2 / 2) continue;
    const offsetBy = (value: number, axis: number) => value - phase[axis]! - Math.round((value - phase[axis]!) / pitch) * pitch;
    const offset: ReductionPoint = [offsetBy(l, 0), offsetBy(t, 1)];
    if (Math.abs(offset[0]) + Math.abs(offset[1]) !== 1) continue;
    const plot = { ink, offset, mask: entity.mask }, signature = JSON.stringify(plot);
    const group = groups.get(signature);
    groups.set(signature, { plot, count: (group?.count ?? 0) + 1 });
  }
  const plots = [...groups.values()].filter(group => group.count >= 2);
  return plots.length === 1 ? plots[0]!.plot : undefined;
}

function boxFor(model: ReductionModel, [column, row]: ReductionPoint, offset: ReductionPoint = origin): NativeBox {
  const x = model.phase[0] + (column - offset[0]) * model.pitch, y = model.phase[1] + (row - offset[1]) * model.pitch;
  return [x, y, x + model.unit - 1, y + model.unit - 1];
}

function jumpViewDirection(model: ReductionModel, offset: ReductionPoint, source: ReductionPoint, landing: ReductionPoint): ReductionPoint | null {
  for (const cell of [source, landing]) {
    const [left, top, right, bottom] = boxFor(model, cell, offset);
    if (left < 0) return [-1, 0];
    if (right >= model.width) return [1, 0];
    if (top < 0) return [0, -1];
    if (bottom >= model.height) return [0, 1];
  }
  return null;
}

function visibleSelection(model: ReductionModel, cell: ReductionPoint, first: NativeRows, second: NativeRows, offset = origin): boolean {
  const [left, top, right, bottom] = boxFor(model, cell, offset);
  for (let y = Math.max(0, top - 1); y <= Math.min(first.length - 1, bottom + 1); y++) {
    for (let x = Math.max(0, left - 1); x <= Math.min(first[y]!.length - 1, right + 1); x++) {
      if (first[y]![x] !== second[y]?.[x]) return true;
    }
  }
  return false;
}

function fitCarrierMotion(scene: ReductionScene, after: Packed): ReductionPoint | null {
  const current = reductionState(scene);
  if (same(packReductionState(current), after)) return null;
  const fits = REDUCTION_VECTORS.filter(vector => same(packReductionState(reductionMoved(current, vector, scene.edges, scene.plots)), after));
  return fits.length === 1 ? fits[0]! : null;
}

function plannerScene(rows: NativeRows, model: ReductionModel, selectedSupports: Supports | null): ReductionScene {
  const visible = reductionScan(rows, model);
  if (!selectedSupports) return visible;
  return mergeReductionScene({ ...visible, floor: new Set(selectedSupports.floor), rails: new Set(selectedSupports.rails),
    edges: new Set(selectedSupports.edges) }, visible, model, [0, 0]);
}

function isAddressed(model: ReductionModel, cell: ReductionPoint, command: NativeCommand): boolean {
  const [left, top, right, bottom] = boxFor(model, cell);
  const { x, y } = command.data;
  return typeof x === 'number' && typeof y === 'number' && x >= left && x <= right && y >= top && y <= bottom;
}

export function createSicObservedCarrierReduction(): NativeFamily<Proposal> {
  let calibration: Calibration | null = null, witness: Witness | null = null, state: State | null = null;
  let recalled: RecalledControls | null = null;
  return {
    id: observedCarrierReductionId,
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedPressureRecoveryGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (!state || state.epoch !== observation.level_epoch || state.stopped
        || state.refs.at(-1) !== observation.observation_ref) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal && proposal.choice.effect && proposal.choice.stage !== 'probe' && !proposal.choice.peerTrial ? proposal : null;
    },
    observePublicOutcome(before, after, command, first, second) {
      if (command.action_ref !== 'ACTION6') return;
      if (calibration?.epoch !== before.level_epoch) {
        calibration = { epoch: before.level_epoch, model: reductionLayout(before, first), refs: [] };
      }
      const { model, refs } = calibration;
      if (!model) return;
      const scene = reductionScan(first, model);
      const options = [...reductionSuccessors(reductionState(scene), scene)].filter(([, operation]) =>
        operation[0] === 'jump' && isAddressed(model, operation[2], command));
      if (!options.length) return;
      const observed = [before.observation_ref, after.observation_ref];
      if (after.levels_completed > before.levels_completed && refs.length && options.some(([result]) => result[0].size === 1)) {
        witness = { epoch: after.level_epoch, unit: model.unit, pitch: model.pitch, token: model.token, refs: [...refs, ...observed] };
      } else if (before.level_epoch === after.level_epoch) {
        const result = packed(reductionScan(second, model));
        if (options.some(([expected]) => same(packReductionState(expected), result))) {
          calibration.refs = [...refs.slice(-4), ...observed];
        }
      }
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const retained = witness;
      if (remaining < 1 || retained?.epoch !== observation.level_epoch || !observation.available_action_refs.includes('ACTION6')) return null;
      const previous = state?.epoch === observation.level_epoch ? state : null;
      if (previous?.stopped) return null;
      if (previous?.view && previous.refs.at(-1) !== observation.observation_ref) return null;
      const inherited = state?.epoch === observation.level_epoch - 1 ? state : null;
      const recognized = previous?.model ?? reductionLayout(observation, rows);
      const measured = recognized ?? (inherited ? remeasureAuxiliaryLayout(observation, rows, inherited.model) : null);
      if (!measured || measured.unit !== retained.unit || measured.pitch !== retained.pitch || measured.token !== retained.token || measured.rail === null) return null;
      const plot = !previous ? readPlot(observation, measured) : undefined;
      const model = plot ? { ...measured, plot } : measured;
      const visible = plannerScene(rows, model, previous?.selectedSupports ?? null);
      const reuse = recalled?.epoch === observation.level_epoch ? recalled.controls : null;
      const view = previous?.view ?? (reuse && (visible.carriers.length > 1 || visible.plots?.size || visible.auxiliaries?.size)
        ? carrierView(origin, mergeReductionScene(null, visible, model, origin)) : null);
      const offset = inherited?.view?.offset;
      const direction: ReductionPoint | null = offset && (offset[0] === 0) !== (offset[1] === 0)
        ? [Math.sign(offset[0]), Math.sign(offset[1])] : null;
      const revealDirection = direction && !recognized && view && visible.pegs.size === 1 && visible.auxiliaries?.size ? direction : null;
      const local: State = previous ?? { epoch: observation.level_epoch, model: revealDirection ? { ...model, trackCoveredRails: true } : model,
        controls: view && reuse ? reuse : {}, tested: [],
        ...(view ? { view } : {}), ...(revealDirection ? { reveal: { direction: revealDirection, testedLandings: [] } } : {}),
        ...(visible.auxiliaries?.size && inherited?.followVacated ? { followVacated: true } : {}),
        ...(visible.auxiliaries?.size && inherited?.peerJumpEvidence && inherited.model.auxiliary === model.auxiliary
          ? { peerJumpEvidence: inherited.peerJumpEvidence } : {}),
        selected: null, selectedSupports: null, stopped: false, refs: [] };
      const scanned = view ? unpackCarrierView(view) : visible;
      const peerJump = !!local.peerJumpEvidence || !!model.trackClippedCarrierRows && !local.peerJumpRefuted;
      const scene = local.followVacated || local.reveal || peerJump ? { ...scanned,
        ...(local.followVacated ? { followVacated: true } : {}), ...(local.reveal || peerJump ? { allowDockTransfer: false } : {}),
        ...(peerJump ? { allowAuxiliaryPeerJump: true } : {}) } : scanned;
      const current = packed(scene);
      const exploratory = !!view && (!!scene.plots || !!scene.auxiliaries);
      if (!scene.carriers.length || !scene.edges.size || scene.pegs.size < (exploratory ? 1 : 2)) return null;
      const initial = reductionState(scene);
      const budget = remaining + Number(local.selected !== null), mobilePlot = Boolean(scene.carriedPlots?.size);
      const extended = mobilePlot || !!scene.auxiliaries?.size;
      const bounds = extended ? { maximumStates: 65_536, maximumFrontier: 131_072 }
        : { maximumStates: 8192, maximumFrontier: 16384 };
      const pending = extended ? local.segment?.path[0] : undefined;
      const retainedSegment = pending && [...reductionSuccessors(initial, scene)].some(([, next]) => same(next, pending))
        ? local.segment : null;
      const survey = local.ingress && continuingIngress(scene, local.ingress, current);
      const joinPair = view && scene.pegs.size === 2 && (local.reveal || local.traffic);
      const focused = local.reveal && joinPair && !retainedSegment ? carrierScopeForPair(scene, local.reveal.direction) : scene;
      const scoped = focused === scene ? null
        : await boundedReductionRouteCooperative(reductionState(focused), focused, budget, bounds, 'join_pair', execution, true);
      // A scoped search can ignore unrelated carriers. Check its route against the full scene before using it.
      const result = survey || retainedSegment || exploratory && scene.pegs.size === 1 ? null
        : scoped?.path && view && projectReductionPath(scene, scoped.path, reductionVisibleCells(model, view.offset))?.[0].size === 1 ? scoped
          : await boundedReductionRouteCooperative(initial, scene, budget, bounds, joinPair ? 'join_pair' : false, execution, true);
      const partial = !retainedSegment && exploratory && (result?.status === 'exhausted' || extended && result?.status === 'resource_bound')
        ? await boundedReductionRouteCooperative(initial, scene, budget, bounds, 'reduce', execution, true) : null;
      const landings = local.reveal && view && !retainedSegment ? boundaryLandings(model, view, scene, local.reveal) : null;
      const ingress = !retainedSegment && !local.traffic && !result?.path && !partial?.path && exploratory
        ? boundaryIngress(scene, local.controls, current) : null;
      let reveal = !survey && !ingress && !retainedSegment && view && (!result || result.status === 'exhausted' || extended && result.status === 'resource_bound') && !partial?.path
        ? await boundedReductionRouteCooperative(initial, scene, budget, bounds, landings ? { landings, auxiliary: true }
          : !model.trackClippedCarrierRows && scene.auxiliaries?.size && scene.carriers.length > 1 ? 'reveal_with_auxiliary' : true, execution, true) : null;
      if (landings && reveal?.status === 'exhausted') {
        reveal = await boundedReductionRouteCooperative(initial, scene, budget, bounds, { landings }, execution, true);
      }
      const segment: Segment | null = retainedSegment ?? (survey || ingress || null) ?? (result?.path ? { purpose: 'solve', path: result.path }
        : partial?.path ? { purpose: 'reduce', path: partial.path } : reveal?.path ? { purpose: 'reveal', path: reveal.path } : null);
      if (!segment) return null;
      let operation = segment.path[0];
      let reframes = false;
      if (view && operation?.[0] === 'jump') {
        const vector = jumpViewDirection(model, view.offset, operation[1], operation[2]);
        if (vector && Object.values(local.controls).some(control => same(control.vector, vector))) {
          const projected = packReductionState(reductionMoved(initial, vector, scene.edges, scene.plots, scene.followVacated));
          if (!same(projected, current)) {
            operation = ['move', vector];
            reframes = true;
          }
        }
      }
      if (!operation) return null;
      let choice: Choice;
      if (operation[0] === 'move') {
        const vector = operation[1], available = observation.available_action_refs;
        const known = available.find(input => same(local.controls[input]?.vector, vector));
        const probe = available.find(input => /^ACTION[1-4]$/.test(input) && !local.controls[input] && !local.tested.includes(scopeAttempt(input, current)));
        const input = known ?? probe;
        if (!input) return null;
        const effect = known ? packReductionState(reductionMoved(initial, vector, scene.edges, scene.plots, scene.followVacated)) : null;
        choice = { stage: known ? 'move' : 'probe', command: { action_ref: input, data: {} },
          effect, addressed: null, source: null, landing: null,
          ...(reframes ? { reframes: true } : {}),
          ...(effect?.[2] && !same(effect[2], current[2]) ? { carried: true } : {}) };
      } else {
        const [, source, landing] = operation, selected = same(local.selected, source);
        const cell = selected ? landing : source, box = boxFor(model, cell, view?.offset);
        const [x, y] = [Math.floor((box[0] + box[2] + 1) / 2), Math.floor((box[1] + box[3] + 1) / 2)];
        if (x < 0 || y < 0 || x >= model.width || y >= model.height) return null;
        const planned = [...reductionSuccessors(initial, scene)].find(([, candidate]) => same(candidate, operation));
        if (!planned) return null;
        const mid: ReductionPoint = [(source[0] + landing[0]) / 2, (source[1] + landing[1]) / 2];
        const midKey = mid.join(',');
        const auxiliaryJump = !!scene.auxiliaries?.has(source.join(','));
        const peerTrial = auxiliaryJump && scene.auxiliaries?.has(midKey) && !local.peerJumpEvidence;
        const carried = !!scene.carriedPlots?.has(midKey) ||
          !!scene.auxiliaries?.has(midKey) && scene.carriers.some(cell => same(cell, mid));
        const preserved = carried || scene.plots?.has(midKey) || scene.auxiliaries?.has(midKey)
          || auxiliaryJump && scene.pegs.has(midKey);
        const dock = !!scene.auxiliaries && !preserved && !scene.pegs.has(midKey);
        choice = { stage: selected ? 'jump' : 'select', command: { action_ref: 'ACTION6', data: { x, y } },
          effect: selected ? packReductionState(planned[0]) : current, addressed: cell, source, landing,
          ...(preserved ? { intermediate: mid, ...(carried ? { carried: true } : {}) } : {}), ...(dock ? { dock } : {}),
          ...(peerTrial ? { peerTrial } : {}) };
      }
      const strategy = choice.stage === 'probe' ? 'identify_carrier_motion'
        : choice.stage === 'move' ? choice.carried ? 'position_carried_intermediate' : 'move_carrier_into_range'
        : choice.dock ? 'verify_dock_transfer' : choice.intermediate ? 'verify_preserved_intermediate'
        : choice.stage === 'select' ? 'select_piece_for_reduction' : 'verify_reduction_landing';
      const ref = observation.observation_ref, parent = 'G_official_completion', label = observedCarrierStrategies[strategy];
      const surveyIngress = segment.purpose === 'survey_ingress';
      const situation = surveyIngress ? 'Follow the loaded carrier inward and check for arrivals on the same rail'
        : choice.reframes ? 'Bring both ends of the pending jump into view'
        : choice.peerTrial ? 'Test whether two matching auxiliaries can jump over each other and both stay in play'
        : segment.purpose === 'reveal' && scene.auxiliaries?.size
        ? 'Keep the auxiliary within reach and check what the next landing reveals'
        : segment.purpose === 'reveal' ? 'Move a loaded carrier toward the edge of the mapped area and check what the new view reveals'
        : segment.purpose === 'reduce' ? 'Reduce a group that can be reached now and retain the other pieces in the map' : label;
      const evidence: [string, ...string[]] = [ref, ...new Set([...retained.refs, ...local.refs, ...(local.peerJumpEvidence ? [local.peerJumpEvidence] : []),
        ...Object.values(local.controls).map(motion => motion.ref)].filter(item => item !== ref))];
      const action = choice.command, directionalSeries: Choice[] = [];
      if (extended && local.followVacated && view && choice.stage === 'move') {
        let position = initial;
        for (const next of segment.path.slice(0, Math.min(remaining, maximumCommittedActions))) {
          if (next[0] !== 'move') break;
          const command = observation.available_action_refs.find(input => same(local.controls[input]?.vector, next[1]));
          if (!command) break;
          position = reductionMoved(position, next[1], scene.edges, scene.plots, true);
          directionalSeries.push({ ...choice, command: { action_ref: command, data: {} }, effect: packReductionState(position) });
        }
      }
      const actions = directionalSeries.length > 1 ? directionalSeries.map(step => step.command) : [action];
      const jump = nextSupportedJump(scene, segment, choice.stage);
      const revealGoal = choice.stage === 'move' ? describeRevealGoal(local, scene, segment) : undefined;
      const search = segment.purpose === 'solve' ? result : segment.purpose === 'reduce' ? partial : reveal;
      const comparison = !retainedSegment && !surveyIngress && !choice.reframes && search?.comparison
        ? describeRouteComparison(local, segment, search.comparison, result?.status) : null;
      const revision = !retainedSegment && local.routeRevision?.observationRef === ref ? local.routeRevision : undefined;
      const locus = choice.addressed ? await ObservedInputDomain.makeLocusWitness(observation, rows, [Number(action.data.x), Number(action.data.y)], { reason: label, evidence }) : null;
      if (choice.addressed && !locus) return null;
      const objective = { kind: 'join_visible_population_through_supported_jumps', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['piece', 'carrier', 'landing'], parentObjective: parent, satisfactionContract: 'observe_reduce_and_official_progress' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `carrier-reduction:${need.id}`;
      const loadedAuxiliaries = scene.carriers.filter(cell => scene.auxiliaries?.has(cell.join(',')));
      const focusedCarrier = scene.auxiliaries && scene.carriers.find(cell => same(cell, choice.source) || same(cell, choice.landing))
        || loadedAuxiliaries[0] || scene.carriers[0]!;
      const cargo = [...(scene.carriedPlots?.size ? current[2] ?? [] : []), ...loadedAuxiliaries]
        .map(cell => boxFor(model, cell, view?.offset)).filter(([l, t, r, b]) => l >= 0 && t >= 0 && r < model.width && b < model.height);
      return { status: 'proposed', kind: observedCarrierReductionId, actions, local: extended ? { ...local, segment } : local, choice, current, needId: need.id,
        ...(actions.length > 1 ? { directionalSeries } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: actions.map((item, i) => {
          const before = directionalSeries[i - 1]?.effect ?? current, next = directionalSeries[i] ?? choice;
          const explanation = describeCarrierChoice(next, local, before, segment, jump, i,
            operation[0] === 'move' ? operation[1] : undefined, revealGoal);
          const laterLanding = describeLaterRailLanding(local, scene, before, next, segment, i);
          return { action: item, ...(locus ? { point_binding: locus } : {}),
            expected_after: directionalSeries[i]?.effect ?? choice.effect,
            resolutionExplanation: { ...explanation,
              choice: carrierChoiceRationale({
                grid: { pitch: model.pitch, unit: model.unit, phase: model.phase, offset: view?.offset ?? origin, width: model.width, height: model.height },
                stage: next.stage, command: item.action_ref, source: next.source, landing: next.landing, intermediate: next.intermediate,
                dock: !!next.dock, peerTrial: !!next.peerTrial, reframes: !!next.reframes, purpose: segment.purpose, beforePieces: before[0].length, afterPieces: next.effect?.[0].length,
                knownVector: local.controls[item.action_ref]?.vector, wantedVector: operation[0] === 'move' ? operation[1] : undefined,
                pendingJump: jump ? { source: jump.source, landing: jump.landing, railMoves: Math.max(0, jump.railMoves - i) } : undefined,
                comparison: i === 0 && comparison ? search?.comparison : undefined, fullSearchStatus: result?.status, retained: !!retainedSegment || i > 0,
                revision: i === 0 ? revision?.facts : undefined, current: before, expected: next.effect, path: segment.path }, evidence),
              why: [explanation.why, laterLanding, i === 0 ? comparison?.why : undefined].filter(Boolean).join(' '),
              ...(i === 0 && comparison?.alternatives.length ? { alternatives: comparison.alternatives } : {}),
              ...(i === 0 && revision ? { revision, primaryEvidence: revision.observationRef } : {}) } };
        }),
        sicSituationCard: { strategy, need: 'Bring the separated pieces into one reachable group',
          situation, mode: choice.stage === 'probe' || choice.peerTrial || surveyIngress || segment.purpose === 'reveal' ? 'exploration' : 'solving', evidence, agenda: [],
          carrier: boxFor(model, focusedCarrier, view?.offset), source: choice.source && boxFor(model, choice.source, view?.offset),
          landing: choice.landing && boxFor(model, choice.landing, view?.offset),
          ...(choice.intermediate ? { intermediate: boxFor(model, choice.intermediate, view?.offset) } : {}),
          ...(mobilePlot || cargo.length ? { carriedIntermediates: cargo } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
          preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const previous = index > 0 ? proposal.directionalSeries?.[index - 1]?.effect : null;
      const { local: { view, model, epoch } } = proposal;
      const next = view && previous && epoch === observation.level_epoch
        ? acquireCarrierView(packet.frame_rows, observation, model, view, previous) : null;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : next?.matches === true && !next.cameraChanged && !next.newPegs;
      return { admitted, reason: admitted ? 'carrier_or_landing_bound' : 'transport_context_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) {
        return { matched: true, seal_prefix: true, reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      }
      const local = proposal.local.traffic && index > 0 && state?.refs.at(-1) === before.observation_ref ? state : proposal.local;
      const { model, view } = local;
      const choice = proposal.directionalSeries?.[index] ?? proposal.choice;
      const start = proposal.directionalSeries?.[index - 1]?.effect ?? proposal.current;
      if (view) {
        const vector = (local.reveal || model.trackClippedCarrierRows || local.traffic
          || local.segment?.purpose === 'survey_ingress') && choice.stage === 'move'
          ? local.controls[choice.command.action_ref]?.vector : undefined;
        const next = reconcileCarrierTraffic(second, after, model, view, choice.effect, vector, local.traffic, local.followVacated);
        const selected = choice.stage !== 'select' || visibleSelection(model, choice.addressed!, first, second, view.offset);
        const matched = !next || !selected ? false : next.matches;
        const returnedView = next && { ...local, model: next.nextModel, view: next.view };
        const partial = matched === true && returnedView && choice.stage === 'move' && projectedOffscreenRailChanges(start, choice, returnedView) > 0;
        const observation = !next || !returnedView ? 'The return could not be aligned with the mapped rails. The next move needs a fresh check.'
          : !selected ? 'The click did not show the selection needed for the jump.'
          : describeCarrierReturn(start, packed(unpackCarrierView(next.view)), choice, returnedView, matched,
            next.cameraChanged ? local : undefined);
        const arrivals = next?.loadedArrivals.length ? `${next.loadedArrivals.length === 1 ? 'One platform arrived' : `${next.loadedArrivals.length} platforms arrived`} carrying a piece.`
          : next?.enteringCarriers ? `${next.enteringCarriers} ${next.enteringCarriers === 1 ? 'rail outline entered' : 'rail outlines entered'} the visible area.` : undefined;
        const discoveries = next?.newPegs ? `${next.newPegs === 1 ? 'One additional piece came' : `${next.newPegs} additional pieces came`} into view.` : undefined;
        const observed = [observation, next?.cameraChanged ? 'The view shifted along the rails.' : undefined, arrivals, discoveries].filter(Boolean).join(' ');
        return { matched, seal_prefix: !proposal.directionalSeries || matched !== true || !!next?.cameraChanged || !!next?.newPegs || !!next?.enteringCarriers || !!next?.leavingCarriers,
          ...(observed ? { observed } : {}),
          ...(partial ? { experimentVerdict: 'undecided' as const } : {}),
          reason: !next ? 'camera_registration_ambiguous' : !selected || matched === false
          ? 'tracked_population_or_carrier_motion_refuted' : next.enteringCarriers ? 'carrier_arrived_from_outside_the_observed_rails'
            : next.leavingCarriers ? 'carrier_left_toward_unobserved_rails' : next.newPegs ? 'camera_registered_and_new_pieces_observed'
            : next.cameraChanged ? 'tracked_population_preserved_across_camera_shift' : 'carrier_and_population_projection_confirmed' };
      }
      const next = packed(reductionScan(second, model));
      const matched = before.level_epoch === after.level_epoch && (choice.stage === 'probe' ? null
        : same(next, choice.effect) && (choice.stage !== 'select' || visibleSelection(model, choice.addressed!, first, second)));
      const observed = describeCarrierReturn(start, next, choice, local, matched);
      return { matched, seal_prefix: true, ...(observed ? { observed } : {}), reason: matched === null ? 'measure_carrier_direction'
        : matched ? 'carrier_and_population_projection_confirmed' : 'carrier_or_population_projection_refuted' };
    },
    async record(before, after, action, first, second, proposal, index, frames) {
      const { current } = proposal;
      const local = index > 0 && state?.epoch === before.level_epoch ? state : proposal.local;
      const choice = proposal.directionalSeries?.[index] ?? proposal.choice;
      const scored = after.levels_completed > before.levels_completed;
      const completion = scored ? verifyCarrierReductionFinish(choice, local, current, first,
        completionAnimationOnOldBoard(before, after, first, second, frames)) ?? describeUnseenFinalJump(choice, local, current) : undefined;
      if (scored && choice.stage === 'jump') {
        const { unit, pitch, token } = local.model;
        witness = { epoch: after.level_epoch, unit, pitch, token, refs: [...local.refs.slice(-4), before.observation_ref, after.observation_ref] };
        recalled = { epoch: after.level_epoch, controls: local.controls };
      }
      if (before.level_epoch !== after.level_epoch) return { events: [], ...completion };
      if (local.view) {
        const vector = local.controls[action.action_ref]?.vector;
        const surveyIngress = local.segment?.purpose === 'survey_ingress';
        const motion = (local.reveal || local.model.trackClippedCarrierRows || local.traffic || surveyIngress)
          && choice.stage === 'move' ? vector : undefined;
        let next = reconcileCarrierTraffic(second, after, local.model, local.view, choice.effect, motion, local.traffic, local.followVacated);
        const scene = unpackCarrierView(local.view);
        let learnedVacancy = false;
        if (next?.matches === false && (scene.carriedPlots?.size || scene.auxiliaries?.size) && !local.followVacated && choice.stage === 'move' && vector) {
          const alternative = packReductionState(reductionMoved(reductionState(scene), vector, scene.edges, scene.plots, true));
          if (!same(choice.effect, alternative)) {
            const acquired = reconcileCarrierTraffic(second, after, local.model, local.view, alternative, motion, local.traffic, true);
            if (acquired?.matches) { next = acquired; learnedVacancy = true; }
          }
        }
        const selected = choice.stage === 'select' && next?.matches && visibleSelection(local.model, choice.addressed!, first, second, local.view.offset)
          ? choice.addressed : null;
        const direction = choice.stage === 'probe' && next ? fitCarrierMotion(scene, packed(unpackCarrierView(next.view))) : null;
        const { segment, ingress, routeRevision: _, ...retained } = local;
        const newPlot = next?.matches && next.cameraChanged && !local.model.plot ? readPlot(after, next.nextModel) : undefined;
        let learnedPlot = false;
        if (next && newPlot) {
          const measured = acquireCarrierView(second, after, { ...next.nextModel, plot: newPlot }, next.view, null);
          if (measured && (measured.view.memory.plots?.length || measured.view.memory.carriedPlots?.length)) {
            next = { ...next, nextModel: measured.nextModel, view: measured.view };
            learnedPlot = true;
          }
        }
        let remaining: ReductionOperation[] = [];
        if (segment && !learnedPlot && !learnedVacancy && next?.matches && !next.newPegs && !next.enteringCarriers && !next.leavingCarriers) {
          if (choice.reframes) {
            // The viewport motion did not execute the jump. Downstream carrier moves need a fresh route.
            const firstMove = segment.path.findIndex(step => step[0] === 'move');
            if (next.cameraChanged) remaining = firstMove < 0 ? segment.path : segment.path.slice(0, firstMove);
          } else if (segment.purpose !== 'reveal' || !next.cameraChanged) {
            remaining = choice.stage === 'select' ? segment.path : segment.path.slice(1);
          }
        }
        const reveal = local.reveal;
        const testedTargets = reveal && segment?.purpose === 'reveal' && !remaining.length && next?.matches && !next.cameraChanged
          ? boundaryLandings(local.model, local.view, scene, reveal) : null;
        const attemptedLanding = testedTargets && next
          ? [...next.view.memory.pegs, ...(next.view.memory.auxiliaries ?? [])]
            .filter(cell => testedTargets.has(cell) && !scene.pegs.has(cell) && !scene.auxiliaries?.has(cell)) : [];
        const peerTest = choice.peerTrial && choice.stage === 'jump';
        const arrival = surveyIngress && next?.matches && next.loadedArrivals.length === 1 ? next.loadedArrivals[0] : null;
        const discoveredPieces = next?.newPegs ?? 0;
        const changedScene = next?.matches && !remaining.length
          ? discoveredPieces ? `The previous return revealed ${discoveredPieces === 1 ? 'one additional piece' : `${discoveredPieces} additional pieces`}. SIC plans again with their positions in the map.`
            : learnedPlot ? 'The previous return exposed a new support. SIC includes it when planning the next jump.'
              : learnedVacancy ? 'The previous return showed how a platform follows another into its former position. SIC uses that motion to plan again.'
                : next.enteringCarriers || next.leavingCarriers ? 'The set of visible platforms changed. SIC plans again from the measured platform positions.' : null
          : null;
        state = { ...retained, selected, model: next?.nextModel ?? local.model, view: next?.view ?? local.view,
          ...(surveyIngress && next?.matches && motion && (ingress || next.enteringCarriers) ? { ingress: motion } : {}),
          ...(arrival && motion ? { traffic: { cell: arrival, inward: motion } } : {}),
          ...(reveal && attemptedLanding.length ? { reveal: { ...reveal, testedLandings: [...new Set([...reveal.testedLandings, ...attemptedLanding])] } } : {}),
          stopped: !next || !peerTest && next.matches === false || choice.stage === 'select' && !selected,
          ...(peerTest && next?.matches === true ? { peerJumpEvidence: after.observation_ref }
            : peerTest && next?.matches === false ? { peerJumpRefuted: true } : {}),
          ...(segment && remaining.length ? { segment: { ...segment, path: remaining } } : {}),
          ...(changedScene ? { routeRevision: { observationRef: after.observation_ref, explanation: changedScene, facts: { newPieces: discoveredPieces, learnedPlot, learnedVacancy,
            entering: next?.enteringCarriers ?? 0, leaving: next?.leavingCarriers ?? 0 } } } : {}),
          ...(learnedVacancy ? { followVacated: true } : {}),
          refs: [...local.refs.slice(-6), after.observation_ref],
          tested: choice.stage === 'probe' ? [...local.tested, scopeAttempt(action.action_ref, current)] : local.tested,
          controls: direction ? { ...local.controls, [action.action_ref]: { vector: direction, ref: after.observation_ref } } : local.controls };
        const animation = !scored && next && (choice.stage === 'move' || choice.stage === 'probe')
          ? observedRailComparison(packed(scene), packed(unpackCarrierView(next.view)), local, state, second, frames ?? []) : undefined;
        return { events: [], ...(learnedVacancy ? { reviewEvidence: 'The following carrier moved into the position vacated by the leading carrier in the same command.' }
          : peerTest && next?.matches === true ? { reviewEvidence: 'The jumping auxiliary changed position and the auxiliary it crossed stayed in place.' } : {}),
          ...(animation ? { resolutionAnimation: animation } : {}), ...completion };
      }
      const result = await this.after(proposal, 0, before, after, first, second);
      const selected = choice.stage === 'select' && result.matched ? choice.addressed : null;
      const clear = selected ? reductionScan(first, local.model) : null;
      state = { ...local, selected, selectedSupports: clear ? { floor: [...clear.floor], rails: [...clear.rails], edges: [...clear.edges] } : null,
        stopped: result.matched === false, refs: [...local.refs.slice(-6), after.observation_ref] };
      if (choice.stage === 'probe') {
        const direction = fitCarrierMotion(reductionScan(first, local.model), packed(reductionScan(second, local.model)));
        state.tested = [...local.tested, scopeAttempt(action.action_ref, current)];
        if (direction) state.controls = { ...local.controls, [action.action_ref]: { vector: direction, ref: after.observation_ref } };
      }
      const animation = !scored && (choice.stage === 'move' || choice.stage === 'probe')
        ? observedRailComparison(packed(reductionScan(first, local.model)), packed(reductionScan(second, local.model)),
          local, local, second, frames ?? []) : undefined;
      return { events: [], ...(animation ? { resolutionAnimation: animation } : {}), ...completion };
    },
    state: () => ({ calibration, witness, state, recalled }),
    restore(value: NativeRecord) {
      calibration = structuredClone((value.calibration as Calibration | undefined) ?? null);
      witness = structuredClone((value.witness as Witness | undefined) ?? null);
      state = structuredClone((value.state as State | undefined) ?? null);
      recalled = structuredClone((value.recalled as RecalledControls | undefined) ?? null);
    },
  };
}
