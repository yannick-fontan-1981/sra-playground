import { seatedAccessChoice } from './choice-access-rationales.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { blockedRouteStep, rememberRouteRefusal, type RouteRefusals } from './route-refusals.ts';
import { maximumCommittedActions, unchangedOutside } from './plan-step.ts';
import { counterValue, observeLinearCounter, projectedCounterWrite, type LinearCounter } from './linear-counter.ts';
import { observedPatternArrival, observedTrackedRegions, projectedMoveBetween } from './completion-evidence.ts';
import { publicActionLabels } from './public-command-label.ts';
import { assessRoomStep, contactDirections as directions, nextRoomStep, roomDirectionConsequences, shiftTile as shift, startRoomRoute,
  tileBox as footprint, type ContactStep as Step, type RoomIntent, type RoomRoute, type RoomStep } from './revealed-compartment-route.ts';

export const seatedContactId = 'sic_seated_contact';
export const verifyFrameContactId = 'sic_verify_frame_contact';
export const learnFrameAccessId = 'sic_learn_frame_access';

type Part = ReturnType<typeof geometricComponents>[number];
type Scene = { piece: Part; frame: Part; floor: Part; side: number };
type State = { epoch: number; at: NativePoint; scene: Scene; refs: string[]; blocked: RouteRefusals; avoid: string[];
  seated: boolean; contactRef?: string | null; tried: string[]; count: number; roomRoute?: RoomRoute;
  roomEvidence?: readonly RoomEvidence[]; counter?: LinearCounter | null };
type RoomEvidence = { ref: string; floor: string[]; openings: string[]; survey: boolean };
type Proposal = NativeProposal & { local: State; path: Step[]; needId: string; roomStep?: RoomStep };

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const origin = ([x, y]: NativeBox): NativePoint => [x, y];
const key = (p: NativePoint) => p.join(',');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const dist = (a: NativePoint, b: NativePoint) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const tilePosition = ([x, y]: NativePoint) => `column ${x + 1}, row ${y + 1}`;

function measure(rows: NativeRows): Scene | null {
  const parts = geometricComponents(rows);
  const floor = parts.find(p => p.area * 2 > rows.length * (rows[0]?.length ?? 0));
  if (!floor) return null;
  const candidates: Scene[] = [];
  for (const frame of parts) {
    const n = width(frame.bbox);
    if (n < 3 || n > 12 || n !== height(frame.bbox) || frame.area !== 4 * (n - 1)
      || frame.mask.some(([x, y]) => x !== 0 && x !== n - 1 && y !== 0 && y !== n - 1)) continue;
    const [fx, fy] = origin(frame.bbox);
    const inset = parts.find(p => p.color === floor.color && p.area === (n - 2) ** 2
      && p.bbox[0] === fx + 1 && p.bbox[1] === fy + 1 && p.bbox[2] === fx + n - 2 && p.bbox[3] === fy + n - 2);
    if (!inset) continue;
    const pieces = parts.filter(p => p.color === frame.color && width(p.bbox) === n && height(p.bbox) === n
      && p.area === n * n - 1 && (p.bbox[0] - fx) % n === 0 && (p.bbox[1] - fy) % n === 0);
    if (pieces.length === 1) candidates.push({ piece: pieces[0]!, frame, floor, side: n });
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function visibleFloor(rows: NativeRows, box: NativeBox, color: number): boolean {
  const [l, t, r, b] = box;
  if (l < 0 || t < 0 || r >= (rows[0]?.length ?? 0) || b >= rows.length) return false;
  return rows.slice(t, b + 1).every(row => row.slice(l, r + 1).every(pixel => pixel === color));
}

function plan(rows: NativeRows, local: State): Step[] | null {
  const { scene, at, seated, tried, blocked, avoid } = local;
  const goal = origin(scene.frame.bbox), side = scene.side;
  if (seated) {
    const toward = directions.find(d => same(shift(at, d, side), goal) && !tried.includes(d[0]));
    const direction = toward ?? directions.find(d => !tried.includes(d[0]) && visibleFloor(rows, footprint(shift(at, d, side), side), scene.floor.color));
    return direction ? [{ direction, at: shift(at, direction, side) }] : null;
  }
  const queue: { at: NativePoint; path: Step[] }[] = [{ at, path: [] }];
  const seen = new Set([key(at)]);
  for (const item of queue) {
    const candidates = directions.map(direction => ({ direction, at: shift(item.at, direction, side) }));
    candidates.sort((a, b) => dist(a.at, goal) - dist(b.at, goal)
      || Math.abs(a.at[0] - goal[0]) - Math.abs(b.at[0] - goal[0]));
    for (const step of candidates) {
      const k = key(step.at);
      if (seen.has(k) || avoid.includes(k) || blockedRouteStep(blocked, item.at, step.direction[0])) continue;
      if (!visibleFloor(rows, footprint(step.at, side), scene.floor.color)) continue;
      const path = [...item.path, step];
      if (dist(step.at, goal) === side) return path;
      seen.add(k);
      queue.push({ at: step.at, path });
    }
  }
  return null;
}

function contactDistances(rows: NativeRows, local: State): ReadonlyMap<string, number> {
  const { scene, avoid, blocked } = local, goal = origin(scene.frame.bbox), { side } = scene;
  const usable = (at: NativePoint) => !avoid.includes(key(at)) && visibleFloor(rows, footprint(at, side), scene.floor.color);
  const queue = directions.map(direction => shift(goal, direction, side)).filter(usable);
  const distances = new Map(queue.map(at => [key(at), 0]));
  for (const at of queue) {
    const cost = distances.get(key(at))!;
    for (const [input, dx, dy] of directions) {
      const previous: NativePoint = [at[0] - side * dx, at[1] - side * dy], id = key(previous);
      if (distances.has(id) || !usable(previous) || blockedRouteStep(blocked, previous, input)) continue;
      distances.set(id, cost + 1);
      queue.push(previous);
    }
  }
  return distances;
}

function compareFrameSteps(rows: NativeRows, local: State, from: NativePoint, selected: Step, remaining: number,
  distances?: ReadonlyMap<string, number>) {
  const { scene, seated, tried, blocked, avoid } = local;
  return directions.filter(direction => direction[0] !== selected.direction[0]).map(direction => {
    const input = direction[0], target = shift(from, direction, scene.side);
    const other = distances?.get(key(target));
    let reason: string, viable = false;
    if (seated && tried.includes(input) || blockedRouteStep(blocked, from, input)) {
      reason = 'An earlier return from this tile left this direction without confirmed movement.';
    } else if (!seated && avoid.includes(key(target))) {
      reason = 'Earlier contact on this side redirected the piece. The current approach avoids that tile.';
    } else if (!visibleFloor(rows, footprint(target, scene.side), scene.floor.color)) {
      reason = `The footprint at ${tilePosition(target)} does not fit on visible floor.`;
    } else if (seated) {
      viable = true;
      reason = same(selected.at, origin(scene.frame.bbox))
        ? 'This visible floor tile leads away from contact. The selected direction tests entry into the frame.'
        : 'This visible floor tile would also separate the piece from the frame. The selected direction came first among untried ways to separate.';
    } else if (other === undefined) {
      reason = 'This tile has no route across the measured floor to a tile beside the frame.';
    } else {
      viable = true;
      const moves = other + 1;
      const count = `${moves} ${moves === 1 ? 'move' : 'moves'}`;
      reason = moves === remaining ? `This direction also reaches contact in ${count}. The selected direction comes first in the route search.`
        : `The route starting in this direction takes ${count} to reach contact. The chosen route takes ${remaining}.`;
    }
    return { id: publicActionLabels[input] ?? input, applicability: 'applicable', result: viable ? 'lower_priority' : 'no_plan', reason };
  });
}

function outcome(rows: NativeRows, local: State, step: Step) {
  const { piece, frame, side } = local.scene;
  const parts = geometricComponents(rows);
  const actor = parts.find(p => p.color === piece.color && p.area === piece.area
    && width(p.bbox) === side && height(p.bbox) === side);
  if (actor) {
    const at = origin(actor.bbox);
    if (same(at, step.at)) return { kind: 'landing' as const, at };
    return { kind: same(at, local.at) ? 'blocked' as const : 'redirected' as const, at };
  }
  if (dist(step.at, origin(frame.bbox)) === side && parts.some(p => p.color === frame.color && p.area === frame.area + piece.area
    && p.bbox[0] === Math.min(frame.bbox[0], step.at[0]) && p.bbox[1] === Math.min(frame.bbox[1], step.at[1])
    && p.bbox[2] === Math.max(frame.bbox[2], step.at[0] + side - 1) && p.bbox[3] === Math.max(frame.bbox[3], step.at[1] + side - 1))) {
    return { kind: 'contact' as const, at: step.at };
  }
  return { kind: 'changed' as const, at: local.at };
}

function routeState(proposal: Proposal, index: number): State {
  return index === 0 ? proposal.local : { ...proposal.local, at: proposal.path[index - 1]!.at };
}

function observedRouteRefusal(first: NativeRows, second: NativeRows, frames: readonly NativeRows[], local: State,
  selected: Step, result: ReturnType<typeof outcome>) {
  const { side, piece } = local.scene;
  const start = footprint(local.at, side), expected = footprint(selected.at, side), landed = footprint(result.at, side);
  const bounds = encloseReturnRegions(start, [expected, landed]);
  const [l, t, r, b] = bounds;
  if (l < 0 || t < 0 || b >= first.length || r >= (first[0]?.length ?? 0)) return undefined;
  const focus = [{ label: 'Projected tile', box: expected }, { label: 'Observed tile', box: landed }];
  if (result.kind === 'redirected') {
    const witness = observedPatternArrival(first, frames, { source: start, destination: landed, mask: piece.mask, ink: piece.color });
    return witness ? { ...witness, bounds, comparison: 'tracked_sites' as const, focus } : undefined;
  }
  if (result.kind !== 'blocked' || !frames.length) return undefined;
  const frameIndex = frames.length - 1, last = frames[frameIndex]!;
  if (last.length !== second.length || last[0]?.length !== second[0]?.length) return undefined;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    if (last[y]?.[x] !== second[y]?.[x]) return undefined;
  }
  return { frameIndex, bounds, comparison: 'tracked_sites' as const, focus };
}

const roomExperiment = {
  refill: { why: 'The remaining moves draw on the reserve. This reachable refill gives the route a way to continue.',
    expected: 'Look for the refill to disappear and the movement reserve to increase.' },
  release: { why: 'SIC has already recorded this room’s floor and walls. Releasing its lighting can free capacity for another room.',
    expected: 'Check whether a lighting slot becomes free while the recorded room remains usable in the plan.' },
  survey: { why: 'The distant floor and walls are still unknown. This control is a candidate for revealing them.',
    expected: 'Look for the distant room to become visible and for a lighting slot to be used.' },
  open: { why: 'The route needs this connection between rooms. Test whether the wall control opens the passage while keeping lighting capacity available.',
    expected: 'Check whether the barrier opens and whether the number of free lighting slots stays the same.' },
  exit: { why: 'The route heads to the receiving frame to test progress at the exit.',
    expected: 'Compare the next landing with the recorded floor on the way to the exit.' },
} satisfies Record<RoomIntent, { why: string; expected: string }>;

function observedPassages(route: RoomRoute): readonly NativePoint[] {
  return route.resources?.opened ?? (route.phase === 'traverse' && route.passage ? [route.passage] : []);
}

function rememberRoomReturn(before: RoomRoute, after: RoomRoute, ref: string, reason: string): RoomEvidence | undefined {
  const floorTiles = (route: RoomRoute) => [...route.rooms.flatMap(room => room.floor), ...(route.dark?.reached ?? [])].map(key);
  const known = new Set(floorTiles(before)), oldPassages = new Set(observedPassages(before).map(key));
  const floor = [...new Set(floorTiles(after))].filter(tile => !known.has(tile));
  const openings = observedPassages(after).map(key).filter(tile => !oldPassages.has(tile));
  return floor.length || openings.length ? { ref, floor, openings,
    survey: reason === 'remote_room_map_acquired_from_wall_control' || reason === 'distant_room_exposed_and_capacity_used' } : undefined;
}

// Values already used by explainRoomApproach and by the selected room route.
// Capture their geometry and observation references before the command, without
// recovering facts from either English text or a later return.
function roomChoiceFacts(local: State, step: RoomStep | null, from: NativePoint) {
  if (!local.roomRoute || !step) return {};
  const evidence = local.roomEvidence ?? [], passages = observedPassages(local.roomRoute);
  const entry = step.probe ? passages.find(point => same(point, from)) ?? passages[0] : undefined;
  const floor = evidence.find(item => item.floor.includes(key(step.at)));
  const landings = (step.path ?? []).slice(1);
  const openings = passages.flatMap(point => {
    const index = landings.findIndex(tile => same(tile, point));
    return index < 0 ? [] : [{ point, moves: index + 1,
      evidence: evidence.find(item => item.openings.includes(key(point)))?.ref ?? null }];
  }).sort((a, b) => a.moves - b.moves);
  return { entry: entry ?? null, entryEvidence: entry ? evidence.find(item => item.openings.includes(key(entry)))?.ref ?? null : null,
    floorOrigin: !step.probe && !step.contact && floor && !openings.some(opening => opening.moves === 1)
      ? floor.survey ? 'survey' as const : 'move' as const : null,
    floorEvidence: floor?.ref ?? null, openings, freeCapacity: local.roomRoute.resources?.free ?? null };
}

function explainRoomApproach(local: State, step: RoomStep, intent: RoomIntent) {
  const room = local.roomRoute!, { side } = room.grid;
  const purpose = roomExperiment[intent], position = tilePosition(step.target);
  const path = step.path ?? [], landings = path.slice(1);
  const available = room.resources?.reserve;
  const cost = step.commands === undefined ? '' : `The approach takes ${step.commands} ${step.commands === 1 ? 'command' : 'commands'}.`;
  const reserve = available === undefined ? '' : `The gauge shows ${available} ${available === 1 ? 'move' : 'moves'} available.`;
  const target = intent === 'exit' ? `the exit at ${position}` : intent === 'refill'
    ? `the refill at ${position}` : `the control at ${position}`;
  const move = step.contact ? `Test ${target} from this tile.`
    : `${publicActionLabels[step.direction[0]]} is the next step toward ${target}.`;

  const evidence = local.roomEvidence ?? [];
  const floor = evidence.find(item => item.floor.includes(key(step.at)));
  const passages = observedPassages(room);
  const openings = passages.flatMap(point => {
    const next = landings.findIndex(tile => same(tile, point));
    return next < 0 ? [] : [{ point, moves: next + 1, proof: evidence.find(item => item.openings.includes(key(point))) }];
  }).sort((a, b) => a.moves - b.moves);
  const access = openings.slice(0, 2).map(({ point, moves }) => moves === 1
    ? `This step reaches the opened passage at ${tilePosition(point)}.`
    : `The route reaches the opened passage at ${tilePosition(point)} in ${moves} moves.`);
  const floorOrigin = !step.probe && !step.contact && floor && !openings.some(opening => opening.moves === 1)
    ? floor.survey ? 'The next tile was recorded during a room survey.' : 'An earlier move confirmed the floor on the next tile.'
    : '';
  const entry = step.probe ? passages.find(point => same(point, local.at)) ?? passages[0] : undefined;
  const entryProof = entry && evidence.find(item => item.openings.includes(key(entry)));
  const primaryEvidence = [...new Set([...(entryProof ? [entryProof.ref] : []),
    ...openings.flatMap(item => item.proof ? [item.proof.ref] : []), ...(floor && floorOrigin ? [floor.ref] : [])])];
  const entryReason = entry ? `The opening at ${tilePosition(entry)} enabled this search.` : '';
  const probeGoal = {
    survey: `the light at ${position} to reveal another room`,
    release: `the light at ${position} to free a lighting slot`,
    open: `the marked control at ${position}`,
    refill: `the refill at ${position} to extend the reserve`,
    exit: target,
  }[intent];
  const projectedCost = step.commands === undefined ? 'projected' : `${step.commands}-command`;
  const probeReason = `Test the dark tile at ${tilePosition(step.at)} on the ${projectedCost} approach to ${probeGoal}.`;
  const why = (step.probe
    ? [probeReason, 'When routes tie, SIC tries steps farther from the level start first.', entryReason, reserve]
    : [step.reason ?? purpose.why, move, cost, reserve, ...access, floorOrigin]).filter(Boolean).join(' ');
  const boardFocus = [{ label: intent === 'exit' ? 'Exit' : intent === 'refill' ? 'Refill' : 'Control to reach', box: footprint(step.target, side) },
    ...(step.probe ? [{ label: 'Dark tile under test', box: footprint(step.at, side) }] : []),
    ...(entryReason && entry ? [{ label: 'Earlier opening enabling the search', box: footprint(entry, side) }] : []),
    ...openings.slice(0, 2).map(({ point }) => ({ label: 'Earlier opening on this route', box: footprint(point, side) }))];
  const positionOnBoard = ([x, y]: NativePoint): NativePoint => [x + Math.floor(side / 2), y + Math.floor(side / 2)];
  const expected = step.probe ? `Check whether the piece reaches the tile at ${tilePosition(step.at)} or stays on its starting tile.`
    : step.contact || intent === 'refill' && same(step.at, step.target) ? purpose.expected
      : `Check whether the piece reaches the tile starting at ${tilePosition(step.at)}.`;
  return { why, expected, boardFocus, ...(primaryEvidence.length ? { primaryEvidence } : {}),
    ...(path.length > 1 ? { projectedPaths: { destination: target, paths: [path.map(positionOnBoard)] } } : {}) };
}

function explainFrameStep(local: State, leg: Step, from: NativePoint, roomStep: RoomStep | null,
  route: { contact: NativePoint; remaining: number }, trial: boolean, evidence: readonly string[]) {
  const towardFrame = same(leg.at, origin(local.scene.frame.bbox));
  const direction = publicActionLabels[leg.direction[0]];
  if (local.seated && towardFrame) return {
    purpose: 'Test whether entering the matching frame advances the level',
    why: `The piece already touches the frame, and touching left the game on the same level. ${direction} points into the frame, testing whether the piece must enter it.`,
    expected: 'Look for the piece’s pattern inside the frame and check whether the level advances.',
    boardFocus: [{ label: 'Piece touching the frame', box: footprint(from, local.scene.side) },
      { label: 'Receiving frame', box: local.scene.frame.bbox }],
    ...(local.contactRef ? { primaryEvidence: local.contactRef } : {}),
  };
  if (local.roomRoute && roomStep) {
    const intent = roomStep.intent ?? ({ release_home: 'release', survey: 'survey', release_survey: 'release', open_access: 'open', traverse: 'exit' } as const)[local.roomRoute.phase];
    return explainRoomApproach(local, roomStep, intent);
  }
  if (local.seated) return { purpose: 'Test whether the piece can move away from contact',
    why: `The piece touched the frame without advancing. ${direction} tests the still-untried tile on the visible floor, starting at ${tilePosition(leg.at)}.`,
    expected: 'Check whether the piece moves onto that tile and separates from the frame.' };
  const refused = local.blocked.filter(entry => entry.context === '' && same(entry.at, from));
  const exclusion = refused.length === 0 ? '' : `Earlier returns left the piece in place when SIC tried ${refused.map(entry => publicActionLabels[entry.input]).join(' and ')} from this tile. The route excludes ${refused.length === 1 ? 'that connection' : 'those connections'}.`;
  const lastRefusal = refused.at(-1);
  const refs = lastRefusal ? { primaryEvidence: lastRefusal.evidence,
    evidence: [...new Set([...evidence, ...refused.map(entry => entry.evidence)])] } : {};
  if (trial) return { purpose: 'Measure one step toward the matching frame',
    why: ['The piece and frame share a width and color. SIC needs a measured move toward the frame.', exclusion].filter(Boolean).join(' '),
    expected: `Check whether the same piece moves by one tile to ${tilePosition(leg.at)}.`, ...refs };
  const access = `The shortest projected route through visible floor reaches the contact tile at ${tilePosition(route.contact)}, beside the matching frame, in ${route.remaining} ${route.remaining === 1 ? 'move' : 'moves'}. ${direction} is the next step on that route.`;
  const purpose = route.remaining === 1 ? 'Test contact with the matching frame'
    : lastRefusal ? 'Take a route that avoids the move that was refused' : 'Reach a tile beside the matching frame';
  return { purpose, why: [exclusion, access].filter(Boolean).join(' '),
    expected: route.remaining === 1 ? `Check whether the piece reaches the tile at ${tilePosition(leg.at)} and touches the frame.`
      : `Check whether the piece reaches the predicted tile starting at ${tilePosition(leg.at)}.`, ...refs };
}

const roomOutcome: Record<string, string> = {
  refill_consumed_and_action_reserve_increased: 'The refill disappeared and the movement reserve increased.',
  dark_tile_refused_from_observed_position: 'The piece stayed in place. This step into the dark was refused from the observed position.',
  dark_tile_confirmed_by_movement: 'The piece entered the dark tile. The route can now use that step.',
  confirmed_step_on_remembered_floor: 'The piece reached the expected tile on the remembered floor.',
  piece_joined_frame_in_remembered_room: 'The piece and the receiving frame now touch.',
  remote_room_map_acquired_from_wall_control: 'The wall control revealed the floor and walls of a distant room.',
  distant_room_exposed_and_capacity_used: 'The distant room became visible and the lighting used one capacity slot.',
  capacity_recovered_with_room_map_retained: 'A lighting slot became free. SIC kept the map of the room.',
  capacity_returned_and_home_map_retained: 'The lighting capacity returned. SIC kept the map of the starting room.',
  capacity_recovered_with_distant_floor_retained: 'The lighting capacity returned. SIC kept the map of the distant floor.',
  confirmed_remote_passage_opened_without_consuming_capacity: 'The distant passage opened and the free lighting capacity stayed the same.',
  remote_barrier_removed_without_spending_capacity: 'The barrier disappeared and the free lighting capacity stayed the same.',
};

export function createSicVerifyFrameContact(family = verifyFrameContactId, transferObservedContact = false): NativeFamily<Proposal> {
  const learns = family === learnFrameAccessId;
  let state: State | null = null;
  let previousWin: { completed: number; side: number; ref: string; usedRoomMap?: boolean } | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (!previousWin?.usedRoomMap || previousWin.completed !== observation.levels_completed) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal?.local.roomRoute?.resources ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !directions.every(([ref]) => observation.available_action_refs.includes(ref))
        || observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const recall = transferObservedContact && previousWin?.completed === observation.levels_completed;
      const motion = learns && !prior && !recall ? execution?.readPriorDirectionalScene?.(measure) : null;
      if (learns && !prior && !recall && (!motion || motion.afterRef !== observation.observation_ref || motion.levelEpoch !== observation.level_epoch)) return null;
      const scene = prior?.scene ?? motion?.scene ?? measure(rows);
      if (!scene || (prior?.count ?? 0) >= 36 && !prior?.roomRoute?.resources) return null;
      const start = origin(scene.piece.bbox), goal = origin(scene.frame.bbox);
      const learned = previousWin?.completed === observation.levels_completed && previousWin.side === scene.side ? previousWin : null;
      const roomRoute = prior?.roomRoute ?? (!prior && learned ? startRoomRoute(rows, { side: scene.side, start, goal }) : null);
      let local: State = prior ?? { epoch: observation.level_epoch, at: start, scene, refs: [], blocked: [], avoid: [], seated: false,
        tried: [], count: 0, ...(roomRoute ? { roomRoute } : {}) };
      if (motion) {
        const direction = directions.find(([command]) => command === motion.command);
        if (!direction) return null;
        const expected = shift(start, direction, scene.side);
        const observed = outcome(rows, local, { direction, at: expected });
        if (observed.kind !== 'landing') return null;
        local = { ...local, at: observed.at, refs: [motion.beforeRef, motion.afterRef], count: 1 };
      }
      const roomStep = roomRoute ? nextRoomStep(roomRoute, local.at) : null;
      const planned = roomRoute ? roomStep ? [roomStep] : null : plan(rows, local);
      const step = planned?.[0];
      if (!step) return null;

      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.refs.filter(r => r !== ref),
        ...(roomRoute && learned && learned.ref !== ref ? [learned.ref] : [])];
      const mode = execution?.reasoningMode ?? 'exploration';
      const action = { action_ref: step.direction[0], data: {} };
      const probeControl = roomStep?.contact === true && (roomStep.intent === 'survey' || roomStep.intent === 'open');
      const probe = !local.refs.length || probeControl || roomStep?.probe === true;
      const facts = { eligibleProbe: probe && !local.seated,
        routeSupported: !probe && !local.seated, knownInteraction: local.seated, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = local.seated ? 'P02' : probe ? 'P05' : 'P07';
      if (decision?.result !== strategy) return null;
      const parent = 'G_official_completion';
      const objective = { kind: roomRoute ? 'reach_frame_via_observed_compartments' : 'test_contact_with_compatible_frame', scope: ref.split(':revision:', 1)[0]!,
        subjects: [key(goal)], parentObjective: parent, satisfactionContract: 'official_progress_after_contact' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = family + ':' + need.id;
      const roomSituations = {
        release_home: 'Test the nearby control and retain the visible map if the room goes dark',
        survey: 'Reach an untested control and check whether it reveals the distant room',
        release_survey: 'Release the used capacity after observing the distant floor and walls',
        open_access: 'Reach the remaining control and check whether it removes the barrier between the rooms',
        traverse: 'Cross the verified passage using floor observed when the rooms were lit',
      } as const;
      const resourceSituations = {
        refill: 'Reach the visible refill before the movement reserve runs out',
        release: 'Free a visible capacity unit while keeping the observed map',
        survey: 'Reach the control that reveals the next uncharted room',
        open: roomRoute?.dark ? 'Open the next passage while keeping lighting capacity available'
          : 'Open the passage between two surveyed rooms while keeping capacity available',
        exit: 'Reach the exit through the opened gates and remembered terrain',
      } as const;
      const situation = local.seated ? 'Test the direction into the frame after the piece and frame joined visually'
        : roomStep?.probe ? 'Test one dark tile on the route to the next visible target'
        : roomStep?.intent ? resourceSituations[roomStep.intent]
        : roomRoute ? roomSituations[roomRoute.phase] : strategy === 'P05' ? 'Check that the direction moves the piece by one tile'
          : 'Approach the frame through the visible surface and revise the route if a step is refused';
      const path = strategy === 'P07' && !roomRoute ? planned!.slice(0, Math.min(remaining, maximumCommittedActions, 36 - local.count)) : [step];
      const actions = path.map(leg => ({ action_ref: leg.direction[0], data: {} }));
      const distances = !roomRoute && !local.seated ? contactDistances(rows, local) : undefined;
      return {
        status: 'proposed', kind: family, local, path, needId: need.id, ...(roomStep ? { roomStep } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: path.map((leg, index) => {
          const from = path[index - 1]?.at ?? local.at, remaining = planned!.length - index;
          const alternatives = roomRoute && roomStep && !local.seated
            ? roomDirectionConsequences(roomRoute, from, roomStep).map(({ input, possible, reason }) => ({
              id: publicActionLabels[input] ?? input, applicability: 'applicable', result: possible ? 'lower_priority' : 'no_plan', reason,
            }))
            : compareFrameSteps(rows, local, from, leg, remaining, distances);
          return { action: actions[index], expected_after: leg.at,
            resolutionExplanation: { ...explainFrameStep(local, leg, from, roomStep, { contact: planned!.at(-1)!.at, remaining }, probe, evidence),
              choice: seatedAccessChoice({ seated: local.seated, entersFrame: same(leg.at, origin(local.scene.frame.bbox)),
                probe, roomIntent: roomStep ? roomStep.intent ?? ({ release_home: 'release', survey: 'survey', release_survey: 'release',
                  open_access: 'open', traverse: 'exit' } as const)[local.roomRoute!.phase] : null,
                knownRooms: local.roomRoute?.rooms.length ?? 0, reserve: local.roomRoute?.resources?.reserve ?? null,
                routeLength: roomStep?.commands ?? remaining,
                refusals: local.blocked.filter(entry => entry.context === '' && same(entry.at, from)).map(entry => entry.input),
                contactEvidence: local.contactRef ?? null, darkProbe: !!roomStep?.probe, target: roomStep?.target ?? goal,
                command: leg.direction[0], origin: from, landing: leg.at, frame: goal, contactTarget: planned!.at(-1)!.at,
                contact: roomStep?.contact ?? false, ...roomChoiceFacts(local, roomStep, from) }, evidence),
              alternatives } };
        }),
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: roomRoute?.resources ? 'Reach the exit before the action reserve runs out'
          : roomRoute ? 'Reach the exit with the two room maps retained' : 'Test contact with the receiving frame',
          situation, evidence, agenda: [], mode, triggerCard: decision.receipt.workflow, actor: footprint(local.at, scene.side),
          focus: roomStep ? footprint(roomStep.target, scene.side) : scene.frame.bbox, landing: footprint(step.at, scene.side),
          ...(roomRoute?.passage ? { passage: footprint(roomRoute.passage, scene.side) } : {}),
          ...(roomRoute?.capacity ? { capacity: roomRoute.capacity.box } : {}),
          ...(roomRoute?.resources ? { reserve: roomRoute.resources.meter.bar, capacity: roomRoute.resources.meter.capacity, mappedRooms: roomRoute.rooms.length,
            actionsRemaining: roomRoute.resources.reserve, freeCapacity: roomRoute.resources.free } : {}),
          ...(roomRoute ? { exit: scene.frame.bbox } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      const local = routeState(proposal, index), leg = proposal.path[index]!;
      const { side, piece, floor } = local.scene;
      const counter = projectedCounterWrite(local.counter, index + 1);
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : local.epoch === observation.level_epoch && visibleFloor(packet.frame_rows, footprint(leg.at, side), floor.color)
          && (!counter || counterValue(packet.frame_rows, counter, 'from'))
          && piece.mask.every(([x, y]) => packet.frame_rows[local.at[1] + y]?.[local.at[0] + x] === piece.color);
      return { admitted, reason: admitted ? 'frame_contact_step_bound' : 'frame_contact_context_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const local = routeState(proposal, index), step = proposal.path[index]!;
      const { kind: result, at } = outcome(second, local, step);
      if (proposal.local.roomRoute && proposal.roomStep) {
        const assessment = assessRoomStep(proposal.local.roomRoute, proposal.roomStep, first, second, proposal.local.at, at, result);
        return { matched: proposal.roomStep.probe && assessment ? null : assessment !== null,
          seal_prefix: true, reason: assessment?.reason ?? 'room_route_prediction_contradicted' };
      }
      const side = local.scene.side;
      const counter = projectedCounterWrite(local.counter, index + 1);
      const moving = [footprint(local.at, side), footprint(at, side)];
      if (counter && counterValue(first, counter, 'from') && counterValue(second, counter, 'to')) moving.push(counter.box);
      const canContinue = index + 1 < proposal.path.length && result === 'landing'
        && unchangedOutside(first, second, moving);
      return { matched: result === 'landing' || result === 'contact', seal_prefix: !canContinue,
        reason: { landing: 'piece_at_predicted_tile', contact: 'piece_joined_frame_without_completion', blocked: 'piece_did_not_move',
          redirected: 'piece_redirected_to_another_tile', changed: 'piece_or_surface_changed' }[result] };
    },
    record(before, after, _action, first, second, proposal, index, frames) {
      if (after.levels_completed > before.levels_completed) previousWin = { completed: after.levels_completed,
        side: proposal.local.scene.side, ref: after.observation_ref, usedRoomMap: !!proposal.local.roomRoute };
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? routeState(proposal, index);
      const step = proposal.path[index]!;
      const changedLevel = before.level_epoch !== after.level_epoch || before.state !== after.state;
      if (after.levels_completed > before.levels_completed && same(step.at, origin(local.scene.frame.bbox))) {
        const { piece, frame, side } = local.scene;
        const proof = observedPatternArrival(first, frames ?? [], { source: footprint(local.at, side),
          destination: frame.bbox, mask: piece.mask, ink: piece.color });
        if (proof) return { events: [], resolutionCompletion: proof,
          reviewEvidence: 'The winning animation shows the piece’s pattern inside the receiving frame and a change at its previous tile.' };
        if (changedLevel && local.seated && outcome(first, local, { ...step, at: local.at }).kind === 'contact') return { events: [],
          resolutionCompletion: { frameIndex: null, effectOnly: true, bounds: encloseReturnRegions(frame.bbox, [footprint(local.at, side)]),
            focus: [{ label: 'Piece touching the frame before the move', box: footprint(local.at, side) },
              { label: 'Receiving frame', box: frame.bbox }],
            ...(local.contactRef ? { supportingObservationRef: local.contactRef } : {}),
            projectedMove: projectedMoveBetween(footprint(local.at, side), frame.bbox, 'Projected move into the receiving frame') },
          reviewEvidence: `${local.contactRef ? 'The earlier return shows the piece touching the frame while the game stayed on the same level.'
            : 'Before the winning move, the piece touched the receiving frame from the adjacent tile.'} SIC then tested the direction into the frame. The piece’s arrival inside the frame remains unverified.` };
      }
      if (changedLevel) return { events: [] };
      const observed = outcome(second, local, step);
      const { kind: result, at } = observed;
      const { side, frame } = local.scene;
      const reachedContact = result === 'contact' && !local.seated;
      const lastContactRef = reachedContact ? after.observation_ref : local.contactRef ?? null;
      const animation = result === 'blocked' || result === 'redirected'
        ? observedRouteRefusal(first, second, frames ?? [], local, step, observed)
        : reachedContact ? observedTrackedRegions(frames ?? [], second, [
          { label: 'Previous position of the piece', box: footprint(local.at, side) },
          { label: 'Piece at the edge of the frame', box: footprint(at, side) },
          { label: 'Receiving frame', box: frame.bbox },
        ]) : undefined;
      const comparison = animation ? { resolutionAnimation: animation } : {};
      if (local.roomRoute && proposal.roomStep) {
        const assessment = assessRoomStep(local.roomRoute, proposal.roomStep, first, second, local.at, at, result);
        const seated = result === 'contact';
        const witness = assessment && rememberRoomReturn(local.roomRoute, assessment.route, after.observation_ref, assessment.reason);
        state = { ...local, at, seated, contactRef: seated ? lastContactRef : null, count: local.count + 1,
          roomRoute: assessment?.route ?? { ...local.roomRoute, stopped: true },
          refs: assessment ? [...local.refs.slice(-5), after.observation_ref] : local.refs,
          ...(witness ? { roomEvidence: [...local.roomEvidence ?? [], witness] } : {}) };
        const passage = witness?.openings.length ? assessment?.route.passage : null;
        const roomEffect = passage ? `The passage opened at ${tilePosition(passage)}. The free lighting capacity stayed the same.`
          : assessment?.reason === 'confirmed_step_on_remembered_floor'
            ? `The piece reached the recorded floor at ${tilePosition(at)}.`
            : assessment?.reason === 'dark_tile_confirmed_by_movement'
              ? `The piece entered the dark tile at ${tilePosition(at)}. SIC can now use that tile in a route.`
              : assessment ? roomOutcome[assessment.reason]
                : 'The movement or effect of the room control remains open in this return.';
        const contactEffect = reachedContact && assessment?.reason !== 'piece_joined_frame_in_remembered_room'
          ? 'The piece and the receiving frame now touch.' : '';
        const reviewEvidence = [roomEffect, contactEffect].filter(Boolean).join(' ');
        const roomBefore = local.roomRoute;
        const surveyInk = roomBefore.resources?.controls.find(control => same(control.point, proposal.roomStep!.target))?.identity[0];
        const surveyedRoom = witness?.survey && assessment?.route.rooms.find(room => (surveyInk === undefined || room.ink === surveyInk)
          && !roomBefore.rooms.some(old => old.ink === room.ink && old.box.every((bound, index) => bound === room.box[index])));
        const returnedRoom = passage ? { label: 'Opened passage', box: footprint(passage, side) }
          : surveyedRoom ? { label: 'Room revealed by the control', box: surveyedRoom.box } : null;
        const returnProof = returnedRoom ? observedTrackedRegions(frames ?? [], second, [
          { label: 'Control used for this test', box: footprint(proposal.roomStep.target, side) }, returnedRoom,
        ]) : undefined;
        return { events: [], ...(reviewEvidence ? { reviewEvidence } : {}),
          ...(returnProof ? { resolutionAnimation: returnProof } : comparison) };
      }
      const moved = result === 'landing' || result === 'contact';
      const counter = result === 'landing' ? observeLinearCounter(first, second,
        [footprint(local.at, side), footprint(at, side)], local.counter) : undefined;
      const seated = result === 'contact' || local.seated && result === 'changed';
      state = { ...local, count: local.count + 1, at, seated, contactRef: seated ? lastContactRef : null,
        tried: local.seated && !moved ? [...local.tried, step.direction[0]] : [],
        avoid: local.seated && result === 'redirected' ? [...local.avoid, key(local.at)] : local.avoid,
        refs: moved ? [...local.refs.slice(-5), after.observation_ref] : local.refs,
        blocked: result === 'blocked' ? rememberRouteRefusal(local.blocked, local.at, step.direction[0], after.observation_ref) : local.blocked,
        counter: counter ?? null };
      if (result === 'changed' && !local.seated) state = { ...state, count: 36 };
      return { events: [], reviewEvidence: {
        landing: `The piece reached the predicted tile at ${tilePosition(at)}.`, contact: 'The piece and frame now touch. The game stayed on this level.',
        blocked: `The piece ended at its starting tile at ${tilePosition(local.at)}. SIC records this direction as refused from that tile.`,
        redirected: `The piece reached ${tilePosition(at)}. The projected landing was ${tilePosition(step.at)}.`,
        changed: 'The board changed without establishing the predicted landing.',
      }[result], ...comparison };
    },
    state: () => ({ state, previousWin }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      previousWin = structuredClone((value.previousWin as typeof previousWin | undefined) ?? null);
    },
  };
}
