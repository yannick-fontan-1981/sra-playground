import { explainPushRoute } from './push-access-clarity.ts';
import { pushAccessChoice } from './choice-transport-rationales.ts';
import type { NativeBox, NativeCommand, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { firstSceneChange, observedCompletionFrame } from './completion-evidence.ts';
import { observedPushBody, observedPushGate, type CoverageLearning, type CoverageTransfer } from './observed-coverage.ts';
import { readTravelCell, readTravelGrid, rebindTravelControls, type ObservedTravel } from './observed-travel-frontier.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { boardPixelLocation, observedCommandLabel } from './public-command-label.ts';

type Cell = string;
type Move = { command: NativeCommand; delta: NativePoint };
type Pose = { actor: Cell; bodies: Cell[]; supports: Cell[] };
type Step = { command: NativeCommand; after: Pose; pushed: boolean };
type GateProof = { passage: Cell; blockedBy: NativeCommand; stance: Cell };
type Field = { goal: Cell; ground: Cell[]; water: Cell[]; marks: Cell[]; gates: Cell[] };
export type PushAccessBinding = { field: Field; supports: Cell[]; continuation?: { from: Pose; steps: Step[] } };

export type PushAccessKnowledge = {
  wall?: { ink: number; ref: string };
  push?: { body: string; chain: boolean; ref: string };
  conversion?: { water: string; support: string; ref: string; crossingRef?: string };
  supportSites?: Cell[];
  pressure?: { mark: string; closed: string; open: string; ref: string };
  contradicted?: true;
};

export type PushAccessMemory = {
  controls: Pick<ObservedTravel, 'grid' | 'moves'>;
  roles: PushAccessKnowledge;
};

export type PushAccessPlan = {
  start: Pose;
  steps: Step[];
  goal: Cell;
  template: string;
  field: Field;
  evidence: string[];
  selection: { commands: number; firstPush: number; basis: 'regular' | 'support_guided' | 'retained'; initialWalkingAccess?: boolean };
  plannedSupport?: Cell;
  supportProof?: { ref: string; crossingRef: string };
  projectedContact?: { stance: Cell; step: Step };
  blocked?: GateProof;
  guidedRoute?: Step[];
};

const point = (cell: Cell) => cell.split(',').map(Number) as [number, number];
const plus = (cell: Cell, [dx, dy]: NativePoint): Cell => {
  const [x, y] = point(cell);
  return `${x + dx},${y + dy}`;
};
const stamp = (pixels: readonly number[]) => pixels.join(',');

export function pushAccessBox(cell: Cell, pitch: number): NativeBox {
  const [x, y] = point(cell);
  return [x, y, x + pitch - 1, y + pitch - 1];
}

export function observePushAccess(previous: PushAccessKnowledge | undefined, travel: ObservedTravel | undefined,
  returned: ObservedTravel | undefined, before: NativeRows, after: NativeRows, command: NativeCommand, ref: string,
  coverage?: CoverageLearning) {
  if (!travel?.actor || !returned?.actor || travel.grid.ink !== returned.grid.ink || previous?.contradicted) return previous;
  const move = returned.moves[command.action_ref];
  if (!move) return previous;
  const target = plus(travel.actor, move.delta);
  let next = previous;
  if (!previous?.wall && travel.actor === returned.actor) {
    const pixels = readTravelCell(before, travel.grid, point(target));
    const ink = pixels[0];
    if (ink !== undefined && ink !== travel.grid.floor && pixels.every(value => value === ink)
      && stamp(readTravelCell(after, travel.grid, point(target))) === stamp(pixels)) {
      next = { ...next, wall: { ink, ref } };
    }
  }
  const conversion = next?.conversion;
  if (conversion && !conversion.crossingRef && returned.actor === target
    && (next?.supportSites?.includes(target) || stamp(readTravelCell(before, travel.grid, point(target))) === conversion.support)) {
    next = { ...next, conversion: { ...conversion, crossingRef: ref } };
  }
  if ((!next?.push || !next.push.chain || !next.conversion) && returned.actor === target) {
    const tile = readTravelCell(before, travel.grid, point(target));
    if (new Set(tile).size < 2) return next;
    const pushed = observedPushBody(next?.push?.body, travel, move.delta, before, after);
    if (pushed) {
      if (!next?.push || !next.push.chain && pushed.chain) next = { ...next, push: { body: pushed.body, chain: pushed.chain, ref } };
      if (pushed.conversion) {
        const { site, water, support } = pushed.conversion;
        const known = next?.conversion;
        if (!known || known.water === water && known.support === support) {
          next = { ...next, conversion: known ?? { water, support, ref },
            supportSites: [...new Set([...(next?.supportSites ?? []), site])] };
        }
      }
    }
  }
  const pressure = !next?.pressure && coverage?.layout ? observedPushGate(coverage, travel, before, after) : undefined;
  if (pressure) next = { ...next, pressure: { ...pressure, ref } };
  return next;
}

function enclosedBoundary(travel: ObservedTravel, rows: NativeRows, ref: string) {
  const { phase: [left, top], pitch, floor } = travel.grid;
  const right = left + Math.floor(((rows[0]?.length ?? 0) - left - pitch) / pitch) * pitch;
  const bottom = top + Math.floor((rows.length - top - pitch) / pitch) * pitch;
  const ink = rows[top]?.[left];
  if (ink === undefined || ink === floor || right <= left || bottom <= top) return;
  for (const [cell, pixels] of readTravelGrid(rows, travel.grid).cells) {
    const [x, y] = point(cell);
    if ((x === left || x === right || y === top || y === bottom) && pixels.some(value => value !== ink)) return;
  }
  return { ink, ref };
}

export function rememberPushAccess(knowledge: PushAccessKnowledge | undefined, travel: ObservedTravel | undefined,
  sample?: { rows: NativeRows; ref: string }): PushAccessMemory | undefined {
  if (!knowledge?.push || knowledge.contradicted || !travel || Object.keys(travel.moves).length !== 4) return;
  const wall = sample && enclosedBoundary(travel, sample.rows, sample.ref) || knowledge.wall;
  if (!wall || knowledge.conversion?.water.split(',').every(ink => Number(ink) === wall.ink)) return;
  // Store only the interface and reusable roles. Every new scene binds its own positions.
  const { annotatedMarks: _marks, actorFooting: _footing, ...grid } = travel.grid;
  const { supportSites: _sites, ...roles } = knowledge;
  return { controls: { grid, moves: travel.moves }, roles: { ...roles, wall } };
}

export function rebindPushAccess(memory: PushAccessMemory | undefined, rows: NativeRows, inputs: readonly string[]) {
  if (!memory) return;
  const { roles, controls } = memory;
  const actorFooting = roles.conversion?.crossingRef ? roles.conversion.support.split(',').map(Number) : undefined;
  const grid = actorFooting ? { ...controls.grid, actorFooting } : controls.grid;
  const travel = rebindTravelControls({ ...controls, grid }, rows, inputs);
  return travel ? { travel, roles } : undefined;
}

function readScene(knowledge: PushAccessKnowledge, travel: ObservedTravel, rows: NativeRows,
  template: string, binding?: PushAccessBinding) {
  const { cells, pieces, onFooting } = readTravelGrid(rows, travel.grid);
  const actor = pieces.length === 1 ? pieces[0] : undefined;
  if (!actor || !knowledge.push || !knowledge.wall) return;
  let goal = binding?.field.goal;
  if (!goal) {
    const matches = [...cells].filter(([, pixels]) => stamp(pixels) === template);
    if (matches.length !== 1) return;
    goal = matches[0]![0];
  }
  const bodyPixels = knowledge.push.body.split(',').map(Number), floor = travel.grid.floor;
  const overlay = (pixels: readonly number[], pattern: string) => {
    const accents = new Set(pattern.split(',').map(Number).filter(ink => ink !== floor));
    const center = Math.floor(pixels.length / 2);
    return pixels[center] === bodyPixels[center] && pixels.filter((value, i) => value === bodyPixels[i]).length * 2 > pixels.length
      && pixels.every((value, i) => value === bodyPixels[i] || accents.has(value));
  };
  const ground: Cell[] = [], bodies: Cell[] = [], water: Cell[] = [], supports: Cell[] = [], marks: Cell[] = [], gates: Cell[] = [];
  const visibleGates: boolean[] = [];
  const pressure = knowledge.pressure, conversion = knowledge.conversion?.crossingRef ? knowledge.conversion : undefined;
  for (const [cell, pixels] of cells) {
    const signature = stamp(pixels);
    const body = signature === knowledge.push.body || cell === goal && overlay(pixels, template)
      || !!pressure && !!binding?.field.marks.includes(cell) && overlay(pixels, pressure.mark);
    const occupied = cell === actor || body;
    if (body) bodies.push(cell);
    if (conversion && (signature === conversion.water || signature === conversion.support || onFooting.has(cell)
      || occupied && binding?.field.water.includes(cell))) {
      water.push(cell);
      if (signature === conversion.support || onFooting.has(cell) || occupied && binding?.supports.includes(cell)) supports.push(cell);
    } else if (pressure && (signature === pressure.mark || occupied && binding?.field.marks.includes(cell))) {
      marks.push(cell);
    } else if (pressure && (signature === pressure.closed || signature === pressure.open || occupied && binding?.field.gates.includes(cell))) {
      gates.push(cell);
      if (!occupied) visibleGates.push(signature === pressure.open);
    } else if (!(occupied || cell === goal && signature === template || pixels.every(value => value === floor))) {
      if (pixels.every(value => value === knowledge.wall!.ink)) continue;
      return;
    }
    ground.push(cell);
  }
  const field: Field = { goal, ground: ground.sort(), water: water.sort(), marks: marks.sort(), gates: gates.sort() };
  if (!ground.includes(goal) || Boolean(marks.length) !== Boolean(gates.length)) return;
  const held = marks.every(mark => bodies.includes(mark));
  const heldIncludingActor = marks.every(mark => mark === actor || bodies.includes(mark));
  // Standing briefly on a mark may also open a gate. Routes rely only on retained weight.
  if (visibleGates.some(open => open ? !heldIncludingActor : held)) return;
  if (binding && (field.goal !== binding.field.goal
    || (['ground', 'water', 'marks', 'gates'] as const).some(role => field[role].join(';') !== binding.field[role].join(';')))) return;
  return { pose: { actor, bodies: bodies.sort(), supports: supports.sort() }, field };
}

type Edge = { command: NativeCommand; cell: Cell; beyond: Cell };
type Graph = ReadonlyMap<Cell, readonly Edge[]>;
type Walk = { previous?: Cell; command?: NativeCommand; depth: number; order: number };
type PushStance = { stance: Cell; edge: Edge; order: number };
type Model = { graph: Graph; stances: ReadonlyMap<Cell, readonly PushStance[]>; water: ReadonlySet<Cell>;
  gates: ReadonlySet<Cell>; marks: Cell[]; chain: boolean };

function occupancy(model: Model, pose: Pose) {
  const bodies = new Set(pose.bodies), supports = new Set(pose.supports);
  const gateOpen = model.marks.every(mark => bodies.has(mark));
  const enter = (cell: Cell) => (gateOpen || !model.gates.has(cell)) && (!model.water.has(cell) || supports.has(cell));
  return { bodies, supports, enter };
}

function reachable(graph: Graph, origin: Cell, blocked: ReadonlySet<Cell>, enter?: (cell: Cell) => boolean): Map<Cell, Walk> {
  const visited = new Map<Cell, Walk>([[origin, { depth: 0, order: 0 }]]);
  for (const [from, walk] of visited) for (const edge of graph.get(from) ?? []) {
    if (!blocked.has(edge.cell) && !visited.has(edge.cell) && (!enter || enter(edge.cell))) {
      visited.set(edge.cell, { previous: from, command: edge.command, depth: walk.depth + 1, order: visited.size });
    }
  }
  return visited;
}

function approach(cells: ReadonlyMap<Cell, Walk>, pose: Pose, target: Cell): Step[] {
  const result: Step[] = [];
  for (let actor = target; cells.get(actor)?.previous !== undefined;) {
    const { previous, command } = cells.get(actor)!;
    result.push({ command: command!, after: { ...pose, actor }, pushed: false });
    actor = previous!;
  }
  return result.reverse();
}

function pushes(model: Model, pose: Pose, positions: ReadonlyMap<Cell, Walk>, local: ReturnType<typeof occupancy>) {
  const result: { stance: Cell; landing: Cell; step: Step; visit: number; order: number }[] = [];
  for (const body of pose.bodies) {
    if (!local.enter(body)) continue;
    for (const { stance, edge, order } of model.stances.get(body) ?? []) {
      const walk = positions.get(stance);
      if (!walk) continue;
      let landing: Cell | undefined = edge.beyond;
      if (model.chain) {
        while (landing !== undefined && local.bodies.has(landing)) {
          landing = model.graph.get(landing)?.find(next => next.command.action_ref === edge.command.action_ref)?.cell;
        }
      }
      if (landing === undefined || local.bodies.has(landing) || !model.graph.has(landing)) continue;
      const sink = model.water.has(landing) && !local.supports.has(landing);
      if (!sink && !local.enter(landing)) continue;
      const displaced = pose.bodies.filter(cell => cell !== body);
      if (!sink) displaced.push(landing);
      if (displaced.length < model.marks.length) continue;
      const occupiedGate = model.gates.has(body) || displaced.some(cell => model.gates.has(cell));
      if (occupiedGate && !model.marks.every(mark => displaced.includes(mark))) continue;
      const supports = sink ? pose.supports.concat(landing).sort() : pose.supports;
      result.push({ stance, landing, visit: walk.order, order, step: { command: edge.command,
        after: { actor: body, bodies: displaced.sort(), supports }, pushed: true } });
    }
  }
  // Preserve the walk traversal order, including command ties within a stance.
  return result.sort((a, b) => a.visit - b.visit || a.order - b.order);
}

function distances(graph: Graph, goal: Cell) {
  const distance = new Map<Cell, number>([[goal, 0]]);
  for (const [cell, depth] of distance) for (const edge of graph.get(cell) ?? []) {
    if (!distance.has(edge.cell)) distance.set(edge.cell, depth + 1);
  }
  return distance;
}

function weightedDistances(graph: Graph, goal: Cell, cost: (to: Cell, stance: Cell) => number) {
  const distance = new Map<Cell, number>([[goal, 0]]);
  const nextStep = new Map<Cell, { to: Cell; stance: Cell }>();
  const buckets: Cell[][] = [[goal]];
  for (let rank = 0; rank < buckets.length; rank++) for (const to of buckets[rank] ?? []) {
    if (distance.get(to) !== rank) continue;
    for (const { cell: from, beyond: stance } of graph.get(to) ?? []) {
      const next = rank + cost(to, stance);
      if (next >= (distance.get(from) ?? Infinity)) continue;
      distance.set(from, next);
      nextStep.set(from, { to, stance });
      (buckets[next] ??= []).push(from);
    }
  }
  return { distance, nextStep };
}

function pressureAssignment(distances: ReadonlyMap<Cell, number>[], bodies: Cell[]) {
  const options = distances.map(distance => bodies.flatMap(body => {
    const cost = distance.get(body);
    return cost === undefined ? [] : [{ body, cost }];
  }).sort((a, b) => a.cost - b.cost));
  const owners = new Map<Cell, number>();
  function assign(mark: number, visited: Set<Cell>): boolean {
    for (const { body } of options[mark]!) {
      if (visited.has(body)) continue;
      visited.add(body);
      const owner = owners.get(body);
      if (owner !== undefined && !assign(owner, visited)) continue;
      owners.set(body, mark);
      return true;
    }
    return false;
  }
  const targets = options.map((_, index) => index).sort((a, b) => options[a]!.length - options[b]!.length);
  return targets.every(mark => assign(mark, new Set())) ? owners : null;
}

function supportGuidance(model: Model, goal: Cell) {
  type CostTable = ReturnType<typeof weightedDistances>;
  const tables = new Map<string, { pressure: CostTable[]; exit: CostTable; supplies: Map<Cell, CostTable> }>();
  return (pose: Pose) => {
    const key = pose.supports.join(';');
    const supports = new Set(pose.supports);
    const missing = (cell: Cell) => Number(model.water.has(cell) && !supports.has(cell));
    let table = tables.get(key);
    if (!table) {
      const pressure = model.marks.map(mark => weightedDistances(model.graph, mark, (to, stance) =>
        model.graph.has(stance) ? 1 + 12 * (missing(stance) + missing(to)) : Infinity));
      const exit = weightedDistances(model.graph, goal, to => 1 + 12 * missing(to));
      table = { pressure, exit, supplies: new Map() };
      if (tables.size >= 256) tables.delete(tables.keys().next().value!);
      tables.set(key, table);
    }
    const uncovered = model.marks.filter(mark => !pose.bodies.includes(mark)).length;
    const assignment = pressureAssignment(table.pressure.map(path => path.distance), pose.bodies);
    if (!assignment) return Infinity;
    const demands = new Set<Cell>();
    function trace(path: CostTable, origin: Cell, pushing: boolean) {
      for (let step = path.nextStep.get(origin); step; step = path.nextStep.get(step.to)) {
        if (missing(step.to)) demands.add(step.to);
        if (pushing && missing(step.stance)) demands.add(step.stance);
      }
      return path.distance.get(origin) ?? Infinity;
    }
    const exit = trace(table.exit, pose.actor, false);
    let pressure = 0;
    for (const [body, mark] of assignment) pressure += trace(table.pressure[mark]!, body, true);
    const supplyDistances = [...demands].map(target => {
      let supply = table.supplies.get(target);
      if (!supply) {
        supply = weightedDistances(model.graph, target, (to, stance) =>
          model.graph.has(stance) ? 1 + 12 * (missing(stance) + (to === target ? 0 : missing(to))) : Infinity);
        table.supplies.set(target, supply);
      }
      return supply.distance;
    });
    const spare = pose.bodies.filter(body => !assignment.has(body));
    const delivery = pressureAssignment(supplyDistances, spare);
    const deliveryCost = delivery ? [...delivery].reduce((cost, [body, target]) => cost + supplyDistances[target]!.get(body)!, 0)
      : 80 + 20 * demands.size;
    return 4 * pressure + 8 * deliveryCost + 15 * demands.size + 10 * uncovered + (uncovered ? 1 : 4) * exit;
  };
}

function search(model: Model, start: Pose, goal: Cell, limit: number, actionLimit: number, guidance?: (pose: Pose) => number) {
  const distance = distances(model.graph, goal);
  const pressure = model.marks.map(mark => ({ mark, distance: distances(model.graph, mark) }));
  let initialWalkingAccess: boolean | undefined;
  type Candidate = { pose: Pose; route: Step[] };
  const queue = new Map<number, { candidates: (Candidate | null)[]; next: number }>();
  let queuedRank = Infinity;
  const bestQueuedLength = new Map<string, number>();
  const poseKey = (pose: Pose) => `${pose.bodies.join(';')}|${pose.supports.join(';')}|${pose.actor}`;
  function enqueue(pose: Pose, length: number, route: () => Step[]) {
    const estimate = distance.get(pose.actor);
    if (estimate === undefined || length + estimate > actionLimit) return;
    const key = poseKey(pose);
    // The same exact position and arrangement reached in fewer actions has identical successors.
    if ((bestQueuedLength.get(key) ?? Infinity) <= length) return;
    const uncovered = pressure.filter(({ mark }) => !pose.bodies.includes(mark));
    const rank = length + (guidance ? guidance(pose) : uncovered.length
      ? 15 * uncovered.length + 5 * uncovered.reduce((sum, mark) =>
          sum + Math.min(20, ...pose.bodies.map(body => mark.distance.get(body) ?? 20)), 0) - 4 * pose.supports.length
      : 3 * estimate);
    if (!Number.isFinite(rank)) return;
    bestQueuedLength.set(key, length);
    const candidate = { pose, route: route() };
    const bucket = queue.get(rank);
    if (bucket) bucket.candidates.push(candidate);
    else queue.set(rank, { candidates: [candidate], next: 0 });
    queuedRank = Math.min(queuedRank, rank);
  }
  enqueue(start, 0, () => []);
  const best = new Map<string, number>();
  while (queue.size) {
    if (!queue.has(queuedRank)) queuedRank = Math.min(...queue.keys());
    const bucket = queue.get(queuedRank)!;
    const { pose, route } = bucket.candidates[bucket.next]!;
    bucket.candidates[bucket.next++] = null;
    if (bucket.next === bucket.candidates.length) queue.delete(queuedRank);
    const local = occupancy(model, pose);
    const positions = reachable(model.graph, pose.actor, local.bodies, local.enter);
    if (!route.length) initialWalkingAccess = positions.has(goal);
    let origin = pose.actor;
    if (actionLimit === Infinity || model.water.size) for (const cell of positions.keys()) {
      if (cell < origin) origin = cell;
    }
    const key = `${pose.bodies.join(';')}|${pose.supports.join(';')}|${origin}`;
    if ((best.get(key) ?? Infinity) <= route.length) continue;
    if (best.size >= limit) return { exhausted: false, initialWalkingAccess };
    best.set(key, actionLimit === Infinity ? 0 : route.length);
    if (positions.has(goal)) {
      const complete = route.concat(approach(positions, pose, goal));
      if (complete.length <= actionLimit) return { exhausted: false, route: complete, initialWalkingAccess };
    }
    for (const { stance, step } of pushes(model, pose, positions, local)) {
      enqueue(step.after, route.length + positions.get(stance)!.depth + 1,
        () => route.concat(approach(positions, pose, stance), step));
    }
  }
  return { exhausted: true, initialWalkingAccess };
}

export function choosePushAccess(knowledge: PushAccessKnowledge | undefined, transfer: CoverageTransfer | undefined,
  travel: ObservedTravel | undefined, rows: NativeRows, inputs: readonly NativeCommand[], remaining: number,
  binding?: PushAccessBinding): PushAccessPlan | undefined {
  if (!knowledge?.push || !knowledge.wall || knowledge.contradicted || !travel || transfer?.motion !== 'push' || inputs.length !== 4) return;
  const moves = inputs.flatMap(command => {
    const measured = travel.moves[command.action_ref];
    return measured ? [{ command, delta: measured.delta }] : [];
  });
  if (moves.length !== 4 || new Set(moves.map(move => move.delta.join(','))).size !== 4) return;
  const scene = readScene(knowledge, travel, rows, transfer.exitPattern, binding);
  if (!scene) return;
  const { pose, field } = scene;
  const { ground, goal } = field;
  const floor = new Set(ground);
  const graph: Graph = new Map(ground.map(cell => [cell, moves.flatMap(({ command, delta }: Move) => {
    const neighbor = plus(cell, delta);
    return floor.has(neighbor) ? [{ command, cell: neighbor, beyond: plus(neighbor, delta) }] : [];
  })]));
  const stances = new Map<Cell, PushStance[]>();
  for (const [stance, edges] of graph) for (const [order, edge] of edges.entries()) {
    const incoming = stances.get(edge.cell);
    const choice = { stance, edge, order };
    if (incoming) incoming.push(choice);
    else stances.set(edge.cell, [choice]);
  }
  const model: Model = { graph, stances, water: new Set(field.water), gates: new Set(field.gates), marks: field.marks, chain: knowledge.push.chain };
  const continuation = binding?.continuation;
  const resumed = continuation && continuation.steps.length <= remaining && samePose(continuation.from, pose);
  const standard = resumed ? undefined : search(model, pose, goal, field.water.length ? 8000 : 3000, remaining);
  // Spare bodies offer more combinations of footholds. Budget those combinations before probing the live board.
  const supportBudget = 8000 * Math.min(3, Math.max(1, pose.bodies.length - field.marks.length));
  const guidedRoute = resumed ? continuation.steps : standard && !standard.route && !standard.exhausted && field.water.length
    ? search(model, pose, goal, supportBudget, remaining, supportGuidance(model, goal)).route : undefined;
  const route = standard?.route ?? guidedRoute;
  if (!route?.length) return;
  let blocked: GateProof | undefined;
  if (!field.water.length && !field.gates.length) {
    // For a stable corridor, prove a closure by exhausting the reachable push states of its successor.
    const local = occupancy(model, pose), positions = reachable(graph, pose.actor, local.bodies);
    for (const { stance, landing, step } of pushes(model, pose, positions, local)) {
      if (landing === goal || (graph.get(landing)?.length ?? 0) !== 2
        || reachable(graph, pose.actor, new Set([landing])).has(goal)) continue;
      if (!search(model, step.after, goal, 64, Infinity).exhausted) continue;
      blocked = { passage: landing, blockedBy: step.command, stance };
      break;
    }
  }
  const firstPush = route.findIndex(step => step.pushed);
  let end = firstPush < 0 ? route.length : firstPush + 1;
  while (route[end]?.pushed && route[end]!.command.action_ref === route[firstPush]?.command.action_ref) end++;
  const steps = route.slice(0, Math.min(end, remaining, maximumCommittedActions));
  const plannedSupport = route.find(step => step.after.supports.length > pose.supports.length)
    ?.after.supports.find(cell => !pose.supports.includes(cell));
  return { start: pose, steps, goal, template: transfer.exitPattern, field, ...(blocked ? { blocked } : {}),
    selection: { commands: route.length, firstPush, basis: resumed ? 'retained' : standard?.route ? 'regular' : 'support_guided', ...(standard?.initialWalkingAccess !== undefined ? { initialWalkingAccess: standard.initialWalkingAccess } : {}) },
    ...(firstPush > 0 ? { projectedContact: { stance: route[firstPush - 1]!.after.actor, step: route[firstPush]! } } : {}),
    ...(plannedSupport ? { plannedSupport } : {}),
    // Keep the roles of the two existing witnesses for the explanation.
    // The flat evidence list also contains walk, gate and transfer references.
    ...(plannedSupport && knowledge.conversion?.crossingRef && knowledge.conversion.water !== knowledge.conversion.support
      ? { supportProof: { ref: knowledge.conversion.ref, crossingRef: knowledge.conversion.crossingRef } } : {}),
    ...(guidedRoute ? { guidedRoute } : {}),
    evidence: [transfer.ref, knowledge.push.ref, knowledge.wall.ref, ...moves.map(move => travel.moves[move.command.action_ref]!.ref),
      ...(field.water.length && knowledge.conversion?.crossingRef ? [knowledge.conversion.ref, knowledge.conversion.crossingRef] : []),
      ...(field.gates.length && knowledge.pressure ? [knowledge.pressure.ref] : [])] };
}

function samePose(actual: Pose, expected: Pose) {
  return actual.actor === expected.actor && actual.bodies.join(';') === expected.bodies.join(';')
    && actual.supports.join(';') === expected.supports.join(';');
}

/** Keep a projected suffix only from a step whose return has matched the public board. */
export function pushAccessBindingAfter(plan: PushAccessPlan, index: number): PushAccessBinding {
  const from = plan.steps[index]!.after;
  const steps = plan.guidedRoute?.slice(index + 1);
  return { field: plan.field, supports: from.supports, ...(steps?.length ? { continuation: { from, steps } } : {}) };
}

export function matchesPushAccess(knowledge: PushAccessKnowledge, travel: ObservedTravel, rows: NativeRows, plan: PushAccessPlan, expected: Pose) {
  const scene = readScene(knowledge, travel, rows, plan.template, { field: plan.field, supports: expected.supports });
  return !!scene && samePose(scene.pose, expected);
}

/** Decode both boards with the roles bound at selection. The forecast can
 * locate an occluded tile but cannot establish a new foothold or an opening. */
export function measurePushAccessReturn(plan: PushAccessPlan & { roles: PushAccessKnowledge; travel: ObservedTravel },
  index: number, beforeRef: string, afterRef: string, first: NativeRows, second: NativeRows) {
  const { field, roles, travel, template } = plan;
  const { before, step, newSupport } = pushStep(plan, index);
  const binding = { field, supports: before.supports };
  const left = readScene(roles, travel, first, template, binding);
  const right = readScene(roles, travel, second, template, binding);
  if (!left || !right || !samePose(left.pose, before) || !samePose(right.pose, step.after)) return;
  const delta = travel.moves[step.command.action_ref]?.delta;
  if (!delta || plus(left.pose.actor, delta) !== right.pose.actor) return;
  const sample = (rows: NativeRows, cell: Cell) => stamp(readTravelCell(rows, travel.grid, point(cell)));
  const crossing = roles.conversion, pressure = roles.pressure;
  if (newSupport && (!crossing?.crossingRef || sample(first, newSupport) !== crossing.water
    || sample(second, newSupport) !== crossing.support)) return;
  const gates = field.gates.map(at => ({ at, before: sample(first, at), after: sample(second, at) }));
  return { schema: 'sic.push-access.return.v1', family: 'sic_public_input_exploration', beforeRef, afterRef,
    before: left.pose, after: right.pose, delta, marks: field.marks, gates,
    ...(newSupport && crossing ? { foothold: { at: newSupport, water: crossing.water, support: crossing.support,
      ref: crossing.ref, crossingRef: crossing.crossingRef } } : {}),
    ...(pressure && gates.length ? { pressure } : {}) };
}

function pushStep(plan: PushAccessPlan, index: number) {
  const before = plan.steps[index - 1]?.after ?? plan.start;
  const step = plan.steps[index]!;
  return { before, step,
    newSupport: step.after.supports.find(cell => !before.supports.includes(cell)),
    newBody: step.after.bodies.find(cell => !before.bodies.includes(cell)),
    newMark: plan.field.marks.find(cell => step.after.bodies.includes(cell) && !before.bodies.includes(cell)),
  };
}

export function explainPushAccessStep(plan: PushAccessPlan, index: number, evidence: readonly string[] = plan.evidence) {
  const { step, newSupport, newMark } = pushStep(plan, index);
  const { firstPush, commands, basis } = plan.selection;
  const pushAhead = firstPush > index;
  const pushCommand = pushAhead ? plan.steps[firstPush]?.command.action_ref : undefined;
  const nextPush = pushCommand ? observedCommandLabel(pushCommand) : undefined;
  const movesToPush = firstPush - index;
  const reachesGoal = step.after.actor === plan.goal;
  const landing = boardPixelLocation(...point(step.after.actor)), destination = boardPixelLocation(...point(plan.goal));
  const purpose = reachesGoal ? 'Reach the previously witnessed destination'
    : newSupport ? 'Create a foothold on the planned route'
    : newMark ? 'Leave a movable piece on a pressure mark'
    : step.pushed ? 'Move a piece to keep the route usable'
    : pushAhead ? 'Reach the side needed for the next push'
    : 'Follow the clear route to the previously witnessed destination';
  const why = reachesGoal && step.pushed ? 'A movable piece occupies the destination. The measured push can move it aside and let the controlled piece enter that square.'
    : newSupport ? 'Earlier trials showed that a pushed piece can change this surface into a square that supports movement. The chosen route uses that effect.'
    : newMark ? 'The route needs the barrier to stay open while the controlled piece moves away. A movable piece can keep this pressure mark occupied.'
    : step.pushed ? `SIC uses the displacement measured from this side to reposition the movable piece. The route has ${plan.steps.length - index - 1} projected moves after this push.`
    : pushAhead ? `The planned push uses ${nextPush ?? 'the measured direction'}. The controlled piece needs ${movesToPush} more ${movesToPush === 1 ? 'move' : 'moves'} to reach the side opposite the displacement.`
    : reachesGoal ? `Walk onto the matching destination at ${destination}. No other piece needs to move.`
      : `The next clear square is at ${landing}, on the walking route to the matching destination at ${destination}. This step leaves the movable pieces in place.`;
  const rejected = plan.blocked && observedCommandLabel(plan.blocked.blockedBy.action_ref);
  const routeBasis = rejected ? `${rejected} from another stance would leave a piece in a narrow passage. The model finds no route from that arrangement.`
    : basis === 'retained' ? 'The preceding return matched, so SIC can continue the projected route.'
    : basis === 'support_guided' ? 'The first search found no route within the command budget. The next search prioritized using spare pieces as footholds.'
    : firstPush < 0 ? 'SIC can reach it in ' + commands + (commands === 1 ? ' measured move.' : ' measured moves.')
    : 'The planner found a feasible route of ' + commands + ' commands using the measured walks and pushes.';
  return { purpose, why: why + (index === 0 ? ' ' + routeBasis : ''),
    choice: explainPushRoute(pushAccessChoice(plan, index, { newSupport, newMark }, evidence), plan, index),
    expected: newSupport ? 'Check that the contacted piece creates the predicted foothold and the controlled piece advances.'
      : newMark ? 'Check that the piece remains on the pressure mark and look for the barrier’s response.'
      : step.pushed ? 'Check both the controlled piece’s advance and the displacement of the contacted piece or group.'
      : `Check that the controlled piece reaches ${landing} and the movable pieces stay put.`,
  };
}

export function observedPushAccessStep(plan: PushAccessPlan, index: number, roles: PushAccessKnowledge, travel: ObservedTravel,
  first: NativeRows, next: NativeRows) {
  const { step, newSupport, newBody, newMark } = pushStep(plan, index);
  const pressure = roles.pressure;
  const opened = pressure ? plan.field.gates.filter(cell => stamp(readTravelCell(first, travel.grid, point(cell))) === pressure.closed
    && stamp(readTravelCell(next, travel.grid, point(cell))) === pressure.open) : [];
  const effect = newSupport ? 'The contacted piece created a foothold where the route predicted it.'
    : newMark ? 'The movable piece came to rest on the pressure mark.'
    : step.pushed ? 'The movable pieces shifted to the predicted arrangement.'
    : `The controlled piece reached ${boardPixelLocation(...point(step.after.actor))} and the movable pieces stayed put.`;
  const arrival = !step.pushed && step.after.actor === plan.goal ? ' The square matches the destination learned on a previous level.' : '';
  const affected = newSupport ?? newMark ?? (opened.length ? newBody : undefined);
  const alternativePassage = index === 0 ? plan.blocked?.passage : undefined;
  return { observed: effect + (opened.length === 1 ? ' The barrier opened.' : opened.length > 1 ? ' ' + opened.length + ' barriers opened.' : '') + arrival,
    visualSites: [...opened, ...(affected ? [affected] : []), ...(alternativePassage ? [alternativePassage] : [])] };
}

export function observePushAccessCompletion(plan: PushAccessPlan, index: number, roles: PushAccessKnowledge,
  travel: ObservedTravel, before: NativeRows, frames: readonly NativeRows[]) {
  const { before: origin, step } = pushStep(plan, index);
  if (origin.actor === plan.goal || step.after.actor !== plan.goal) return undefined;
  const bounds = encloseReturnRegions(pushAccessBox(origin.actor, travel.grid.pitch), [pushAccessBox(plan.goal, travel.grid.pitch)]);
  const boundary = firstSceneChange(before, frames);
  const resolutionCompletion = observedCompletionFrame(boundary < 0 ? frames : frames.slice(0, boundary), bounds,
    frame => matchesPushAccess(roles, travel, frame, plan, step.after));
  return resolutionCompletion ? { resolutionCompletion,
    reviewEvidence: 'The animation shows the controlled piece reach the square matching the destination seen at an earlier completion.' } : undefined;
}

export function observePushAccessAnimation(plan: PushAccessPlan, index: number, roles: PushAccessKnowledge,
  travel: ObservedTravel, before: NativeRows, after: NativeRows, frames: readonly NativeRows[]) {
  const { observed, visualSites } = observedPushAccessStep(plan, index, roles, travel, before, after);
  if (!visualSites.length) return undefined;
  const { before: start, step } = pushStep(plan, index);
  const bounds = encloseReturnRegions(pushAccessBox(start.actor, travel.grid.pitch),
    [step.after.actor, ...visualSites].map(cell => pushAccessBox(cell, travel.grid.pitch)));
  const [left, top, right, bottom] = bounds;
  const witness = observedCompletionFrame(frames, bounds, frame => {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (frame[y]?.[x] !== after[y]?.[x]) return false;
    }
    return true;
  });
  return witness?.frameIndex == null ? undefined : { reviewEvidence: observed, resolutionAnimation: { frameIndex: witness.frameIndex, bounds } };
}
