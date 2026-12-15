import {reviewRoute,revisedPursuit,type RouteReview} from './pursuit-revision.ts';
import { chooseRetreat, forecastRetreat, reviewRetreat, type RetreatTrial } from './tracked-reactions.ts';
import { phasePlan } from './decision-phases.ts';
import { reactiveApproachChoice } from './choice-motion-rationales.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import {newPreviewLearning,visualLayout} from './witnessed-preview-transfer.ts';
import {rememberMotion} from './controlled-parts.ts';
import {choosePursuit,observePursuit,type PursuitChoice,type PursuitMemory as ResponseMemory} from './pursuit-composition.ts';
import type {NativeCommand,NativeObservation} from '../logos-engine/v6-native-types.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedCompletionFrame, observedPatternArrival, observedTrackedRegions } from './completion-evidence.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { publicActionLabels } from './public-command-label.ts';
import { planPursuit, projectPursuit, pursuitDirections, pursuitStateKey, pursuitTrialKey, readPursuitState,
  type PursuitDirection, type PursuitMove, type PursuitRoles, type PursuitState } from './pursuit-forecast.ts';
import { grippedPursuitAlternatives, gripStateMatches, gripTrialKey, planGrippedPursuit, readGripState,
  type GripLeg, type GripState, type GripTerrain } from './gripped-pursuit.ts';

export const reactiveTargetId = 'sic_reactive_target';
export const verifyReactiveMotionId = 'sic_verify_reactive_motion';
export const learnReactiveMotionId = 'sic_learn_reactive_motion';

const inputs = pursuitDirections;
type Input = typeof inputs[number][0];
type Direction = PursuitDirection;
type Part = ReturnType<typeof geometricComponents>[number];
type Layout = { actor: number; peer: number; goals: NativePoint[]; cells: Record<string, boolean>; pitch: number; size: number; bounds: NativeBox;
  grip?: GripTerrain };
type Pair = { actor: NativePoint; peer: NativePoint };
type Return = Pair & { evidence: string };
type Hypothesis = { order: Direction[]; matches: number };
type ReactionRevision = { observationRef: string; objection?:RouteReview; explanation: string; facts?: { predicted: Pair; observed: Pair; actorMatched: boolean; competingOrders: number } };
type Memory = { epoch: number; layout: Layout; edges: Record<string, Return>; visits: Record<string, number>;
  lastTest?: { at: string; after: string; input: string; verdict: ReturnType<typeof reviewRetreat> };
  hypotheses: Hypothesis[]; refs: string[]; count: number; reactionRevision?: ReactionRevision | null };
type Plan = { input: Input; target: Pair; condition: 'contact' | 'route' | 'probe' };
type Leg = { from: Pair; plan: Plan; previous: Leg | null };
type Calibration = { epoch: number; roles: PursuitRoles; orders: Direction[][]; pushRef: string | null };
type PursuitWitness = { epoch: number; score: number; roles: PursuitRoles; order: Direction[]; refs: string[] };
type TargetMotion = { from: NativePoint; to: NativePoint; ref: string; followedContact?: true };
type PursuitMemory = { epoch: number; layout: Layout; rejected: string[]; refs: string[]; verified: boolean; blocked: boolean;
  targetMotion?: TargetMotion };
type CrowdPlan = { local: PursuitMemory; current: PursuitState; move: PursuitMove; obstacle: number };
type GripMemory = { epoch: number; terrain: GripTerrain; at?: GripState; heldInk?: number; refs: string[]; rejected: string[];
  plan: GripLeg[]; blocked: boolean };
type GripPlan = { local: GripMemory; observed: GripState; legs: GripLeg[] };
type Proposal = NativeProposal & ({ local: Memory; at: Pair; plan: Plan; needId: string; crowd?: never; grip?: never; sampled?:never;
  comparisons?: (RetreatTrial | undefined)[]; testedObstacle?: number;
  walk?: { from: Pair; plan: Plan; predicted: PursuitState }[]; obstacle?: number }
  | { crowd: CrowdPlan; needId: string; grip?: never; sampled?:never } | { grip: GripPlan; needId: string; crowd?: never; sampled?:never }
  | {sampled:PursuitChoice;needId:string;crowd?:never;grip?:never;walk?:never;obstacle?:never;local?:never;at?:never;plan?:never});
const key = (p: NativePoint) => p.join(',');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const point = ([x, y]: NativeBox): NativePoint => [x, y];
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const dist = (a: NativePoint, b: NativePoint) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const inside = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => l <= x && x <= r && t <= y && y <= b;
const shift = ([x, y]: NativePoint, [, dx, dy]: Direction, n: number): NativePoint => [x + dx * n, y + dy * n];
const pairKey = ({ actor, peer }: Pair) => key(actor) + '/' + key(peer);
const edgeKey = (p: Pair, input: Input) => pairKey(p) + '/' + input;
const box = ([x, y]: NativePoint, size: number): NativeBox => [x, y, x + size - 1, y + size - 1];
const location = ([x, y]: NativePoint) => `board position (${x}, ${y})`;

function explainChase(current: PursuitState, move: PursuitMove, memory: PursuitMemory, available: readonly string[]) {
  const { expected: projected, contactAt, contactIn } = move;
  const movedObstacle = current.obstacles.find(obstacle => same(obstacle, projected.actor));
  const obstacleLanding = movedObstacle && projected.obstacles.find(obstacle => !current.obstacles.some(site => same(obstacle, site)));
  const reduced = projected.peers.length < current.peers.length;
  const timing = contactIn === 1 ? 'one move' : `${contactIn} moves`;
  const alternatives = move.consideredStarts.filter(start => start.input !== move.input && available.includes(start.input)).map(start => ({
    id: publicActionLabels[start.input],
    applicability: start.status === 'projected' ? 'applicable' : 'inapplicable',
    result: start.status === 'projected' ? 'lower_priority' : 'no_plan',
    reason: start.status === 'previously_contradicted' ? 'A previous test from this arrangement contradicted the projected response.'
      : start.status === 'no_projection' ? `The current model projects no usable next arrangement through ${location(start.landing)}.`
        : `This starts at ${location(start.landing)}. The search found the displayed contact route first through ${publicActionLabels[move.input]}.`,
  }));
  const route = `${publicActionLabels[move.input]} starts the shortest route found under the ${memory.verified ? 'measured retreat pattern' : 'current retreat hypothesis'}. It reaches a projected contact at ${location(contactAt)} in ${timing}.`;
  const measured = memory.verified ? memory.targetMotion : undefined;
  const evidence = measured ? ` An earlier return showed ${measured.followedContact ? 'the surviving target' : 'a target'} move from ${location(measured.from)} to ${location(measured.to)}.` : '';
  const why = reduced ? `The controlled piece can reach a tracked target’s tile at ${location(projected.actor)} on this move. This tests the effect of contact.`
    : movedObstacle && obstacleLanding ? `The model shifts the obstacle out of ${location(movedObstacle)}, leaving room for the controlled piece. ${route}`
      : route;
  const obstacle = obstacleLanding ? ` The obstacle should reach ${location(obstacleLanding)}.` : '';
  return { why: why + evidence, expected: `Check for the controlled piece at ${location(projected.actor)}. The model expects ${countVisibleTargets(projected.peers)}.${obstacle}`,
    ...(measured ? { evidence: [measured.ref], primaryEvidence: measured.ref } : {}),
    ...(move.path.length > 2 ? { projectedPaths: { destination: `Possible contact at ${location(contactAt)}`, paths: [move.path] } } : {}),
    ...(alternatives.length ? { alternatives } : {}) };
}

function observedTargetMotion(before: PursuitState, after: PursuitState, ref: string): TargetMotion | undefined {
  const followedContact = before.peers.length === 2 && after.peers.length === 1
    && before.peers.some(site => same(site, after.actor)) && !same(after.peers[0]!, after.actor);
  if (!followedContact && before.peers.length !== after.peers.length) return undefined;
  const prior = followedContact ? before.peers.filter(site => !same(site, after.actor)) : before.peers;
  const from = prior.filter(point => !after.peers.some(site => same(site, point)));
  const to = after.peers.filter(point => !prior.some(site => same(site, point)));
  return from.length === 1 && to.length === 1
    ? { from: from[0]!, to: to[0]!, ref, ...(followedContact ? { followedContact: true } : {}) }
    : undefined;
}

function countVisibleTargets(points: readonly NativePoint[]) {
  if (!points.length) return 'no moving targets';
  return `${points.length === 1 ? 'one moving target' : `${points.length} moving targets`} at ${points.map(location).join(' and ')}`;
}

function nextGripMilestone(legs: readonly GripLeg[], index: number) {
  for (let i = index + 1; i < legs.length; i++) {
    const before = legs[i - 1]!.expected, { input, expected } = legs[i]!;
    const when = `${i - index} more ${i - index === 1 ? 'command' : 'commands'}`;
    if (input === 'ACTION5') {
      if (before.held) return { index: i, destination: `Stance to set down the obstacle at ${location(before.held)}`,
        why: `In ${when}, the plan leaves the carried obstacle at ${location(before.held)}.` };
      if (expected.held) return { index: i, destination: `Stance to pick up the obstacle at ${location(expected.held)}`,
        why: `In ${when}, the plan picks up the movable obstacle at ${location(expected.held)}.` };
    }
    if (expected.peers.length < before.peers.length) {
      return { index: i, destination: `Possible contact at ${location(expected.actor)}`,
        why: `In ${when}, the model projects a contact at ${location(expected.actor)} that leaves ${countVisibleTargets(expected.peers)}.` };
    }
  }
  return undefined;
}

function describeBlockedRetreat(previous: GripState, expected: GripState, terrain: GripTerrain) {
  const exits = inputs.map(direction => shift(expected.actor, direction, terrain.pitch)).filter(cell => terrain.cells[key(cell)]);
  const blocked = exits.filter(cell => expected.obstacles.some(obstacle => same(obstacle, cell)) || expected.held && same(expected.held, cell));
  const occupied = exits.filter(cell => previous.peers.some(peer => same(peer, cell)));
  return [blocked.length ? `${blocked.length === 1 ? 'A movable obstacle blocks' : 'Movable obstacles block'} ${blocked.map(location).join(' and ')}.` : '',
    occupied.length ? `${occupied.length === 1 ? 'Another target occupies' : 'Other targets occupy'} ${occupied.map(location).join(' and ')}.` : '',
    !exits.length ? 'There is no adjacent square in the mapped passage.' : ''].filter(Boolean).join(' ');
}

function explainGripAlternatives(current: GripState, alternatives: ReturnType<typeof grippedPursuitAlternatives>, terrain: GripTerrain) {
  return alternatives.map(({ input, expected, contradicted, actorLanding, carriedLanding }) => {
    const id = publicActionLabels[input];
    if (expected) {
      const projected = input === 'ACTION5' && (current.held || expected.held)
        ? current.held ? `Set the obstacle down at ${location(current.held)}.` : `Pick up the adjacent obstacle at ${location(expected.held!)}.`
        : `Move the controlled piece to ${location(expected.actor)}.${expected.held ? ` The carried obstacle would reach ${location(expected.held)}.` : ''}`;
      return { id, applicability: 'applicable', result: 'lower_priority',
        reason: `${projected} The model leaves ${countVisibleTargets(expected.peers)}. The selected command continues the route to all targets.` };
    }
    const reason = contradicted ? 'A previous return contradicted this forecast in the same arrangement.'
      : input === 'ACTION5' ? 'The model calls for exactly one adjacent obstacle to pick up.'
        : actorLanding && !terrain.cells[key(actorLanding)] ? `The controlled piece would leave the mapped passage at ${location(actorLanding)}.`
          : carriedLanding && (!terrain.cells[key(carriedLanding)] || current.obstacles.some(point => same(point, carriedLanding))
            || current.peers.some(point => same(point, carriedLanding))) ? `The carried obstacle needs a free passage square at ${location(carriedLanding)}.`
            : actorLanding && current.obstacles.some(point => same(point, actorLanding)) ? `The obstacle at ${location(actorLanding)} blocks this projected move.`
              : 'The current model could not project a usable next arrangement.';
    return { id, applicability: 'inapplicable', result: 'no_plan', reason };
  });
}

function explainGripStep(previous: GripState, legs: readonly GripLeg[], index: number, terrain: GripTerrain, startsRoute: boolean) {
  const { input, expected } = legs[index]!;
  const next = nextGripMilestone(legs, index);
  const route = startsRoute && legs.length > 1
    ? `This is the shortest route SIC found under the retreat model, with ${legs.length} commands to reach all the targets.` : '';
  const whyWithNext = (why: string) => [route, why, next?.why].filter(Boolean).join(' ');
  const path = next ? [previous.actor, ...legs.slice(index, next.index + 1).map(leg => leg.expected.actor)] : [];
  const projection = next && path.some(point => !same(point, previous.actor))
    ? { projectedPaths: { destination: next.destination, paths: [path] } } : {};
  if (input === 'ACTION5' && previous.held) {
    const released = previous.held;
    const later = legs.slice(index + 1);
    const contact = later.findIndex((leg, offset) => leg.expected.peers.length < legs[index + offset]!.expected.peers.length);
    const target = later[contact]?.expected.actor;
    const blocksRetreat = target && dist(released, target) === terrain.pitch
      && later.slice(0, contact + 1).every(leg => leg.expected.obstacles.some(point => same(point, released)));
    const purpose = blocksRetreat ? ` The model keeps it there to block a retreat square when the piece reaches ${location(target)}.`
      : ' The controlled piece can then continue on its own.';
    return {
      why: whyWithNext(`The selected route puts the carried obstacle down at ${location(released)}.${purpose}`),
      expected: `Check that the obstacle remains on ${location(released)} and has its free appearance.`,
      ...projection,
    };
  }
  if (input === 'ACTION5' && expected.held) return {
    why: whyWithNext(`The obstacle at ${location(expected.held)} is within reach. The selected route uses it while moving toward the targets.`),
    expected: `Check for the change of appearance of the obstacle at ${location(expected.held)} when it becomes carried.`,
    ...projection,
  };
  const landing = location(expected.actor);
  const contact = expected.peers.length < previous.peers.length;
  const gapBefore = Math.min(...previous.peers.map(target => dist(previous.actor,target))) / terrain.pitch;
  const gapAfter = Math.min(...expected.peers.map(target => dist(expected.actor,target))) / terrain.pitch;
  const gap = !contact && gapBefore !== gapAfter && Number.isInteger(gapBefore) && Number.isInteger(gapAfter)
    ? ` The projected distance to the nearest target goes from ${gapBefore} to ${gapAfter} ${gapAfter === 1 ? 'square' : 'squares'}.` : '';
  const why = contact ? `The controlled piece can reach ${landing}, where the model predicts the target will have no free square to retreat to.`
    : expected.held ? `The model finds room for the controlled piece at ${landing} and the carried obstacle at ${location(expected.held)}.`
      : `The selected route goes through ${landing} while accounting for the targets’ projected positions.`;
  return {
    why: whyWithNext([why + gap, contact && describeBlockedRetreat(previous, expected, terrain)].filter(Boolean).join(' ')),
    expected: `Check the controlled piece at ${landing}.${expected.held ? ` Check the carried obstacle at ${location(expected.held)}.` : ''} The model predicts ${countVisibleTargets(expected.peers)}.`,
    ...projection,
  };
}

function gripChoice(previous: GripState, legs: readonly GripLeg[], index: number, terrain: GripTerrain,
  options: ReturnType<typeof grippedPursuitAlternatives>, retreatOrder: readonly Direction[], evidence: readonly string[]) {
  const leg = legs[index]!, expected = leg.expected, contact = expected.peers.length < previous.peers.length;
  const next = nextGripMilestone(legs, index), nextLeg = next ? legs[next.index]! : null;
  const later = legs.slice(index + 1);
  const nextContact = later.findIndex((step, offset) => step.expected.peers.length < legs[index + offset]!.expected.peers.length);
  const target = later[nextContact]?.expected.actor, released = previous.held;
  const blocksRetreat = !!released && !!target && dist(released, target) === terrain.pitch
    && later.slice(0, nextContact + 1).every(step => step.expected.obstacles.some(point => same(point, released)));
  const exits = inputs.map(direction => shift(expected.actor, direction, terrain.pitch)).filter(point => terrain.cells[key(point)]);
  const blocked = exits.filter(point => expected.obstacles.some(at => same(at, point)) || !!expected.held && same(expected.held, point));
  const occupied = exits.filter(point => previous.peers.some(at => same(at, point)));
  const gap = (state: GripState) => state.peers.length ? Math.min(...state.peers.map(peer => dist(state.actor, peer))) / terrain.pitch : null;
  return reactiveApproachChoice({ kind: 'grip', mechanism: leg.input === 'ACTION5' ? previous.held ? 'release' : 'pick' : 'move',
    verified: true, contact, beforePeers: previous.peers.length, afterPeers: expected.peers.length, routeLength: legs.length - index,
    alternatives: options.length, rejected: options.filter(option => option.contradicted).length, held: !!previous.held, projectedHeld: !!expected.held,
    blocksRetreat, freeExits: exits.filter(point => !blocked.includes(point) && !occupied.includes(point)).length, occupiedExits: occupied.length,
    beforeDistance: gap(previous), afterDistance: gap(expected), previousEdge: null, revision: null, routeGoal: 'contact', visits: null,
    rank: { alternatives: options, route: legs.slice(index) }, before: previous, projected: expected,
    forecast: { retreatOrder, terrain }, milestone: nextLeg ? nextLeg.input === 'ACTION5' ? legs[next!.index - 1]!.expected.held ? 'release' : 'pickup' : 'contact' : null,
    selectionScore: null, alternateScore: null }, evidence);
}

function describeGripReturn(actual: GripState, step: GripLeg, previous: GripState) {
  const targetCount = countVisibleTargets(actual.peers);
  if (step.input === 'ACTION5') {
    if (actual.held) return `The obstacle at ${location(actual.held)} ${previous.held ? 'still had' : 'took on'} the carried appearance.`;
    const released = previous.held;
    if (released && actual.obstacles.some(point => same(point, released))) {
      return `The obstacle stayed at ${location(released)} and took on its free appearance.`;
    }
  }
  const actor = `The controlled piece ${same(actual.actor, previous.actor) ? 'stayed at' : 'reached'} ${location(actual.actor)}.`;
  const holding = actual.held ? ` The carried obstacle is at ${location(actual.held)}.`
    : previous.held ? ' No obstacle has the carried appearance in this return.' : '';
  const other = actual.obstacles.filter(point => !step.expected.obstacles.some(wanted => same(point, wanted)));
  const differing = other.length ? ` The free obstacles also include an unexpected position at ${location(other[0]!)}.` : '';
  return `${actor}${holding} The board shows ${targetCount}.${differing}`;
}

function observeLastContact(current: PursuitState, expected: PursuitState, size: number, frames: readonly NativeRows[],
  matches: (rows: NativeRows) => boolean) {
  if (current.peers.length !== 1 || expected.peers.length !== 0 || !same(current.peers[0]!, expected.actor)) return;
  const bounds = encloseReturnRegions(box(current.actor, size), [box(expected.actor, size)]);
  const proof = observedCompletionFrame(frames, bounds, matches);
  return proof ? { events: [], resolutionCompletion: proof,
    reviewEvidence: 'The winning animation shows the controlled piece on the last tracked target’s tile, with that target gone.' } : undefined;
}

function permutations(directions: readonly Direction[]): Direction[][] {
  if (!directions.length) return [[]];
  return directions.flatMap(direction => permutations(directions.filter(d => d !== direction)).map(rest => [direction, ...rest]));
}

function layoutFor(rows: NativeRows, parts: Part[], roles?: PursuitRoles, withWalls = false, retainedGrip?: GripTerrain): Layout | null {
  const candidates: Layout[] = [];
  const boards = parts.filter(p => width(p.bbox) === height(p.bbox) && width(p.bbox) >= 20
    && p.bbox[0] > 0 && p.bbox[1] > 0 && p.bbox[2] < rows[0]!.length - 1 && p.bbox[3] < rows.length - 3
    && p.area * 2 > width(p.bbox) ** 2);
  for (const board of boards) {
    for (const size of [2, 3, 4]) {
      const pitch = size + 2;
      if (width(board.bbox) % pitch !== 0) continue;
      const [left, top, right, bottom] = board.bbox;
      const grid = (p: Part) => inside(board.bbox, point(p.bbox))
        && (p.bbox[0] - left - 1) % pitch === 0 && (p.bbox[1] - top - 1) % pitch === 0;
      const pieces = parts.filter(p => p.area === size ** 2 && width(p.bbox) === size && height(p.bbox) === size && grid(p));
      const groups = new Map<number, Part[]>();
      for (const p of pieces) groups.set(p.color, [...groups.get(p.color) ?? [], p]);
      const single = [...groups.values()].filter(g => g.length === 1).map(g => g[0]!);
      const others = [...groups.values()].filter(g => g.length > 1);
      const obstacles = roles ? groups.get(roles.obstacle) : others[0];
      if (!obstacles || obstacles.length < 3) continue;
      const indicators = parts.filter(p => p.bbox[1] > bottom && width(p.bbox) === size && height(p.bbox) === size - 1);
      const wallCandidates = new Map<number, NativePoint[]>();
      if (withWalls && roles) {
        for (const tag of indicators) if (tag.area === size * (size - 1) && ![roles.actor, roles.obstacle, board.color].includes(tag.color)) {
          wallCandidates.set(tag.color, []);
        }
        if (retainedGrip?.pitch === pitch && ![roles.actor, roles.obstacle, board.color].includes(retainedGrip.wall)) {
          wallCandidates.set(retainedGrip.wall, []);
        }
        for (let y = top + 1; y < bottom; y += pitch) for (let x = left + 1; x < right; x += pitch) {
          const ink = rows[y]![x]!, sites = wallCandidates.get(ink);
          if (sites && rows.slice(y, y + size).every(row => row.slice(x, x + size).every(value => value === ink))) sites.push([x, y]);
        }
      }
      const walls = [...wallCandidates].filter(([, sites]) => sites.length > obstacles.length);
      if (withWalls ? walls.length !== 1 : !roles ? single.length !== 2 || others.length !== 1 : !groups.get(roles.peer)?.length || groups.size !== 3) continue;
      const actors = single.filter(p => (!roles || p.color === roles.actor)
        && indicators.some(tag => tag.color === p.color && tag.area === size * (size - 1)));
      if (actors.length !== 1) continue;
      const actor = actors[0]!;
      const candidatesForPeer = retainedGrip
        ? pieces.filter(p => ![actor.color, roles?.obstacle, walls[0]?.[0]].includes(p.color))
        : single.filter(p => p !== actor && p.color !== walls[0]?.[0]);
      if (withWalls && (candidatesForPeer.length < 1 || candidatesForPeer.length > (retainedGrip ? 3 : 1))) continue;
      const peer = roles && !withWalls ? groups.get(roles.peer)![0]! : candidatesForPeer[0]!;
      const cells: Record<string, boolean> = {};
      for (let y = top + 1; y < bottom; y += pitch) {
        for (let x = left + 1; x < right; x += pitch) {
          if (withWalls || [rows[y - 1]?.[x], rows[y]?.[x - 1], rows[y + size]?.[x + size - 1], rows[y + size - 1]?.[x + size]]
            .every(value => value === board.color)) cells[key([x, y])] = true;
        }
      }
      if (!cells[key(point(actor.bbox))] || !cells[key(point(peer.bbox))] || Object.keys(cells).length > 128) continue;
      const fixed = walls[0]?.[1];
      if (fixed) for (const site of fixed) delete cells[key(site)];
      const peerInks = [...new Set(candidatesForPeer.map(candidate => candidate.color))];
      const grip = fixed ? { actor: actor.color, peer: peer.color, pitch, size, cells, fixed,
        ...(peerInks.length > 1 ? { peerInks } : {}),
        obstacle: obstacles[0]!.color, wall: walls[0]![0], floor: board.color } : undefined;
      candidates.push({ actor: actor.color, peer: peer.color, pitch, size, bounds: board.bbox, cells,
        goals: obstacles.map(p => point(p.bbox)), ...(grip ? { grip } : {}) });
    }
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function positions(parts: Part[], { bounds, actor, size, peer }: Layout): Pair | null {
  const match = (color: number) => parts.filter(p => p.color === color && p.area === size ** 2
    && width(p.bbox) === size && height(p.bbox) === size && inside(bounds, point(p.bbox)));
  const a = match(actor), p = match(peer);
  return a.length === 1 && p.length === 1 ? { actor: point(a[0]!.bbox), peer: point(p[0]!.bbox) } : null;
}

function prediction(layout: Layout, actor: NativePoint, peer: NativePoint, order: readonly Direction[]): NativePoint {
  let best = peer, distance = dist(actor, peer);
  for (const d of order) {
    const candidate = shift(peer, d, layout.pitch), value = dist(actor, candidate);
    if (layout.cells[key(candidate)] && value > distance) {
      best = candidate;
      distance = value;
    }
  }
  return best;
}

type TrackedSelection = { criterion: 'contact_breadth_first' | 'few_moves_and_visits'; score: number | null; depth: number; visits: number; compared: { depth: number; visits: number; score: number; target: Pair }[] };
function choose(at: Pair, local: Memory, start?: Input, limit = Infinity): { first: Plan; tail: Leg; selection: TrackedSelection } | null {
  const { layout, edges, visits, hypotheses } = local;
  const queue: { at: Pair; first: Plan | null; depth: number; previous: Leg | null }[] = [{ at, first: null, depth: 0, previous: null }];
  const seen = new Set([pairKey(at)]);
  let probe: { first: Plan; tail: Leg; score: number; depth: number; visits: number } | null = null;
  const compared: TrackedSelection['compared'] = [];
  const order = hypotheses[0]!.order;
  for (const item of queue) {
    if (item.depth >= limit) break;
    for (const d of inputs) {
      if (!item.depth && start && d[0] !== start) continue;
      const input = d[0], actor = shift(item.at.actor, d, layout.pitch);
      if (!layout.cells[key(actor)]) continue;
      const returned = edges[edgeKey(item.at, input)];
      if (returned && same(returned.actor, item.at.actor)) continue;
      const contact = !returned && same(actor, item.at.peer);
      const target = returned ?? { actor, peer: contact ? item.at.peer : prediction(layout, actor, item.at.peer, order) };
      const plan: Plan = { input, target, condition: contact ? 'contact' : returned ? 'route' : 'probe' };
      const first = item.first ?? plan, tail: Leg = { from: item.at, plan, previous: item.previous };
      if (contact) return { first, tail, selection: { criterion: 'contact_breadth_first', score: null, depth: item.depth, visits: visits[pairKey(target)] ?? 0, compared } };
      const k = pairKey(target);
      if (!returned && item.depth <= 3) {
        const score = item.depth * 7 + Math.min(20, (visits[k] ?? 0) * 5);
        compared.push({ depth: item.depth, visits: visits[k] ?? 0, score, target });
        if (!probe || score < probe.score) probe = { first, tail, score, depth: item.depth, visits: visits[k] ?? 0 };
      }
      if (seen.has(k)) continue;
      seen.add(k);
      queue.push({ at: target, first, depth: item.depth + 1, previous: tail });
    }
  }
  return probe ? { first: probe.first, tail: probe.tail, selection: { criterion: 'few_moves_and_visits', score: probe.score, depth: probe.depth, visits: probe.visits, compared } } : null;
}


// A local repair has to preserve any already witnessed reply on its path.
function repairedContact(parts:ReturnType<typeof revisedPursuit>,local:Memory):ReturnType<typeof choose> {
  if (!parts?.length) return null;
  let tail:Leg|null=null,first:Plan|null=null;
  for(const {from,input,target,contact} of parts){
    const witnessed=local.edges[edgeKey(from,input)];
    if(witnessed&&(contact||pairKey(witnessed)!==pairKey(target)))return null;
    const plan:Plan={input,target,condition:contact?'contact':witnessed?'route':'probe'};
    first??=plan;
    tail={from,plan,previous:tail};
  }
  if(!first||!tail)return null;
  return {first,tail,selection:{criterion:'contact_breadth_first',score:null,depth:parts.length-1,
    visits:local.visits[pairKey(tail.plan.target)]??0,compared:[]}};
}

function legsOf(tail: Leg) {
  const route: Leg[] = [];
  for (let leg: Leg | null = tail; leg; leg = leg.previous) route.push(leg);
  return route.reverse();
}

// Only replace a modeled first probe by another first probe on a shortest
// contact route. The route is prepared here, never replanned mid-prefix.
function compareTrackedStarts(source: string, local: Memory, state: PursuitState,
  orders: readonly Direction[][], legs: Leg[], index: number, mayChange: boolean) {
  const { from, plan } = legs[index]!;
  const input = inputs.find(d => d[0] === plan.input)!;
  const first = forecastRetreat(source, local.layout, state, orders, input);
  if (!first) return;
  const options = [first];
  const routes = new Map<string, Leg[]>();
  const remaining = legs.length - index;
  if (mayChange && plan.condition === 'probe' && legs.at(-1)?.plan.condition === 'contact'
    && first.test && first.test.conditional === first.test.independent
    && same(first.conditional[0]!, plan.target.peer) && same(first.actor, plan.target.actor)) {
    for (const d of inputs) {
      if (d === input || local.edges[edgeKey(from, d[0])]) continue;
      const option = forecastRetreat(source, local.layout, state, orders, d);
      if (!option?.test || option.test.conditional === option.test.independent) continue;
      const candidate = choose(from, local, d[0], remaining);
      if (!candidate || candidate.selection.criterion !== 'contact_breadth_first'
        || candidate.selection.depth + 1 !== remaining || candidate.first.condition !== 'probe'
        || !same(candidate.first.target.actor, option.actor)
        || !same(candidate.first.target.peer, option.conditional[0]!)) continue;
      options.push(option);
      routes.set(option.input, legsOf(candidate.tail));
    }
  }
  const trial = chooseRetreat(options);
  if (!trial) return;
  const replacement = routes.get(trial.forecast.input);
  if (replacement) legs.splice(index, remaining, ...replacement);
  return trial;
}

function leadingReactions(local: Memory, actor: NativePoint, peer: NativePoint) {
  const best = local.hypotheses[0]?.matches;
  const reactions = new Map<string, { square: NativePoint; orders: number }>();
  for (const hypothesis of local.hypotheses) {
    if (hypothesis.matches !== best) break;
    const square = prediction(local.layout, actor, peer, hypothesis.order);
    const active = reactions.get(key(square));
    if (active) active.orders++;
    else reactions.set(key(square), { square, orders: 1 });
  }
  return [...reactions.values()];
}

function reactionLabel(layout: Layout, from: NativePoint, to: NativePoint) {
  const step = inputs.find(direction => same(shift(from, direction, layout.pitch), to));
  return step ? `Move ${publicActionLabels[step[0]]!.toLowerCase()} to ${location(to)}`
    : same(from, to) ? `Stay at ${location(to)}` : `Reach ${location(to)}`;
}

function explainTrackedStep(from: Pair, plan: Plan, local: Memory, route: readonly Leg[], index: number, revision?: ReactionRevision) {
  const { actor, peer } = plan.target;
  const changed = revision ? { revision: { ...revision, openQuestion: 'Will the target respond as projected from these observed positions?' } } : {};
  if (plan.condition === 'contact') return {
    why: `The controlled piece can reach ${location(from.peer)}, which is the target’s current tile. That lets SIC test direct contact.`,
    expected: 'Check whether the target disappears, moves away, or remains on the tile.',
    ...changed,
  };
  const destination = route.at(-1);
  const remaining = route.length - index;
  const distance = `${remaining} ${remaining === 1 ? 'move' : 'moves'}`;
  const visits = destination ? local.visits[pairKey(destination.plan.target)] ?? 0 : 0;
  const nextTest = destination?.plan.condition === 'contact'
    ? `If the target responds as projected, the shortest route to contact takes ${distance} and reaches it at ${location(destination.plan.target.peer)}.`
    : destination ? `The search weighs how many moves the test takes and how often its predicted arrangement has appeared. This test takes ${distance} and leads to ${visits ? `an arrangement seen ${visits} ${visits === 1 ? 'time' : 'times'}` : 'a new arrangement'}.`
      : 'SIC takes the first supported direction with an untested response from this arrangement.';
  const receipt = local.edges[edgeKey(from, plan.input)];
  const contact = destination?.plan.condition === 'contact' ? {
    projectedPaths: { destination: `Possible contact at ${location(destination.plan.target.actor)}`,
      paths: [[from.actor, ...route.slice(index).map(leg => leg.plan.target.actor)]] },
  } : {};
  if (plan.condition === 'route' && receipt) return {
    why: `From these two positions, this command already moved the controlled piece to ${location(actor)}, with the target ending at ${location(peer)}. ${nextTest}`,
    expected: 'Check whether both pieces reach those same positions. A different response would require a new route.',
    evidence: [receipt.evidence],
    ...changed, ...contact,
  };
  const alternatives = leadingReactions(local, actor, from.peer).filter(({ square }) => !same(square, peer));
  const forecast = reactionLabel(local.layout, from.peer, peer);
  const actorForecast = `the controlled piece will ${same(from.actor, actor) ? 'stay at' : 'reach'} ${location(actor)}`;
  return {
    why: `This direction puts the controlled piece at ${location(actor)}, where the target’s response can be checked. ${nextTest}`,
    expected: alternatives.length ? `The route assumes the target will ${forecast.toLowerCase()}. The other leading forecasts expect it to ${alternatives.map(({ square }) => reactionLabel(local.layout, from.peer, square).toLowerCase()).join(' or ')}. Check where it appears.`
      : `The route predicts ${actorForecast} and the target will ${forecast.toLowerCase()}. Check both positions.`,
    ...changed, ...contact,
    ...(alternatives.length ? { alternatives: alternatives.map(({ square, orders }) => ({
      id: `Target response · ${reactionLabel(local.layout, from.peer, square)}`, applicability: 'applicable', result: 'lower_priority',
      reason: `${orders === 1 ? 'One equally supported order predicts' : `${orders} equally supported orders predict`} this response. It leaves the same gap as the response used by the route. The forecasts differ in which direction they try first.`,
    })) } : {}),
  };
}

function fitReactiveReturns(local: Memory, input: Direction, first: NativeRows, second: NativeRows, ref: string,
  retained: Calibration | null): Calibration | null {
  const { layout } = local, [x, y] = layout.goals[0]!;
  const obstacle = retained?.roles.obstacle ?? first[y]?.[x];
  if (obstacle === undefined || obstacle === layout.actor || obstacle === layout.peer) return null;
  const roles = retained?.roles ?? { actor: layout.actor, peer: layout.peer, obstacle };
  const before = readPursuitState(first, layout, obstacle), after = readPursuitState(second, layout, obstacle);
  if (!before || !after || same(before.actor, after.actor) || before.peers.length !== 1 || after.peers.length !== 1) return retained;
  const actual = pursuitStateKey(after);
  const orders = (retained?.orders ?? permutations(inputs)).filter(order => {
    const forecast = projectPursuit(before, layout, input, order);
    return forecast && pursuitStateKey(forecast) === actual;
  });
  const pushed = before.obstacles.some(position => same(position, after.actor))
    && !after.obstacles.some(position => same(position, after.actor)) && before.obstacles.length === after.obstacles.length;
  return { epoch: local.epoch, roles, orders, pushRef: retained?.pushRef ?? (pushed && orders.length ? ref : null) };
}

export function createSicVerifyReactiveMotion(family = verifyReactiveMotionId): NativeFamily<Proposal> {
  let memory: Memory | null = null;
  let calibration: Calibration | null = null, witness: PursuitWitness | null = null, pursuit: PursuitMemory | null = null;
  let grip: GripMemory | null = null;
  const freshResponse=(epoch:number)=>({epoch,learn:newPreviewLearning(),response:{pairs:{}} as ResponseMemory,
    attempts:{} as Record<string,number>,multiple:false});
  let sampledResponse=freshResponse(-1);
  const observeResponse=(b:NativeObservation,a:NativeObservation,cmd:NativeCommand,first:NativeRows,second:NativeRows)=>{
    if(family!==learnReactiveMotionId||b.level_epoch!==a.level_epoch||b.levels_completed!==a.levels_completed||b.state!==a.state)return;
    if(sampledResponse.epoch!==b.level_epoch)sampledResponse=freshResponse(b.level_epoch);
    if(!/^ACTION[1-4]$/.test(cmd.action_ref))return;
    const before=visualLayout(b,first),after=visualLayout(a,second);
    observePursuit(sampledResponse.response,before,after,cmd.action_ref,a.observation_ref);
    for(const [role,old] of Object.entries(before)){
      const next=after[role];
      if(old.length===1&&next?.length===1&&!same(old[0]!.at,next[0]!.at))
        rememberMotion(sampledResponse.learn,role,old[0]!.at,next[0]!.at,cmd.action_ref,b,a);
    }
    if(!sampledResponse.multiple)sampledResponse.multiple=Object.values(sampledResponse.response.pairs)
      .some(r=>r.away>=3&&r.responses.length>=2&&(after[r.peer]?.length??0)>1);
  };
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInGroup(group, observation, rows, available, remaining, execution) {
      if (group === 'explore_available_inputs') {
        if (family !== learnReactiveMotionId || sampledResponse.epoch !== observation.level_epoch
          || !sampledResponse.multiple || remaining < 1) return null;
        const trial=choosePursuit(sampledResponse.response,sampledResponse.learn,visualLayout(observation,rows),rows,
          new Set(available.map(c=>c.action_ref)),sampledResponse.attempts);
        if(trial&&trial.basis!=='one_possible_response'){
          const mode=execution?.reasoningMode??'exploration';
          const facts={routeSupported:true,eligibleProbe:false,knownInteraction:false,mode};
          const decision=await decide?.run({situation:facts},{signal:execution?.signal});
          const strategy='P07';
          if(decision?.result===strategy){
            const ref=observation.observation_ref,parent='G_official_completion',actions=[{action_ref:trial.input,data:{}}];
            const evidence:[string,...string[]]=[ref,...trial.refs.filter(s=>s!==ref)];
            const objective={kind:'compose_contact_with_a_reactive_population',scope:ref.split(':revision:',1)[0]!,
              subjects:[trial.actor,trial.peer],parentObjective:parent,satisfactionContract:'verify_both_positions_then_measure_contact_or_official_progress'};
            const need={...objective,id:sicNeedId(objective),status:'assigned',evidence},id=family+':'+need.id;
            const situation='Choose an approach from the possible replies of the moving target';
            return {status:'proposed',kind:family,sampled:trial,reactiveContactForecast:trial,needId:need.id,
              binding:{observation_ref:ref,level_epoch:observation.level_epoch},actions,
              steps:[{action:actions[0]!,expected_after:{actor:trial.to,peer_options:trial.peerOptions},
                resolutionExplanation:{choice:reactiveApproachChoice({kind:'sampled',mechanism:trial.basis,verified:trial.basis==='calibrated_response',
                  contact:same(trial.to,trial.target),beforePeers:1,afterPeers:trial.peerOptions.length?1:0,routeLength:trial.horizon,
                  alternatives:trial.peerOptions.length,rejected:0,held:false,projectedHeld:false,blocksRetreat:false,
                  freeExits:null,occupiedExits:null,beforeDistance:null,afterDistance:null,previousEdge:null,revision:null,
                  routeGoal:'contact',visits:null,rank:trial.choiceFacts??null,before:{actor:trial.from,peer:trial.target},
                  projected:{actor:trial.to,peerOptions:trial.peerOptions},forecast:{basis:trial.basis},milestone:null,
                  selectionScore:trial.choiceFacts?.score??null,alternateScore:trial.choiceFacts?.compared.filter(candidate=>candidate.input!==trial.input||!same(candidate.target,trial.target))
                    .reduce<number|null>((best,candidate)=>best===null||candidate.score<best?candidate.score:best,null)??null},evidence)}}],
              sicSrcDecision:{workflow:decision.receipt.workflow,hash:decision.receipt.src_hash,instructions:decision.receipt.instructions,
                edited:'edited' in decision.receipt&&decision.receipt.edited===true,situation:facts},
              sicSituationCard:{strategy,need:'Reach a target after its measured reaction',situation,evidence,agenda:[],mode,triggerCard:chooseLanding},
              question:{reason:situation,hypothesis_refs:evidence},route_refs:evidence,
              compositions:[{id,observed:false,open_question:situation,relations:['contributes_to:'+parent]}],
              sicLocalDecision:{strategy,objective:{id,label:navigationPrimitives[strategy],parent},need},
              bundle_template:{operation_key:'OP18',composition_ref:id,objective_ref:parent,purpose:situation,preconditions:{},preserve_refs:[],
                evidence,actions,outcome_guard:{path:['value'],contains:id}}};
          }
        }
        return null;
      }
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, available, remaining, execution);
      if (witness?.epoch !== observation.level_epoch || witness.score !== observation.levels_completed) return null;
      const proposal = await this.propose(observation, rows, available, remaining, execution);
      return proposal?.crowd || proposal?.grip ? proposal : null;
    },
    async propose(observation, rows, _available, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !inputs.every(([ref]) => observation.available_action_refs.includes(ref))
        || observation.available_action_refs.includes('ACTION6')) return null;
      const parts = geometricComponents(rows);
      if (witness?.epoch === observation.level_epoch && witness.score === observation.levels_completed) {
        if (observation.available_action_refs.includes('ACTION5')) {
          const prior = grip?.epoch === observation.level_epoch ? grip : null;
          const transferred = grip?.epoch === observation.level_epoch - 1 ? grip.terrain : undefined;
          const hasActiveRoute = pursuit?.epoch === observation.level_epoch || memory?.epoch === observation.level_epoch;
          const terrain = prior?.terrain ?? (!hasActiveRoute ? layoutFor(rows, parts, witness.roles, true, transferred)?.grip : undefined);
          const observed = terrain && !prior?.blocked && (prior || transferred || terrain.peer !== witness.roles.peer)
            ? readGripState(rows, terrain, prior?.heldInk) : null;
          const cached = observed && prior?.at && prior.plan.length <= remaining && gripStateMatches(observed.state, prior.at) ? prior.plan : [];
          const legs = observed && terrain ? cached.length ? cached
            : planGrippedPursuit(observed.state, terrain, witness.order, new Set(prior?.rejected), remaining,
              () => !!execution?.signal?.aborted || (execution?.deadlineMs !== undefined
                && (execution.now ?? (() => performance.now()))() >= execution.deadlineMs)) : null;
          const step = legs?.[0];
          if (step && observed && terrain) {
            const local = prior ?? { epoch: observation.level_epoch, terrain, refs: witness.refs, rejected: [], plan: [], blocked: false };
            const ref = observation.observation_ref, mode = execution?.reasoningMode ?? 'solving';
            const evidence: [string, ...string[]] = [ref, ...local.refs.filter(value => value !== ref)];
            const toggle = step.input === 'ACTION5', knownInteraction = toggle && local.heldInk !== undefined;
            const facts = { routeSupported: !toggle, eligibleProbe: toggle && !knownInteraction, knownInteraction, mode };
            const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
            const strategy = toggle ? knownInteraction ? 'P02' : 'P05' : 'P07';
            if (decision?.result !== strategy) return null;
            const directionCount = legs.findIndex(leg => leg.input === 'ACTION5');
            const length = observed.state.peers.length > 1 && !toggle
              ? Math.min(maximumCommittedActions, directionCount < 0 ? legs.length : directionCount) : 1;
            const actions = legs.slice(0, length).map(leg => ({ action_ref: leg.input, data: {} }));
            const parent = 'G_official_completion';
            const situation = toggle ? observed.state.held ? 'Leave the carried stone in a position that restricts retreat'
              : 'Check whether the adjacent stone can move with the actor'
              : observed.state.held ? 'Move while checking both the actor and the carried stone against the walls'
                : 'Follow a route that accounts for the fleeing sprite and the movable stones';
            const objective = { kind: 'reach_reactive_target_with_transportable_obstacles', scope: ref.split(':revision:', 1)[0]!,
              subjects: ['controlled_sprite', 'moving_target', 'movable_obstacles'], parentObjective: parent,
              satisfactionContract: 'official_progress_after_checked_interception' };
            const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
            const id = 'gripped-pursuit:' + need.id;
            const rejected = new Set(local.rejected), retreatOrder = witness.order;
            return { status: 'proposed', kind: family, actions, grip: { local, observed: observed.state, legs }, needId: need.id,
              binding: { observation_ref: ref, level_epoch: observation.level_epoch },
              steps: actions.map((action, index) => {
                const leg = legs[index]!, previous = legs[index - 1]?.expected ?? observed.state;
                const options = grippedPursuitAlternatives(previous, terrain, retreatOrder, leg.input, rejected, observation.available_action_refs);
                return { action, expected_after: leg.expected, resolutionExplanation: {
                  ...explainGripStep(previous, legs, index, terrain, index === 0 && !cached.length),
                  alternatives: explainGripAlternatives(previous, options, terrain),
                  choice: gripChoice(previous, legs, index, terrain, options, retreatOrder, evidence),
                } };
              }),
              sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
                edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
              sicSituationCard: { strategy, need: 'Reach the fleeing sprite using the available space', situation, evidence, agenda: [], mode,
                triggerCard: chooseLanding, actor: box(observed.state.actor, terrain.size), step: box(step.expected.actor, terrain.size),
                movingTargets: observed.state.peers.map(peer => box(peer, terrain.size)),
                ...(observed.state.held ? { movedObstacle: box(observed.state.held, terrain.size) } : {}) },
              question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
              compositions: [{ id, observed: false, open_question: situation, relations: [`contributes_to:${parent}`] }],
              sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
              bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
                preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
          }
        }
        const inherited = witness, previous = pursuit?.epoch === observation.level_epoch ? pursuit : null;
        const layout = previous?.layout ?? layoutFor(rows, parts, inherited.roles);
        if (layout && !previous?.blocked) {
          const observed = readPursuitState(rows, layout, inherited.roles.obstacle);
          const planned = observed && (previous || observed.peers.length > 1)
            ? planPursuit(observed, layout, inherited.order, new Set(previous?.rejected), remaining) : null;
          if (observed && planned) {
            const local = previous ?? { epoch: observation.level_epoch, layout, rejected: [], refs: inherited.refs, verified: false, blocked: false };
            const ref = observation.observation_ref;
            const evidence: [string, ...string[]] = [ref, ...local.refs.filter(value => value !== ref)];
            const mode = execution?.reasoningMode ?? 'solving';
            const facts = { routeSupported: local.verified, eligibleProbe: !local.verified, knownInteraction: false, mode };
            const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
            const strategy = local.verified ? 'P07' : 'P05';
            if (decision?.result !== strategy) return null;
            const action = { action_ref: planned.input, data: {} }, actions = [action], parent = 'G_official_completion';
            const subject = observed.obstacles.find(obstacle => same(obstacle, planned.expected.actor));
            const situation = subject ? 'Move the obstacle and check the open route'
              : planned.contactIn === 1 ? 'Check the predicted contact and count the remaining sprites'
                : 'Follow the measured retreat pattern toward the next contact';
            const objective = { kind: 'reach_each_reactive_target', scope: ref.split(':revision:', 1)[0]!,
              subjects: ['controlled_sprite', 'moving_targets', 'movable_obstacles'], parentObjective: parent,
              satisfactionContract: 'verify_each_contact_and_official_progress' };
            const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
            const id = `pursuit:${need.id}`;
            return { status: 'proposed', kind: family, actions,
              crowd: { local, current: observed, move: planned, obstacle: inherited.roles.obstacle }, needId: need.id,
              binding: { observation_ref: ref, level_epoch: observation.level_epoch }, steps: [{ action, expected_after: planned.expected,
                resolutionExplanation: { ...explainChase(observed, planned, local, observation.available_action_refs),
                  choice: reactiveApproachChoice({ kind: 'chase', mechanism: subject ? 'push' : 'move', verified: local.verified,
                    contact: planned.expected.peers.length < observed.peers.length, beforePeers: observed.peers.length,
                    afterPeers: planned.expected.peers.length, routeLength: planned.contactIn, alternatives: planned.consideredStarts.length,
                    rejected: planned.consideredStarts.filter(start => start.status === 'previously_contradicted').length,
                    held: false, projectedHeld: false, blocksRetreat: false, freeExits: null, occupiedExits: null,
                    beforeDistance: null, afterDistance: null, previousEdge: null, revision: null, routeGoal: 'contact', visits: null,
                    rank: planned.consideredStarts, before: observed, projected: planned.expected,
                    forecast: { order: inherited.order, targetMotion: local.targetMotion ?? null }, milestone: null,
                    selectionScore: null, alternateScore: null }, evidence) } }],
              sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
                edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
              sicSituationCard: { strategy, need: 'Reach the remaining moving sprites', situation, evidence, agenda: [], mode,
                triggerCard: chooseLanding, actor: box(observed.actor, layout.size), step: box(planned.expected.actor, layout.size),
                movingTargets: observed.peers.map(peer => box(peer, layout.size)), ...(subject ? { movedObstacle: box(subject, layout.size) } : {}) },
              question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
              compositions: [{ id, observed: false, open_question: situation, relations: [`contributes_to:${parent}`] }],
              sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
              bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
                preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
          }
        }
      }
      const prior = memory?.epoch === observation.level_epoch ? memory : null;
      const learns = !prior && family === learnReactiveMotionId;
      const motion = learns ? execution?.readPriorDirectionalScene?.(earlier => {
        const measured = geometricComponents(earlier), layout = layoutFor(earlier, measured);
        const at = layout && positions(measured, layout);
        return layout && at ? { layout, at } : null;
      }) : null;
      if (learns && (!motion || motion.afterRef !== observation.observation_ref)) return null;
      const layout = prior?.layout ?? motion?.scene.layout ?? layoutFor(rows, parts);
      if (!layout || (prior?.count ?? 0) >= 100) return null;
      const at = positions(parts, layout);
      if (!at) return null;
      const measuredInput = motion && inputs.find(input => input[0] === motion.command);
      if (motion && (!measuredInput || !same(shift(motion.scene.at.actor, measuredInput, layout.pitch), at.actor)
        || same(motion.scene.at.peer, at.peer))) return null;
      const local: Memory = prior ?? { epoch: observation.level_epoch, layout,
        edges: motion && measuredInput ? { [edgeKey(motion.scene.at, measuredInput[0])]: { ...at, evidence: motion.afterRef } } : {},
        visits: motion ? { [pairKey(motion.scene.at)]: 1 } : {}, refs: motion ? [motion.beforeRef, motion.afterRef] : [],
        count: motion ? 1 : 0, hypotheses: permutations(inputs).map(order => ({ order,
          matches: Number(!!motion && same(prediction(layout, at.actor, motion.scene.at.peer, order), at.peer)) }))
          .sort((a, b) => b.matches - a.matches) };
      const training = calibration?.epoch === local.epoch ? calibration : null;
      const orders = training?.orders ?? [];
      const [goalX, goalY] = layout.goals[0]!;
      const obstacle = training?.roles.obstacle ?? rows[goalY]?.[goalX];
      let projected = obstacle !== undefined && obstacle !== layout.actor && obstacle !== layout.peer
        ? readPursuitState(rows, layout, obstacle) : null;
      const ordinary = choose(at, local);
      const objection = local.reactionRevision?.objection;
      const repair = repairedContact(revisedPursuit(objection,
        {source:observation.observation_ref,epoch:observation.level_epoch},projected,layout,orders,
        Math.min(remaining,100-local.count,ordinary?.selection.criterion==='contact_breadth_first'
          ? ordinary.selection.depth+1 : remaining)),local);
      const selected = repair ?? ordinary;
      let plan = selected?.first;
      if (!plan || (!repair && (local.visits[pairKey(at)] ?? 0) > 1)) {
        const untested = inputs.find(d => layout.cells[key(shift(at.actor, d, layout.pitch))] && !local.edges[edgeKey(at, d[0])]);
        if (untested) {
          const actor = shift(at.actor, untested, layout.pitch);
          plan = { input: untested[0], target: { actor, peer: prediction(layout, actor, at.peer, local.hypotheses[0]!.order) },
            condition: same(actor, at.peer) ? 'contact' : 'probe' };
        }
      }
      if (!plan) return null;
      const ref = observation.observation_ref, exact = local.edges[edgeKey(at, plan.input)]?.evidence;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs, ...(exact ? [exact] : []), ...(repair && objection ? [objection.review.source,objection.review.after] : [])].filter(r => r !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const routeSupported = plan.condition === 'route';
      const facts = { routeSupported, eligibleProbe: !routeSupported, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = routeSupported ? 'P07' : 'P05';
      if (decision?.result !== strategy) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'test_contact_with_reactive_target', scope: ref.split(':revision:', 1)[0]!, subjects: ['tracked_moving_sprite'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_contact_with_tracked_sprite' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = verifyReactiveMotionId + ':' + need.id;
      const situation = plan.condition === 'contact' ? 'Test contact with the tracked sprite'
        : plan.condition === 'route' ? 'Reuse a measured movement of both sprites'
          : 'Test how the second sprite reacts to this move and update the route';
      const searched = selected?.first === plan ? selected : null;
      const legs = searched ? legsOf(searched.tail) : [];
      const series: NonNullable<Extract<Proposal, { plan: Plan }>['walk']> = [];
      const best = local.hypotheses[0]?.matches ?? 0;
      const forecasts = orders.length ? orders
        : local.hypotheses.filter(hypothesis => hypothesis.matches === best).map(hypothesis => hypothesis.order);
      const comparisons: (RetreatTrial | undefined)[] = [];
      const bound = Math.min(legs.length, remaining, maximumCommittedActions, 100 - local.count);
      for (let index = 0; index < bound; index++) {
        if (!projected || legs[index]!.plan.condition === 'contact') break;
        comparisons[index] = compareTrackedStarts(ref, local, projected, forecasts, legs, index, !repair && best >= 2);
        const leg = legs[index]!;
        const input = inputs.find(direction => direction[0] === leg.plan.input)!;
        const known = local.edges[edgeKey(leg.from, leg.plan.input)] || best >= 2;
        if (!known || projected.obstacles.some(site => same(site, leg.plan.target.actor))) break;
        const predicted = projectPursuit(projected, layout, input, forecasts[0]!);
        if (!predicted || predicted.peers.length !== 1 || !same(predicted.actor, leg.plan.target.actor)
          || !same(predicted.peers[0]!, leg.plan.target.peer) || forecasts.some(order => {
            const candidate = projectPursuit(projected!, layout, input, order);
            return !candidate || pursuitStateKey(candidate) !== pursuitStateKey(predicted);
          })) break;
        series.push({ from: leg.from, plan: leg.plan, predicted });
        projected = predicted;
      }
      plan = legs[0]?.plan ?? plan;
      const action = { action_ref: plan.input, data: {} };
      const walk = series.length > 1 ? series : undefined;
      const actions = walk?.map(step => ({ action_ref: step.plan.input, data: {} })) ?? [action];
      const tests = comparisons.slice(0, actions.length);
      const attribution = tests.some(t => t?.comparison.selected.distinguishes)
        ? phasePlan(family, ref, ref, [ref], actions, actions.map((_, i) => {
          const next = tests.slice(i).find(t => t?.comparison.selected.distinguishes);
          if (!next) return null;
          return { rules: ['C13'], phase: next === tests[i] ? 'intervention' : 'preparation',
            question: JSON.stringify(next.comparison.selected.tests) };
        })) : undefined;
      return {
        status: 'proposed', kind: family, at, plan, local, needId: need.id,
        ...(tests.some(Boolean) ? { comparisons: tests, testedObstacle: obstacle } : {}),
        ...(attribution ? { phasePlan: attribution } : {}),
        ...(walk ? { walk, obstacle } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: actions.map((action, index) => {
          const attempted = walk?.[index]?.plan ?? plan;
          const revision = index === 0 && local.reactionRevision?.observationRef === ref ? local.reactionRevision : undefined;
          return { action, expected_after: walk?.[index]?.predicted ?? plan.target,
            resolutionExplanation: { ...explainTrackedStep(walk?.[index]?.from ?? at, attempted, local, legs, index, revision),
              choice: reactiveApproachChoice({ kind: 'tracked', mechanism: searched ? 'search' : 'first_untested', verified: !!exact,
                contact: attempted.condition === 'contact', beforePeers: 1, afterPeers: 1,
                routeLength: legs.length ? legs.length - index : null, alternatives: forecasts.length, rejected: 0,
                held: false, projectedHeld: false, blocksRetreat: false, freeExits: null, occupiedExits: null,
                beforeDistance: null, afterDistance: null,
                previousEdge: local.edges[edgeKey(walk?.[index]?.from ?? at, attempted.input)]?.evidence ?? null,
                revision: revision?.observationRef ?? null, routeGoal: legs.at(-1)?.plan.condition === 'contact' ? 'contact' : legs.length ? 'probe' : null,
                visits: legs.length ? local.visits[pairKey(legs.at(-1)!.plan.target)] ?? 0 : null,
                rank: searched ? searched.selection : { criterion: 'first_untested', visitsHere: local.visits[pairKey(at)] ?? 0 },
                before: walk?.[index]?.from ?? at, projected: attempted.target,
                forecast: { hypotheses: local.hypotheses, calibratedOrders: orders, revision: revision?.facts ?? null },
                ...(comparisons[index] ? { retreat: comparisons[index] } : {}),
                ...(index===0 && repair && objection ? {objection} : {}), milestone: null,
                selectionScore: searched ? searched.selection.score : null,
                alternateScore: searched ? searched.selection.compared.filter(candidate => !same(candidate.target.actor, legs.at(-1)?.plan.target.actor ?? at.actor)
                  || !same(candidate.target.peer, legs.at(-1)?.plan.target.peer ?? at.peer))
                  .reduce<number | null>((best, candidate) => best === null || candidate.score < best ? candidate.score : best, null) : null }, evidence) } };
        }),
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Reach a sprite that reacts to movement', situation, evidence, agenda: [], mode,
          triggerCard: chooseLanding, actor: box(at.actor, layout.size), focus: box(at.peer, layout.size), landing: box(plan.target.peer, layout.size) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      if(proposal.sampled)return {admitted:index===0&&proposal.binding?.observation_ref===observation.observation_ref,reason:'reactive_approach_bound'};
      if (proposal.grip && index > 0) {
        const { local, legs } = proposal.grip;
        const actual = readGripState(packet.frame_rows, local.terrain, grip?.heldInk ?? local.heldInk);
        const admitted = proposal.binding?.level_epoch === observation.level_epoch
          && !!actual && gripStateMatches(actual.state, legs[index - 1]!.expected);
        return { admitted, reason: admitted ? 'gripped_pursuit_context_confirmed' : 'gripped_pursuit_context_changed' };
      }
      const previous = !proposal.crowd && !proposal.grip && proposal.walk?.[index - 1];
      const scene = previous && !proposal.crowd && !proposal.grip && proposal.obstacle !== undefined
        ? readPursuitState(packet.frame_rows, proposal.local.layout, proposal.obstacle) : null;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!previous && !!scene && proposal.binding?.level_epoch === observation.level_epoch
          && pursuitStateKey(scene) === pursuitStateKey(previous.predicted);
      return { admitted, reason: admitted ? 'tracked_pair_move_bound' : 'tracked_pair_context_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if(proposal.sampled){
        const t=proposal.sampled,observed=visualLayout(after,second),old=visualLayout(before,_first);
        const actor=observed[t.actor]?.some(p=>same(p.at,t.to))??false;
        const captured=(observed[t.peer]?.length??0)<(old[t.peer]?.length??0)&&same(t.to,t.target);
        const stationary=(old[t.peer]??[]).filter(p=>!same(p.at,t.target));
        const peer=(observed[t.peer]??[]).some(p=>!stationary.some(q=>same(p.at,q.at))&&t.peerOptions.some(q=>same(p.at,q)));
        return {matched:actor&&(captured||peer),seal_prefix:true,reason:captured?'reactive_contact_reduced_population':
          actor&&peer?'actor_and_reactive_reply_observed':'reactive_reply_requires_replanning'};
      }
      if (proposal.grip) {
        const { local, legs } = proposal.grip;
        const heldInk = index > 0 ? grip?.heldInk ?? local.heldInk : local.heldInk;
        const actual = readGripState(second, local.terrain, heldInk);
        const matched = before.state === after.state && !!actual && gripStateMatches(actual.state, legs[index]!.expected);
        return { matched, seal_prefix: !matched || index + 1 === proposal.actions.length,
          reason: matched ? 'gripped_pursuit_forecast_confirmed' : 'gripped_pursuit_response_diverged_replan' };
      }
      if (proposal.crowd) {
        const { local, obstacle, move } = proposal.crowd;
        const actual = readPursuitState(second, local.layout, obstacle);
        const matched = !!actual && pursuitStateKey(actual) === pursuitStateKey(move.expected);
        return { matched, seal_prefix: true, reason: matched ? 'pursuit_forecast_confirmed' : 'pursuit_response_diverged_replan' };
      }
      const step = proposal.walk?.[index];
      if (step && proposal.obstacle !== undefined) {
        const actual = readPursuitState(second, proposal.local.layout, proposal.obstacle);
        const matched = !!actual && pursuitStateKey(actual) === pursuitStateKey(step.predicted);
        return { matched, seal_prefix: !matched || index + 1 === proposal.actions.length,
          reason: matched ? 'pursuit_forecast_confirmed' : 'pursuit_response_diverged_replan' };
      }
      const actual = positions(geometricComponents(second), proposal.local.layout), expected = proposal.plan.target;
      const matched = !!actual && same(actual.actor, expected.actor) && same(actual.peer, expected.peer);
      return { matched, seal_prefix: true, reason: matched ? 'both_sprite_positions_confirmed' : 'sprite_response_diverged_replan' };
    },
    record(before, after, _action, first, second, proposal, index, frames) {
      observeResponse(before,after,_action,first,second);
      if(proposal.sampled){
        const t=proposal.sampled,k=[t.actor,t.peer,t.from,t.target,t.input].join('/');
        sampledResponse.attempts[k]=(sampledResponse.attempts[k]??0)+1;return {events:[]};
      }
      if (proposal.grip) {
        const { observed, legs } = proposal.grip, step = legs[index]!;
        const local = index > 0 && grip ? grip : proposal.grip.local;
        if (after.levels_completed > before.levels_completed && witness && !step.expected.peers.length) {
          const { actor, peer, obstacle } = local.terrain;
          witness = { ...witness, epoch: after.level_epoch, score: after.levels_completed, roles: { actor, peer, obstacle },
            refs: [...local.refs.slice(-4), after.observation_ref] };
        }
        if (after.levels_completed > before.levels_completed) {
          const proof = observeLastContact(legs[index - 1]?.expected ?? observed, step.expected, local.terrain.size, frames ?? [], rows => {
            const returned = readGripState(rows, local.terrain, local.heldInk);
            return !!returned && gripStateMatches(returned.state, step.expected);
          });
          if (proof) return proof;
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const actual = readGripState(second, local.terrain, local.heldInk);
        const matched = !!actual && gripStateMatches(actual.state, step.expected);
        const heldInk = actual?.heldInk ?? local.heldInk;
        grip = { ...local, ...(actual ? { at: actual.state } : {}), ...(heldInk === undefined ? {} : { heldInk }),
          plan: matched ? legs.slice(index + 1) : [], blocked: !actual,
          refs: [...local.refs.slice(-4), after.observation_ref],
          rejected: matched ? local.rejected : [...local.rejected.slice(-31), gripTrialKey(legs[index - 1]?.expected ?? observed, step.input)] };
        if (!actual) {
          const observed = 'SIC could not identify the positions of the pieces and the carried obstacle in this return. The forecast remains open.';
          return { events: [], resolutionFinding: { verdict: 'undecided', observed } };
        }
        const returned = describeGripReturn(actual.state, step, legs[index - 1]?.expected ?? observed);
        return { events: [], reviewEvidence: matched ? returned : `${returned} The arrangement differs from the forecast, so SIC checks for a new route.` };
      }
      if (proposal.crowd) {
        const { local, current, move, obstacle } = proposal.crowd;
        if (after.levels_completed > before.levels_completed && witness?.epoch === before.level_epoch
          && local.verified && move.expected.peers.length === 0) {
          witness = { ...witness, epoch: after.level_epoch, score: after.levels_completed,
            refs: [...local.refs.slice(-4), after.observation_ref] };
        }
        if (after.levels_completed > before.levels_completed) {
          const proof = observeLastContact(current, move.expected, local.layout.size, frames ?? [], rows => {
            const returned = readPursuitState(rows, local.layout, obstacle);
            return !!returned && pursuitStateKey(returned) === pursuitStateKey(move.expected);
          });
          if (proof) return proof;
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const actual = readPursuitState(second, local.layout, obstacle);
        const verified = !!actual && pursuitStateKey(actual) === pursuitStateKey(move.expected);
        const rejected = verified ? local.rejected : [...local.rejected.slice(-31), pursuitTrialKey(current, move.input)];
        const motion = verified && actual ? observedTargetMotion(current, actual, after.observation_ref) : undefined;
        pursuit = { ...local, verified, rejected, blocked: !actual, refs: [...local.refs.slice(-4), after.observation_ref],
          ...(motion ? { targetMotion: motion } : {}) };
        if (!actual) return { events: [], resolutionFinding: { verdict: 'undecided',
          observed: 'The return leaves the positions of the pieces and obstacles unresolved.' } };
        const displaced = actual.obstacles.filter(obstacle => !current.obstacles.some(site => same(site, obstacle)));
        const stones = displaced.length ? ` The displaced ${displaced.length === 1 ? 'obstacle is' : 'obstacles are'} at ${displaced.map(location).join(' and ')}.` : '';
        const returned = `The controlled piece is at ${location(actual.actor)}. The return shows ${countVisibleTargets(actual.peers)}.${stones}`;
        const proof = motion ? observedTrackedRegions(frames, second, [
          { label: 'Controlled piece at return', box: box(actual.actor, local.layout.size) },
          { label: 'Earlier target position', box: box(motion.from, local.layout.size) },
          { label: 'Observed target position', box: box(motion.to, local.layout.size) },
        ]) : undefined;
        return { events: [], reviewEvidence: verified ? returned
          : `${returned} The response differed from the forecast. SIC plans from the returned positions.`,
          ...(proof ? { resolutionAnimation: proof } : {}) };
      }
      const leg = proposal.walk?.[index], at = leg?.from ?? proposal.at, plan = leg?.plan ?? proposal.plan;
      const local = index > 0 ? memory ?? proposal.local : proposal.local;
      const direction = inputs.find(input => input[0] === plan.input)!;
      const trained = calibration?.epoch === local.epoch ? calibration : null;
      if (after.levels_completed > before.levels_completed && trained?.orders.length === 1 && trained.pushRef
        && same(shift(at.actor, direction, local.layout.pitch), at.peer)) {
        witness = { epoch: after.level_epoch, score: after.levels_completed, roles: trained.roles, order: trained.orders[0]!,
          refs: [...new Set([trained.pushRef, ...local.refs.slice(-2), after.observation_ref])] };
      }
      if (after.levels_completed > before.levels_completed && same(shift(at.actor, direction, local.layout.pitch), at.peer)) {
        const { size, actor } = local.layout;
        const mask: NativePoint[] = Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)]);
        const proof = observedPatternArrival(first, frames ?? [], { source: box(at.actor, size), destination: box(at.peer, size), mask, ink: actor });
        if (proof) return { events: [], resolutionCompletion: proof,
          reviewEvidence: 'The winning animation shows the controlled piece take the last tracked target’s tile.' };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      calibration = fitReactiveReturns(local, direction, first, second, after.observation_ref, trained);
      const k = edgeKey(at, plan.input), stateKey = pairKey(at);
      const actual = positions(geometricComponents(second), local.layout);
      const comparison = proposal.comparisons?.[index];
      const source = proposal.binding?.observation_ref;
      const verdict = comparison && proposal.testedObstacle !== undefined && typeof source === 'string'
        ? reviewRetreat(comparison, source, _action.action_ref,
          readPursuitState(first, local.layout, proposal.testedObstacle),
          readPursuitState(second, local.layout, proposal.testedObstacle)) : undefined;
      const objection = comparison && !index && source===before.observation_ref && proposal.testedObstacle!==undefined
        && plan.condition!=='contact' && trained?.orders.length===1 && calibration?.orders.length===1
        ? reviewRoute(comparison,{source,after:after.observation_ref,input:_action.action_ref,epoch:before.level_epoch},
          plan.target,readPursuitState(first,local.layout,proposal.testedObstacle),readPursuitState(second,local.layout,proposal.testedObstacle),trained.orders[0]!)
        : undefined;
      const trial = actual && !local.edges[k] && !same(at.actor, actual.actor) ? actual : null;
      const hypotheses = trial ? local.hypotheses.map(h => ({ ...h, matches: h.matches
        + Number(same(prediction(local.layout, trial.actor, at.peer, h.order), trial.peer)) })).sort((a, b) => b.matches - a.matches) : local.hypotheses;
      const actorMatched = !!actual && same(actual.actor, plan.target.actor);
      const predictionChanged = !!actual && (!actorMatched || !same(actual.peer, plan.target.peer));
      const reactions = actual && actorMatched && plan.condition === 'probe'
        ? leadingReactions(local, actual.actor, at.peer) : [];
      const alternative = actual && predictionChanged ? reactions.find(({ square }) => same(square, actual.peer)) : undefined;
      const reason = actual && predictionChanged && plan.condition !== 'contact'
        ? actorMatched
          ? `The route expected the target to ${reactionLabel(local.layout, at.peer, plan.target.peer).toLowerCase()}. The target was observed at ${location(actual.peer)}.${alternative
            ? ' This matched a competing forecast for the same command.' : ''}`
          : `The route expected the controlled piece at ${location(plan.target.actor)}. The piece was observed at ${location(actual.actor)}.`
        : '';
      memory = { ...local,
        ...(verdict ? { lastTest: { at: before.observation_ref, after: after.observation_ref, input: plan.input, verdict } } : {}),
        count: local.count + 1, visits: { ...local.visits, [stateKey]: (local.visits[stateKey] ?? 0) + 1 },
        refs: [...local.refs.slice(-4), after.observation_ref], hypotheses,
        reactionRevision: reason ? { observationRef: after.observation_ref, ...(objection ? {objection}:{}),
          explanation: `${reason} SIC searched again using the observed positions.`,
          facts: { predicted: plan.target, observed: actual!, actorMatched, competingOrders: alternative?.orders ?? 0 } } : null,
        edges: actual ? { ...local.edges, [k]: { ...actual, evidence: after.observation_ref } } : local.edges };
      if (!actual) return { events: [] };
      const describe = (label: string, from: NativePoint, to: NativePoint) => same(from, to)
        ? `${label} stayed at ${location(to)}.` : `${label} moved from ${location(from)} to ${location(to)}.`;
      const effect = reason && alternative
        ? `The route expected the target to ${reactionLabel(local.layout, at.peer, plan.target.peer).toLowerCase()}. ${alternative.orders === 1 ? 'One other direction order predicted' : `${alternative.orders} other direction orders predicted`} the observed reply.${trial
          ? ' This observation improves their scores. SIC plans again from the observed positions.' : ''}`
        : reason || (reactions.length > 1 ? 'This reply supports the forecast used by the route. The other proposed replies did not occur in this test.' : '');
      const observed = [describe('The controlled piece', at.actor, actual.actor), describe('The target', at.peer, actual.peer), effect].filter(Boolean).join(' ');
      const { size } = local.layout;
      const bounds = reason && encloseReturnRegions(box(at.actor, size), [at.peer, plan.target.actor, plan.target.peer, actual.actor, actual.peer].map(site => box(site, size)));
      const animation = bounds && observedCompletionFrame(frames ?? [], bounds, frame => {
        const returned = positions(geometricComponents(frame), local.layout);
        return !!returned && same(returned.actor, actual.actor) && same(returned.peer, actual.peer);
      });
      return { events: [], reviewEvidence: observed, ...(reason || reactions.length > 1 ? {
        resolutionFinding: { verdict: predictionChanged ? 'refuted' : 'supported', observed },
      } : {}), ...(animation ? { resolutionAnimation: { ...animation, comparison: 'tracked_sites', focus: [
        { label: 'Predicted landing', box: box(actorMatched ? plan.target.peer : plan.target.actor, size) },
        { label: 'Observed landing', box: box(actorMatched ? actual.peer : actual.actor, size) },
      ] } } : {}) };
    },
    observePublicOutcome:observeResponse,
    state: () => ({ memory, calibration, witness, pursuit, grip,...(sampledResponse.epoch>=0?{sampledResponse}:{}) }),
    restore(value: NativeRecord) {
      memory = structuredClone(value.memory as Memory | null);
      calibration = structuredClone((value.calibration as Calibration | null | undefined) ?? null);
      witness = structuredClone((value.witness as PursuitWitness | null | undefined) ?? null);
      pursuit = structuredClone((value.pursuit as PursuitMemory | null | undefined) ?? null);
      grip = structuredClone((value.grip as GripMemory | null | undefined) ?? null);
      sampledResponse=structuredClone(value.sampledResponse as typeof sampledResponse??freshResponse(-1));
    },
  };
}

// Read-only access for auditing a captured forecast. No solver state or search.
export { layoutFor as readReactionLayout, positions as readReactionPositions, prediction as predictReaction };
