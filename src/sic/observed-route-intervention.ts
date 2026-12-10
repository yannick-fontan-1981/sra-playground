import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { outlineSameBox } from '../logos-engine/v6-outline-geometry.ts';
import type { NativeBox, NativeCommand, NativeCompletionWitness, NativeFamily, NativeObservation, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { observedRouteChoiceRationale, type RouteChoiceFacts, type RouteObservationFacts } from './choice-observed-route-rationale.ts';

export const observedRouteInterventionId = 'sic_intervene_on_observed_route';

export type RouteInterventionWitness = {
  epoch: number; score: number; actor: number; carrier: number; wall: number; pitch: number; refs: string[]; routeVerified?: boolean;
  rivalCount?: number;
};

export type RouteCompletionReview = (before: NativeObservation, after: NativeObservation, rows: NativeRows,
  frames: readonly NativeRows[]) => { resolutionCompletion: NativeCompletionWitness; reviewEvidence: string } | undefined;

type Grid = { bounds: NativeBox; pitch: number; width: number; height: number; floor: number; inset: number; frame: number };
type Rival = { id: string; color: number; cell: number; cue: number | null };
type Scene = { actor: number; carrier: number; exit: number; cue: number | null; walls: number[]; rails: number[];
  rivals: Rival[] };
type Shelter = { phase: 'meet' | 'hold' | 'exit'; cell: number }
  | { phase: 'release' | 'seal'; cell: number; opening: number };
type ApproachProtection = { cage: { cell: number; rival: Rival } | null };
type Memory = { epoch: number; grid: Grid; cells: Pick<Scene, 'walls' | 'rails' | 'exit'> & Partial<Pick<Scene, 'carrier' | 'rivals'>>;
  visited: number[]; intercept: string | null; caged: string[]; refs: string[]; count: number;
  lastMatched?: boolean | null;
  forecast?: boolean; opening?: number; shield?: { cell: number; rivalId: string };
  rivalCount?: number; shelter?: Shelter | null; approach?: ApproachProtection | null };
type ShelterAction = 'meet' | 'hold' | 'prepare' | 'release' | 'seal' | 'escort';
type Intervention = 'contain' | 'divert' | 'open' | 'accompany' | 'shield' | ShelterAction
  | 'reach_interceptor' | 'cage_interceptor' | 'clear_interceptor';
type RouteBasis = { kind: 'heading' } | { kind: 'entrance'; lead: number; approach: number };
type Choice = { kind: Intervention; target: number; action: string; actor: number; carrier: number | null;
  toggle: boolean; rival: Scene['rivals'][number] | null; basis?: RouteBasis };
type Proposal = NativeProposal & { memory: Memory; scene: Scene; choice: Choice; route?: Choice[]; needId: string };

const directions = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;
const localCommand = 'ACTION5';
const column = (grid: Grid, cell: number) => cell % grid.width;
const row = (grid: Grid, cell: number) => Math.floor(cell / grid.width);
const fieldLocation = (grid: Grid, cell: number) => `row ${row(grid, cell) + 1}, column ${column(grid, cell) + 1}`;
const distance = (grid: Grid, a: number, b: number) => Math.abs(column(grid, a) - column(grid, b)) + Math.abs(row(grid, a) - row(grid, b));
const inside = (grid: Grid, at: number) => column(grid, at) > 0 && column(grid, at) < grid.width - 1
  && row(grid, at) > 0 && row(grid, at) < grid.height - 1;

function neighbors(grid: Grid, at: number) {
  const x = column(grid, at), y = row(grid, at);
  return directions.flatMap(([action, dx, dy]) => {
    const nx = x + dx, ny = y + dy;
    return nx < 0 || nx >= grid.width || ny < 0 || ny >= grid.height ? [] : [{ action, cell: ny * grid.width + nx }];
  });
}

function cellBox(grid: Grid, at: number): NativeBox {
  const x = grid.bounds[0] + 1 + column(grid, at) * grid.pitch, y = grid.bounds[1] + 1 + row(grid, at) * grid.pitch;
  return [x, y, x + grid.pitch - 1, y + grid.pitch - 1];
}

function mostCommon(counts: Map<number, number>): number | null {
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

function matchCells(grid: Grid, from: readonly number[], to: readonly number[], cost = (a: number, b: number) => distance(grid, a, b)) {
  const pairs = from.flatMap(a => to.map(b => ({ a, b, cost: cost(a, b) }))).sort((a, b) => a.cost - b.cost);
  const found = new Map<number, number>(), used = new Set<number>();
  for (const { a, b } of pairs) {
    if (found.has(a) || used.has(b)) continue;
    found.set(a, b);
    used.add(b);
  }
  return found;
}

function trackRivals(grid: Grid, color: number, cells: number[], cues: number[], previous: Rival[], walls: Set<number>): Rival[] {
  const old = previous.filter(rival => rival.color === color), byCell = new Map(old.map(rival => [rival.cell, rival]));
  const linked = matchCells(grid, cells, old.map(rival => rival.cell), (current, last) =>
    current === last ? 0 : byCell.get(last)?.cue === current ? 1 : 2 + distance(grid, current, last));
  const intentions = cells.length === 1 && cues.length
    ? new Map([[cells[0]!, cues.at(-1)!]]) : matchCells(grid, cells.filter(cell => !walls.has(cell)), cues);
  const used = new Set(old.map(rival => rival.id));
  return cells.map(cell => {
    let id = byCell.get(linked.get(cell) ?? -1)?.id;
    if (!id) {
      const stem = cells.length === 1 ? String(color) : `${color}:${cell}`;
      id = stem;
      for (let occurrence = 2; used.has(id); occurrence++) id = `${stem}:${occurrence}`;
      used.add(id);
    }
    return { id, color, cell, cue: intentions.get(cell) ?? null };
  });
}

function gridOn(rows: NativeRows, { actor, carrier, wall, pitch }: RouteInterventionWitness): Grid | null {
  const fits: Grid[] = [];
  for (const part of geometricComponents(rows)) {
    const [l, t, r, b] = part.bbox, width = (r - l - 1) / pitch, height = (b - t - 1) / pitch;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 3 || width * height > 256
      || part.area !== 2 * (r - l + b - t) || !outlineSameBox(rows, part.bbox, part.color)) continue;
    const grid = { bounds: part.bbox, pitch, width, height, floor: -1, inset: -1, frame: part.color };
    const rims = new Map<number, number>(), centers = new Map<number, number>();
    let controlled = 0, destinations = 0;
    for (let at = 0; at < width * height; at++) {
      const box = cellBox(grid, at), [x, y] = box, rim = rows[y]![x]!, inner = rows[y + 1]![x + 1]!;
      if (rim === actor && outlineSameBox(rows, box, actor)) controlled++;
      if (rim === carrier && outlineSameBox(rows, box, carrier)) destinations++;
      if ([actor, carrier, wall, part.color].includes(rim) || rows[y + 1]![x] !== rim || rows[y]![x + 1] !== rim) continue;
      rims.set(rim, (rims.get(rim) ?? 0) + 1);
      if (inner !== rim && rows[y + 2]![x + 2] === inner) centers.set(inner, (centers.get(inner) ?? 0) + 1);
    }
    const floor = mostCommon(rims), inset = mostCommon(centers);
    if (controlled === 1 && destinations === 1 && floor !== null && inset !== null && (centers.get(inset) ?? 0) >= 3) {
      fits.push({ ...grid, floor, inset });
    }
  }
  return fits.length === 1 ? fits[0]! : null;
}

const sameGrid = (first: Grid, second: Grid) => first.bounds.every((value, index) => value === second.bounds[index])
  && (['pitch', 'width', 'height', 'floor', 'inset', 'frame'] as const).every(key => first[key] === second[key]);

function project(rows: NativeRows, grid: Grid, roles: RouteInterventionWitness, prior: Memory['cells'], allowCueOverlap = false,
  requireUniqueCue = false): Scene | null {
  const walls = new Set<number>(), rails = new Set(prior.rails), oldWalls = new Set(prior.walls);
  const bodies = new Map<number, number[]>(), markers = new Map<number, number[]>();
  const terrain = new Set([roles.wall, roles.actor, grid.floor, grid.inset, grid.frame]);
  let actor = -1, exit = prior.exit;
  for (let cell = 0; cell < grid.width * grid.height; cell++) {
    const box = cellBox(grid, cell), [x, y] = box, rim = rows[y]![x]!;
    const control = rim === roles.actor && outlineSameBox(rows, box, roles.actor);
    if (control) actor = cell;
    if (rim === roles.carrier && rows[y]![x + 1] === rim && rows[y + 1]![x] === rim) exit = cell;
    const inner: number[] = [], sprite: number[] = [];
    for (let dy = 1; dy < grid.pitch; dy++) for (let dx = 1; dx < grid.pitch; dx++) {
      const value = rows[y + dy]![x + dx]!;
      sprite.push(value);
      if (dy < grid.pitch - 1 && dx < grid.pitch - 1) inner.push(value);
    }
    const covered = control && inner.every(pixel => !terrain.has(pixel) || pixel === roles.actor);
    if ((rim === roles.wall && rows[y]![x + 1] === rim && rows[y + 1]![x] === rim)
      || (control && inner.includes(roles.wall)) || (covered && oldWalls.has(cell))) walls.add(cell);
    if (inner.includes(grid.inset)) rails.add(cell);
    const pixels = control ? inner : sprite;
    const counts = new Map<number, number>();
    for (const value of pixels) if (!terrain.has(value)) counts.set(value, (counts.get(value) ?? 0) + 1);
    const color = mostCommon(counts);
    const rivalMark = rows[y + grid.pitch - 2]![x + grid.pitch - 2]!;
    const overlappingCue = allowCueOverlap && control && color === roles.carrier && rivalMark !== color && !terrain.has(rivalMark);
    if (color !== null && counts.get(color)! >= pixels.length - Number(!control || overlappingCue)
      && !(cell === exit && color !== roles.carrier)) {
      bodies.set(color, [...(bodies.get(color) ?? []), cell]);
    }
    const carrierMark = rows[y + 1]![x + 1]!;
    if (carrierMark === roles.carrier && !bodies.get(roles.carrier)?.includes(cell)) markers.set(roles.carrier, [...(markers.get(roles.carrier) ?? []), cell]);
    if (rivalMark !== roles.carrier && !terrain.has(rivalMark) && !bodies.get(rivalMark)?.includes(cell)) {
      markers.set(rivalMark, [...(markers.get(rivalMark) ?? []), cell]);
    }
  }
  const carrier = bodies.get(roles.carrier);
  if (actor < 0 || exit < 0 || carrier?.length !== 1 || bodies.size < 2
    || requireUniqueCue && (markers.get(roles.carrier)?.length ?? 0) > 1) return null;
  rails.add(exit);
  return { actor, exit, carrier: carrier[0]!, cue: markers.get(roles.carrier)?.at(-1) ?? null, walls: [...walls], rails: [...rails],
    rivals: [...bodies].flatMap(([color, cells]) => color === roles.carrier ? []
      : trackRivals(grid, color, cells, markers.get(color) ?? [], prior.rivals ?? [], walls)) };
}

function measuredRouteScene(rows: NativeRows, grid: Grid, roles: RouteInterventionWitness, prior: Memory['cells']): Scene | null {
  const measured = gridOn(rows, roles);
  return measured && sameGrid(measured, grid) ? project(rows, grid, roles, prior, false, true) : null;
}

function openingThreatened(scene: Scene, grid: Grid, target: number): boolean {
  const passage = new Set([target, ...neighbors(grid, target).map(step => step.cell)]);
  return scene.rivals.some(rival => !scene.walls.includes(rival.cell)
    && (passage.has(rival.cell) || rival.cue !== null && passage.has(rival.cue)));
}

function openingPreparation(scene: Scene, memory: Memory, choice: Choice, inputs: readonly NativeCommand[], remaining: number): Choice[] | null {
  const limit = Math.min(remaining, maximumCommittedActions, 64 - memory.count);
  if (limit < 2 || choice.kind !== 'open' || choice.toggle || scene.cue !== null || memory.shelter
    || memory.opening !== undefined || !scene.walls.includes(choice.target)
    || openingThreatened(scene, memory.grid, choice.target)
    || distance(memory.grid, scene.carrier, choice.target) !== 1) return null;
  const route: Choice[] = [{ ...choice, carrier: scene.carrier }];
  let at = choice.actor;
  while (at !== choice.target && route.length < limit) {
    const step = neighbors(memory.grid, at).find(candidate => distance(memory.grid, candidate.cell, choice.target)
      < distance(memory.grid, at, choice.target));
    if (!step || !inputs.some(input => input.action_ref === step.action)) break;
    route.push({ ...choice, actor: step.cell, action: step.action, carrier: scene.carrier });
    at = step.cell;
  }
  if (at === choice.target && route.length < limit && inputs.some(input => input.action_ref === localCommand)) {
    route.push({ ...choice, actor: at, action: localCommand, toggle: true, carrier: null });
  }
  return route.length > 1 ? route : null;
}

const openingStillWaiting = (proposal: Proposal, scene: Scene | null, actor: number) => !!scene
  && scene.actor === actor && scene.carrier === proposal.scene.carrier && scene.cue === null
  && scene.walls.includes(proposal.choice.target) && !openingThreatened(scene, proposal.memory.grid, proposal.choice.target);

const corridorWeights = { step: 1, wall: 3.5, offRail: 0.4, occupiedWall: 8, revisited: 0.25 } as const;

function shortCorridor(grid: Grid, scene: Scene, visited: readonly number[]): number[] {
  const best = new Map([[scene.carrier, 0]]), queue = [{ at: scene.carrier, cost: 0, path: [scene.carrier] }];
  const walls = new Set(scene.walls), rails = new Set(scene.rails), past = new Set(visited);
  const occupied = new Set(scene.rivals.map(rival => rival.cell));
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost);
    const current = queue.pop()!;
    if (current.cost !== best.get(current.at)) continue;
    if (current.at === scene.exit) return current.path;
    for (const { cell } of neighbors(grid, current.at)) {
      if (!inside(grid, cell)) continue;
      const cost = current.cost + corridorWeights.step + (walls.has(cell) ? corridorWeights.wall : 0) + (rails.has(cell) ? 0 : corridorWeights.offRail)
        + (walls.has(cell) && occupied.has(cell) ? corridorWeights.occupiedWall : 0) + (past.has(cell) ? corridorWeights.revisited : 0);
      if (cost >= (best.get(cell) ?? Infinity)) continue;
      best.set(cell, cost);
      queue.push({ at: cell, cost, path: [...current.path, cell] });
    }
  }
  return [];
}

function entranceOptions(scene: Scene, grid: Grid, path: number[]) {
  const pathSet = new Set(path), walls = new Set(scene.walls);
  const horizon = Math.max(grid.width, grid.height);
  return scene.rivals.flatMap(rival => {
    if (walls.has(rival.cell) || pathSet.has(rival.cell)) return [];
    const distances = new Map([[rival.cell, 0]]), queue = [rival.cell];
    for (const cell of queue) for (const { cell: step } of neighbors(grid, cell)) {
      if (!inside(grid, step) || walls.has(step) || distances.has(step) || pathSet.has(step)) continue;
      distances.set(step, distances.get(cell)! + 1);
      queue.push(step);
    }
    return path.flatMap((entry, time) => {
      if (time < 3 || time > horizon) return [];
      return neighbors(grid, entry).flatMap(({ cell }) => {
        if (pathSet.has(cell) || walls.has(cell) || !distances.has(cell)) return [];
        const actorDistance = distance(grid, scene.actor, cell), rivalDistance = distances.get(cell)!;
        // Compare geometric travel times as a forecast. The next public
        // return can show that either mobile took a different route.
        const lead = time - rivalDistance - 1;
        if (actorDistance + 1 > time || lead <= 0) return [];
        return [{ cell, actorDistance, lead, rival }];
      });
    });
  }).sort((a, b) => b.lead - a.lead || a.actorDistance - b.actorDistance);
}

function selectIntervention(scene: Scene, memory: Memory): Pick<Choice, 'kind' | 'target' | 'rival' | 'basis'> | null {
  const { grid, visited, caged } = memory, path = shortCorridor(grid, scene, visited);
  if (path.length < 2) return null;
  const shield = memory.shield;
  if (memory.forecast && shield && !scene.walls.includes(shield.cell) && !path.includes(shield.cell)) {
    const rival = scene.rivals.find(candidate => candidate.id === shield.rivalId);
    if (rival) return { kind: 'shield', target: shield.cell, rival };
  }
  if (memory.forecast && memory.opening !== undefined && !shield) {
    const option = entranceOptions(scene, grid, path)[0];
    if (option) return { kind: 'shield', target: option.cell, rival: option.rival,
      basis: { kind: 'entrance', lead: option.lead, approach: option.actorDistance } };
  }
  // Follow an announced local corridor before diverting to a separate threat.
  if (memory.forecast && memory.opening === undefined && scene.carrier !== scene.exit) {
    const former = [...visited].reverse().find(at => at !== scene.carrier);
    const heading = scene.cue ?? (former === undefined ? null : 2 * scene.carrier - former);
    if (heading !== null && distance(grid, heading, scene.carrier) === 1) {
      const stride = heading - scene.carrier;
      let continuation: number | undefined;
      let at = scene.carrier;
      for (let step = 0; step < 3; step++) {
        const next = neighbors(grid, at).find(candidate => candidate.cell === at + stride)?.cell;
        if (next === undefined || !inside(grid, next) || scene.rivals.some(rival => rival.cell === next)) break;
        if (scene.walls.includes(next)) {
          continuation = next;
          break;
        }
        at = next;
      }
      if (continuation !== undefined && !path.slice(1, 3).some(at => scene.rivals.some(rival => rival.cue === at))) {
        return { kind: 'open', target: continuation, rival: null, basis: { kind: 'heading' } };
      }
    }
  }
  const free = scene.rivals.filter(rival => !scene.walls.includes(rival.cell));
  const candidate = free.find(rival => rival.id === memory.intercept) ?? free.map(rival => ({
    rival, index: path.findIndex(cell => cell === rival.cell || cell === rival.cue),
  })).filter(({ rival, index }) => index > 0 && index <= Math.max(2, Math.ceil(path.length / 2)) && !caged.includes(rival.id))
    .sort((a, b) => a.index - b.index)[0]?.rival;
  if (candidate) {
    const { cell, cue } = candidate;
    const target = cue !== null && scene.actor !== cell && distance(grid, scene.actor, cue) <= distance(grid, scene.actor, cell) ? cue : cell;
    return { kind: 'contain', target, rival: candidate };
  }
  const opening = path.findIndex((at, index) => index > 0 && scene.walls.includes(at));
  if (opening > 0) {
    const wall = path[opening]!;
    const accessible = (at: number) => !scene.walls.includes(at) && !path.includes(at) && !visited.includes(at);
    const branch = path.slice(Math.max(0, opening - 2), opening).flatMap(at => neighbors(grid, at).map(step => step.cell))
      .filter(at => accessible(at) && (scene.rails.includes(at) || neighbors(grid, at).some(step => accessible(step.cell)))
        && distance(grid, scene.actor, at) <= distance(grid, scene.actor, wall))
      .sort((a, b) => distance(grid, scene.actor, a) - distance(grid, scene.actor, b))[0];
    if (branch !== undefined) return { kind: 'divert', target: branch, rival: null };
    return { kind: 'open', target: wall, rival: null };
  }
  const next = neighbors(grid, scene.actor).filter(({ cell }) => cell !== scene.cue && cell !== scene.carrier)
    .sort((a, b) => distance(grid, a.cell, scene.exit) - distance(grid, b.cell, scene.exit))[0];
  return next ? { kind: 'accompany', target: next.cell, rival: null } : null;
}

function forecastCarrier(grid: Grid, scene: Scene): number[] {
  if (scene.cue === null) return [scene.carrier];
  const path = [scene.carrier, scene.cue], rails = new Set(scene.rails);
  const denied = new Set([...path, ...scene.walls, ...scene.rivals.map(rival => rival.cell)]);
  while (path.length <= Math.max(grid.width, grid.height)) {
    const current = path.at(-1)!, straight = current + (current - path.at(-2)!);
    const next = neighbors(grid, current).map(step => step.cell).filter(cell => inside(grid, cell) && !denied.has(cell))
      .sort((a, b) => Number(b === straight) - Number(a === straight) || Number(rails.has(b)) - Number(rails.has(a))
        || distance(grid, a, scene.exit) - distance(grid, b, scene.exit))[0];
    if (next === undefined) break;
    path.push(next);
    denied.add(next);
  }
  return path;
}

function releaseOpeningOptions(grid: Grid, scene: Scene, visited: readonly number[]) {
  const walls = new Set(scene.walls), threats = scene.rivals.flatMap(rival =>
    rival.cue === null ? [rival.cell] : [rival.cell, rival.cue]);
  const options = neighbors(grid, scene.carrier).filter(({ cell }) => inside(grid, cell) && walls.has(cell));
  const paths = options.flatMap(({ cell: opening }) => {
    const denied = new Set([scene.carrier, ...visited, ...threats, ...scene.walls.filter(cell => cell !== opening)]);
    if (denied.has(opening)) return [];
    const queue = [{ cell: opening, length: 1 }];
    denied.add(opening);
    for (const step of queue) {
      if (step.cell === scene.exit) return [{ opening, length: step.length }];
      for (const { cell } of neighbors(grid, step.cell)) {
        if (!inside(grid, cell) || denied.has(cell)) continue;
        denied.add(cell);
        queue.push({ cell, length: step.length + 1 });
      }
    }
    return [];
  });
  return paths.sort((a, b) => a.length - b.length || distance(grid, scene.actor, a.opening) - distance(grid, scene.actor, b.opening))
    .map(path => ({ ...path, cursorDistance: distance(grid, scene.actor, path.opening) }));
}

function releaseOpening(grid: Grid, scene: Scene, visited: readonly number[]): number | undefined {
  return releaseOpeningOptions(grid, scene, visited)[0]?.opening;
}

function shelterChoice(scene: Scene, memory: Memory): Choice | null {
  const { grid, shelter } = memory;
  const go = (kind: ShelterAction, target: number, allowToggle: boolean, rival: Rival | null = null): Choice | null => {
    const toggle = allowToggle && scene.actor === target;
    const step = neighbors(grid, scene.actor).find(({ cell }) => distance(grid, cell, target) < distance(grid, scene.actor, target));
    if (!toggle && !step) return null;
    const holding = (toggle && kind === 'hold') || kind === 'prepare' || (kind === 'release' && !toggle);
    return { kind, target, actor: toggle ? scene.actor : step!.cell, action: toggle ? localCommand : step!.action,
      carrier: holding ? scene.carrier : scene.cue, toggle, rival };
  };
  if (shelter?.phase === 'exit') return go('escort', scene.actor === scene.exit ? scene.carrier : scene.exit, false);
  if (shelter?.phase === 'seal') return go('seal', shelter.cell, scene.carrier !== shelter.cell);
  if (shelter?.phase === 'release') return go('release', shelter.cell, scene.cue === shelter.opening);
  if (shelter?.phase === 'hold') {
    const opening = releaseOpening(grid, scene, memory.visited);
    return opening === undefined ? null : go('prepare', opening, true);
  }
  const converging = scene.rivals.find(rival => rival.cue === scene.carrier);
  if (scene.actor === scene.carrier && scene.cue !== null && converging && !scene.walls.includes(scene.carrier)
    && releaseOpening(grid, scene, memory.visited) !== undefined) return go('hold', scene.carrier, true, converging);
  if (shelter?.phase === 'meet' && scene.cue === shelter.cell && distance(grid, scene.actor, shelter.cell) === 1) {
    return go('meet', shelter.cell, false);
  }
  const rivalStride = Math.max(1, ...scene.rivals.map(rival => rival.cue === null ? 0 : distance(grid, rival.cell, rival.cue)),
    ...scene.rivals.map(rival => distance(grid, rival.cell, memory.cells.rivals?.find(previous => previous.id === rival.id)?.cell ?? rival.cell)));
  const meeting = forecastCarrier(grid, scene).find((cell, turns) => turns > 0 && distance(grid, scene.actor, cell) <= turns
    && scene.rivals.some(rival => rival.cue === null ? distance(grid, rival.cell, cell) <= turns * rivalStride
      : distance(grid, rival.cue, cell) <= (turns - 1) * rivalStride));
  const target = meeting ?? shelter?.cell;
  return target === undefined ? null : go('meet', target, false);
}

function protectApproach(scene: Scene, memory: Memory): Choice | null {
  const { grid } = memory;
  const cage = memory.approach?.cage;
  if (cage?.cell === scene.actor) return { kind: 'clear_interceptor', target: cage.cell, action: localCommand,
    actor: scene.actor, carrier: scene.cue, toggle: true, rival: cage.rival };

  const rail = new Set(scene.rails.filter(cell => !scene.walls.includes(cell)));
  const approach = new Map([[scene.exit, 0]]), queue = [scene.exit];
  for (const cell of queue) for (const step of neighbors(grid, cell)) {
    if (!rail.has(step.cell) || approach.has(step.cell)) continue;
    approach.set(step.cell, approach.get(cell)! + 1);
    queue.push(step.cell);
  }
  if (approach.size < 2) return null;
  const threat = scene.rivals.flatMap(rival => {
    if (scene.walls.includes(rival.cell)) return [];
    const target = approach.has(rival.cell) ? rival.cell : rival.cue;
    return target === null || target === scene.exit || !approach.has(target) ? [] : [{ target, rival }];
  }).sort((a, b) => approach.get(a.target)! - approach.get(b.target)!
    || distance(grid, a.target, scene.actor) - distance(grid, b.target, scene.actor))[0];
  if (threat?.rival.cell === scene.actor && scene.actor !== scene.carrier && scene.actor !== scene.cue) {
    return { kind: 'cage_interceptor', target: scene.actor, action: localCommand,
      actor: scene.actor, carrier: scene.cue, toggle: true, rival: threat.rival };
  }
  const target = threat?.target ?? scene.exit;
  const steps = neighbors(grid, scene.actor);
  const step = scene.actor === target
    ? steps.find(candidate => candidate.cell !== scene.carrier && candidate.cell !== scene.cue)
    : steps.find(candidate => distance(grid, candidate.cell, target) < distance(grid, scene.actor, target));
  if (!step || (!threat && (scene.cue === null || scene.cue === scene.carrier))) return null;
  return { kind: threat ? 'reach_interceptor' : 'escort', target, action: step.action, actor: step.cell,
    carrier: scene.cue, toggle: false, rival: threat?.rival ?? null };
}

function selectChoice(scene: Scene, memory: Memory): Choice | null {
  const instruction = selectIntervention(scene, memory);
  if (!instruction) return null;
  const { target, kind, rival } = instruction, atTarget = target === scene.actor;
  const step = neighbors(memory.grid, scene.actor).find(({ cell }) => distance(memory.grid, cell, target) < distance(memory.grid, scene.actor, target));
  const toggle = atTarget && (kind !== 'contain' || rival?.cell === target);
  if (!toggle && !step) return null;
  const closing = toggle && kind !== 'open', cue = scene.cue;
  const carrier = cue === null ? null : closing && (target === cue || target === scene.carrier) ? scene.carrier : cue;
  return { ...instruction, action: toggle ? localCommand : step!.action, actor: toggle ? scene.actor : step!.cell, carrier, toggle };
}

function expectedCells(proposal: Proposal): Memory['cells'] {
  const { scene, choice } = proposal, walls = new Set(scene.walls);
  if (choice.toggle && opensWall(choice.kind)) walls.delete(choice.target);
  else if (choice.toggle) walls.add(choice.target);
  return { walls: [...walls], rails: scene.rails, exit: scene.exit, rivals: scene.rivals };
}

const opensWall = (kind: Intervention) => kind === 'open' || kind === 'prepare' || kind === 'release' || kind === 'clear_interceptor';

function verifyIntervention(proposal: Proposal, next: Scene | null, rows: NativeRows, wall: number): boolean | null {
  const { memory, choice } = proposal;
  if (!next || next.actor !== choice.actor || (choice.carrier !== null && next.carrier !== choice.carrier)) return false;
  if (choice.kind === 'prepare' && memory.shelter?.phase === 'hold' && !next.walls.includes(memory.shelter.cell)) return false;
  if (!choice.toggle) return true;
  if (choice.kind === 'cage_interceptor') {
    const held = next.rivals.some(rival => rival.cell === choice.target && rival.color === choice.rival?.color && rival.cue === null);
    return held && next.walls.includes(choice.target) ? null : false;
  }
  if (choice.kind === 'clear_interceptor') {
    return !next.walls.includes(choice.target) && next.rivals.length === proposal.scene.rivals.length - 1
      && !next.rivals.some(rival => rival.cell === choice.target && rival.color === choice.rival?.color);
  }
  if (choice.kind === 'contain') {
    const rival = next.rivals.find(value => value.id === choice.rival?.id);
    return !rival || rival.cell !== choice.target ? false : choice.rival?.cue !== null ? true : null;
  }
  if (choice.kind === 'hold') return next.rivals.some(rival => rival.cell === choice.target) ? false : null;
  const [x, y] = cellBox(memory.grid, choice.target);
  const patch = rows.slice(y + 1, y + memory.grid.pitch - 1).flatMap(line => line.slice(x + 1, x + memory.grid.pitch - 1));
  return patch.some(pixel => pixel === wall) !== opensWall(choice.kind);
}

const purposes = {
  contain: 'Keep an interfering mobile out of the approach',
  divert: 'Close a rail branch that leads away from the destination',
  open: 'Open the blocked continuation toward the matching outline',
  accompany: 'Let the announced move proceed and check the next position',
  shield: 'Close a side passage before a rival can reach the projected corridor',
  meet: 'Reach the marked body before a rival can intercept it',
  hold: 'Keep the marked body in place and block the announced interception',
  prepare: 'Open a continuation that avoids the earlier route and the visible rivals',
  release: 'Release the marked body when it announces the new passage',
  seal: 'Close the passage behind the marked body after it moves through',
  escort: 'Follow the marked body toward its matching outline and check each announced move',
  reach_interceptor: 'Reach a visible rival entering the rail connected to the destination',
  cage_interceptor: 'Contain the rival before it can intercept the marked body on the destination rail',
  clear_interceptor: 'Reopen the destination rail and check that the contained rival is gone',
};

function routeMotive(scene: Scene, memory: Memory, choice: Choice) {
  const { grid } = memory;
  switch (choice.kind) {
    case 'contain': {
      if (choice.toggle) return 'The cursor now shares a square with the interfering piece. Closing this square tests whether that piece can be held out of the route.';
      const rival = choice.rival, continuing = rival?.id === memory.intercept;
      const conflict = rival && !continuing ? shortCorridor(grid, scene, memory.visited)
        .find((site, index) => index > 0 && (site === rival.cell || site === rival.cue)) : undefined;
      const cue = scene.cue !== null
        ? `The mark at ${fieldLocation(grid, scene.cue)} indicates the next position of the piece headed for the outline. ` : '';
      const competing = continuing ? 'SIC continues the interception of the same rival.'
        : conflict !== undefined && rival ? `${cue}The rival’s ${conflict === rival.cell ? 'current square' : 'next-position mark'} at ${fieldLocation(grid, conflict)} is the first conflict on the near part of that route.`
        : 'The projected route puts a rival close enough to intercept.';
      const point = choice.rival?.cue === choice.target
        ? `Its announced square at ${fieldLocation(grid, choice.target)} is as close to the cursor as the rival or closer.`
        : choice.rival?.cue != null ? `Its current square at ${fieldLocation(grid, choice.target)} is the closer interception point.`
          : `SIC approaches its visible square at ${fieldLocation(grid, choice.target)} and checks again for a change of position.`;
      return `${competing} ${point}`;
    }
    case 'divert': return 'A side branch appears before the blocked square on the selected route. The cursor can reach it at least as quickly as the wall. Closing the branch first tests whether the marked piece will continue toward the outline.';
    case 'open': return choice.basis?.kind === 'heading'
      ? `The wall at ${fieldLocation(grid, choice.target)} blocks the marked piece’s observed heading. The rival markers leave the nearby route clear, so SIC attempts to open the way.`
      : `SIC compares corridors to the outline, favoring the visible rail and routes with fewer walls. The first wall on the selected corridor is at ${fieldLocation(grid, choice.target)}.`;
    case 'accompany': {
      const distanceToExit = distance(grid, choice.actor, scene.exit);
      const tied = neighbors(grid, scene.actor).filter(({ cell }) => cell !== scene.cue && cell !== scene.carrier
        && distance(grid, cell, scene.exit) === distanceToExit).length > 1;
      return 'This adjacent square is closest to the outline among the steps that leave the marked piece and its announced square free.'
        + (tied ? ' Another square is equally close, so SIC uses the first eligible direction in its usual order.' : ' The announced move can proceed.');
    }
    case 'shield': return choice.basis?.kind === 'entrance'
      ? `The model lets the interfering piece enter the corridor here ${choice.basis.lead} ${choice.basis.lead === 1 ? 'turn' : 'turns'} before the marked piece passes. `
        + (choice.basis.approach === 0 ? 'The cursor is already there and can close it.'
          : `The cursor can reach the entrance in ${choice.basis.approach} ${choice.basis.approach === 1 ? 'move' : 'moves'} in time to close it.`)
      : 'The side entrance chosen earlier is still open. SIC keeps the plan to close it while the rival remains visible.';
    case 'meet': return memory.shelter?.phase === 'meet' && memory.shelter.cell === choice.target
      ? 'The cursor continues toward the previously selected meeting square before trying to hold the marked piece there.'
      : 'The marked piece and a rival could reach the same square. The forecast gives the cursor time to reach that square on the predicted turn.';
    case 'hold': return 'The rival’s next-position mark points to the marked piece. The cursor is already on that square and can try holding the marked piece while preparing another way out.';
    case 'prepare': return 'The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers.';
    case 'release': return choice.toggle
      ? 'The next-position mark now points through the new opening. This is the cue SIC was waiting for before releasing the marked piece.'
      : 'The new passage is open. The cursor must reach the square holding the marked piece before it can release it.';
    case 'seal': return scene.carrier === choice.target
      ? 'The marked piece is still at this square. SIC moves the cursor in preparation and leaves the passage open until the piece moves through.'
      : 'The marked piece has left this square. The cursor can close the passage behind it to reduce the chance of a rival following.';
    case 'escort': {
      if (scene.cue === null)
        return 'The cursor follows the route toward the matching outline. The next return can show where the marked piece intends to move.';
      const [left, top] = cellBox(grid, scene.cue);
      return `A small mark at ${boardPixelLocation(left + 1, top + 1)} signals the marked piece’s next square. The cursor follows toward the matching outline while SIC checks that move.`;
    }
    case 'reach_interceptor': return 'A visible rival is on the open rail to the outline or has announced a square on it. SIC gives priority to the threat closest to the outline, then to the one the cursor can reach sooner.';
    case 'cage_interceptor': return 'The cursor shares a square with the rival on the route to the outline. The marked piece and its next-position mark are clear of that square, so SIC can test containing the rival here.';
    case 'clear_interceptor': return 'The cursor is at the square where the rival was contained. Reopening it now tests whether the rail can be restored with the rival gone.';
  }
}

/** Diagnostic snapshot only; all inputs are public scene measurements or the
 * retained role/plan values consulted by the selectors above. */
function routeChoiceFacts(scene: Scene, memory: Memory, choice: Choice, roles: RouteInterventionWitness,
  prefixIndex = 0, totalPrefixSteps = 1, actorBefore = scene.actor): RouteChoiceFacts {
  const { grid } = memory, route = shortCorridor(grid, scene, memory.visited);
  const candidateRivals = scene.rivals.filter(rival => !scene.walls.includes(rival.cell))
    .map(rival => ({ id: rival.id, pathIndex: route.findIndex(cell => cell === rival.cell || cell === rival.cue) }))
    .filter(candidate => candidate.pathIndex > 0 && candidate.pathIndex <= Math.max(2, Math.ceil(route.length / 2))
      && !memory.caged.includes(candidate.id)).sort((a, b) => a.pathIndex - b.pathIndex);
  const candidateMoves = neighbors(grid, scene.actor).filter(({ cell }) => cell !== scene.cue && cell !== scene.carrier)
    .map(({ cell }) => ({ cell, exitDistance: distance(grid, cell, scene.exit) })).sort((a, b) => a.exitDistance - b.exitDistance);
  const forecast = choice.kind === 'meet' ? forecastCarrier(grid, scene) : [];
  const turn = forecast.indexOf(choice.target);
  return { grid: { width: grid.width, height: grid.height, pitch: grid.pitch, bounds: [...grid.bounds] },
    colors: { actor: roles.actor, carrier: roles.carrier, wall: roles.wall }, before: structuredClone(scene),
    selected: { kind: choice.kind, target: choice.target, actor: choice.actor, carrier: choice.carrier,
      toggle: choice.toggle, action: choice.action, rival: choice.rival ? { ...choice.rival } : null,
      basis: choice.basis ? { ...choice.basis } : null },
    source: { route, routeWeights: { ...corridorWeights }, retainedInterception: !!choice.rival && memory.intercept === choice.rival.id,
      candidateRivals, targetDistance: distance(grid, actorBefore, choice.target),
      firstWallDistance: (() => { const wall = route.find((at, index) => index > 0 && scene.walls.includes(at));
        return wall === undefined ? null : distance(grid, actorBefore, wall); })(), interventionAction: localCommand,
      rivalDistance: choice.rival ? distance(grid, actorBefore, choice.rival.cell) : null,
      rivalCueDistance: choice.rival?.cue == null ? null : distance(grid, actorBefore, choice.rival.cue),
      candidateMoves, releaseOptions: choice.kind === 'prepare' ? releaseOpeningOptions(grid, scene, memory.visited) : [],
      forecast, meetingTurn: turn > 0 ? turn : null, shelter: memory.shelter ? { ...memory.shelter } : null,
      retainedShield: memory.shield?.cell === choice.target, priorRouteVerified: roles.routeVerified === true,
      prefixIndex, totalPrefixSteps, actorBefore, previousMatched: memory.lastMatched ?? null } };
}

function routeObservation(before: NativeObservation, after: NativeObservation, scene: Scene, memory: Memory,
  choice: Choice, roles: RouteInterventionWitness, next: Scene | null, matched: boolean | null,
  completedLevel: number | null = null, visibleArrival = false): RouteObservationFacts {
  return { schema: 'sic.route-intervention-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
    choice: routeChoiceFacts(scene, memory, choice, roles), next: next ? structuredClone(next) : null,
    matched, completedLevel, visibleArrival };
}

function explainRouteStep(observation: NativeObservation, scene: Scene, memory: Memory, choice: Choice,
  roles: RouteInterventionWitness, evidence: readonly string[], index: number, total: number, actorBefore: number) {
  const why = routeMotive(scene, memory, choice);
  const { grid } = memory;
  const marked = choice.carrier === null ? 'Check where the piece headed for the outline goes.' : choice.carrier === scene.carrier
    ? 'The piece headed for the outline should stay in place.'
    : `The piece headed for the outline should advance to ${fieldLocation(grid, choice.carrier)}.`;
  let expected = `The cursor should reach row ${row(grid, choice.actor) + 1}, column ${column(grid, choice.actor) + 1}. ${marked}`;
  if (choice.toggle) {
    const effect = choice.kind === 'contain' || choice.kind === 'cage_interceptor'
      ? 'Check whether the rival stays in this square and whether its next-position marker is still visible.'
      : choice.kind === 'hold' ? 'Check whether the marked piece stays and the rival is kept out.'
        : choice.kind === 'clear_interceptor' ? 'Check whether the rail reopens and the rival is absent.'
          : opensWall(choice.kind) ? 'Check whether the selected wall opens.' : 'Check whether the selected square becomes a wall.';
    expected = choice.kind === 'hold' ? effect : `${effect} ${marked}`;
  }
  const reasonChanged = choice.toggle && (choice.kind === 'release' || choice.kind === 'clear_interceptor')
    ? { observationRef: observation.observation_ref, explanation: choice.kind === 'release'
      ? 'The latest marker points through the new opening.' : 'The latest board places the cursor on the contained rival’s square.' }
    : undefined;
  const collision = !choice.toggle && choice.kind === 'contain' && choice.rival ? choice.rival : undefined;
  const sourceChoice = observedRouteChoiceRationale(routeChoiceFacts(scene, memory, choice, roles, index, total, actorBefore), evidence);
  return { why, expected, ...(sourceChoice ? { choice: sourceChoice } : {}), ...(reasonChanged ? { revision: reasonChanged } : {}),
    ...(collision ? { retainDecisionBoard: true, boardFocus: [
      ...(scene.cue === null ? [] : [{ label: 'Next-position mark for the piece headed to the outline', box: cellBox(grid, scene.cue) }]),
      { label: 'Rival considered for interception', box: cellBox(grid, collision.cell) },
      ...(collision.cue === null ? [] : [{ label: 'Next-position mark for the rival', box: cellBox(grid, collision.cue) }]),
    ] } : {}) };
}

function observedRouteReturn(scene: Scene, next: Scene, choice: Choice, grid: Grid, matched: boolean | null) {
  const motion = next.carrier === scene.carrier ? 'The piece headed for the outline stayed in place.'
    : next.carrier === scene.cue ? `The piece headed for the outline moved to its announced square at ${fieldLocation(grid, next.carrier)}.`
      : `The piece headed for the outline moved to ${fieldLocation(grid, next.carrier)}.`;
  if (!choice.toggle) {
    const landing = `The cursor reached ${fieldLocation(grid, next.actor)}.`;
    const rival = choice.rival && next.rivals.find(piece => piece.id === choice.rival!.id);
    if (choice.kind === 'contain' && rival) {
      const position = fieldLocation(grid, rival.cell);
      const response = rival.cell === choice.rival!.cell ? `The rival stayed at ${position}.` : `The rival moved to ${position}.`;
      const cue = rival.cue === null ? '' : ` Its marker now points to ${fieldLocation(grid, rival.cue)}.`;
      return `${landing} ${motion} ${response}${cue} SIC checks the rival’s position again before trying containment.`;
    }
    if (choice.kind === 'open') {
      const wall = next.actor === choice.target ? 'The wall on that square' : `The wall at ${fieldLocation(grid, choice.target)}`;
      const access = next.walls.includes(choice.target) ? 'is still closed. Opening it is the next test.' : 'is now open.';
      return `${landing} ${wall} ${access} ${motion}`;
    }
    return `${landing} ${motion}`;
  }
  if (choice.kind === 'contain' || choice.kind === 'cage_interceptor') {
    const rival = next.rivals.find(piece => piece.id === choice.rival?.id && piece.cell === choice.target);
    if (rival) return `${rival.cue === null ? 'The rival stayed in the target square and no next-position mark was visible.'
      : 'The rival stayed in the target square and a next-position mark was still visible.'} ${motion}`;
  }
  if (choice.kind === 'hold' && matched !== false) return `${motion} The rival did not enter the held square in this return.`;
  if (choice.kind === 'clear_interceptor' && matched === true) return `The rail reopened and the contained rival was no longer visible there. ${motion}`;
  if (matched === true) return `${opensWall(choice.kind) ? 'The target changed from a wall to an open square.' : 'The target changed to a wall.'} ${motion}`;
  return `${motion} The expected change at the selected square could not be verified.`;
}

function interventionWitness(scene: Scene, next: Scene, choice: Choice, grid: Grid, after: NativeRows, frames: readonly NativeRows[]) {
  const bounds = encloseReturnRegions(cellBox(grid, choice.target), [cellBox(grid, scene.carrier), cellBox(grid, next.carrier)]);
  const [left, top, right, bottom] = bounds;
  const witness = observedCompletionFrame(frames, bounds, frame => {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (frame[y]?.[x] !== after[y]?.[x]) return false;
    }
    return true;
  });
  return witness?.frameIndex == null ? undefined : { frameIndex: witness.frameIndex, bounds };
}

function routeCompletion(scene: Pick<Scene, 'carrier' | 'exit'>, grid: Grid, roles: RouteInterventionWitness, before: NativeRows, frames: readonly NativeRows[]) {
  const origin = cellBox(grid, scene.carrier), target = cellBox(grid, scene.exit);
  const core = (rows: NativeRows, [left, top, right, bottom]: NativeBox) => {
    let matches = 0;
    for (let y = top + 1; y < bottom; y++) for (let x = left + 1; x < right; x++) {
      if (rows[y]?.[x] === roles.carrier) matches++;
    }
    return matches;
  };
  const body = core(before, origin);
  // The outline already shares the body's color. Check its interior and the vacated square.
  if (scene.carrier === scene.exit || body <= 1 || core(before, target) >= body) return undefined;
  const witness = observedCompletionFrame(frames, encloseReturnRegions(origin, [target]), frame =>
    outlineSameBox(frame, grid.bounds, grid.frame) && core(frame, target) >= body && core(frame, origin) < body);
  return witness ? { resolutionCompletion: witness,
    reviewEvidence: 'The animation shows the marked piece leave its last square and appear inside the matching outline.' } : undefined;
}

export function createSicObservedRouteIntervention(): NativeFamily<Proposal> & {
  learn(witness: RouteInterventionWitness): void;
  reviewCompletion: RouteCompletionReview;
} {
  let state: Memory | null = null, roles: RouteInterventionWitness | null = null;
  return {
    id: observedRouteInterventionId,
    learn(witness) { roles = witness; },
    reviewCompletion(before, after, rows, frames) {
      if (!roles || !state || after.levels_completed <= before.levels_completed || roles.score !== before.levels_completed
        || roles.epoch !== before.level_epoch || state.epoch !== before.level_epoch
        || state.refs.at(-1) !== before.observation_ref || state.lastMatched !== true) return undefined;
      const { carrier, exit } = state.cells;
      if (carrier === undefined) return undefined;
      return routeCompletion({ carrier, exit }, state.grid, roles, rows, frames);
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedPressureRecoveryGroup) return this.propose(observation, rows, inputs, remaining, execution);
      const prior = state?.epoch === observation.level_epoch ? state : null, refs = prior?.refs ?? roles?.refs;
      const scope = observation.observation_ref.split(':epoch:')[0]!;
      if (!roles || roles.epoch !== observation.level_epoch || roles.score !== observation.levels_completed || roles.pitch < 4
        || prior?.lastMatched === false || !refs || refs.length < 2 || refs.at(-1) !== observation.observation_ref
        || !refs.every(ref => ref.startsWith(scope + ':epoch:'))) return null;
      const grid = gridOn(rows, roles);
      if (!grid || prior && !sameGrid(grid, prior.grid)) return null;
      const scene = project(rows, grid, roles, prior?.cells ?? { walls: [], rails: [], exit: -1 }, Boolean(prior?.shelter), true);
      if (!scene) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, inputs, remaining) {
      if (!roles || roles.epoch !== observation.level_epoch || roles.score !== observation.levels_completed
        || roles.pitch < 4 || remaining < 1 || ![...directions.map(([key]) => key), localCommand]
          .every(key => inputs.some(command => command.action_ref === key))) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if ((prior?.count ?? 0) >= 64) return null;
      const grid = prior?.grid ?? gridOn(rows, roles);
      if (!grid) return null;
      const memory: Memory = prior ?? { epoch: observation.level_epoch, grid,
        cells: { walls: [], rails: [], exit: -1 }, visited: [], intercept: null, caged: [], refs: roles.refs, count: 0,
        forecast: roles.routeVerified === true };
      const scene = project(rows, grid, roles, memory.cells, Boolean(memory.shelter));
      if (!scene) return null;
      const routeLeadsAway = scene.cue !== null && distance(grid, scene.cue, scene.exit) > distance(grid, scene.carrier, scene.exit);
      const increasedPressure = memory.forecast && roles.rivalCount !== undefined && scene.rivals.length > roles.rivalCount;
      const shelter = memory.shelter || (memory.shelter === undefined && memory.count === 0 && increasedPressure && routeLeadsAway)
        ? shelterChoice(scene, memory) : null;
      // Transfer the local wall intervention after a completed sheltered route.
      // The next route can present greater pressure while still heading toward its exit.
      const canTransfer = !prior && state?.epoch === observation.level_epoch - 1 && state.shelter?.phase === 'exit'
        && increasedPressure && !routeLeadsAway;
      const approach = !shelter && memory.approach && memory.opening !== undefined
        ? protectApproach(scene, memory) : null;
      const choice = shelter ?? approach ?? selectChoice(scene, memory);
      const action: NativeCommand | undefined = inputs.find(input => input.action_ref === choice?.action);
      if (!choice || !action) return null;
      const ref = observation.observation_ref, parent = 'G_official_completion', evidence: [string, ...string[]] = [ref, ...memory.refs];
      const scope = ref.split(':revision:', 1)[0]!;
      const objective = { kind: 'protect_visible_autonomous_route', scope, subjects: [cellBox(grid, scene.exit).join(',')],
        parentObjective: parent, satisfactionContract: 'observe_marked_body_reach_matching_outline_and_score' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `protect-route:${need.id}`, strategy = choice.toggle ? 'P05' : 'P07';
      const route = roles.routeVerified ? openingPreparation(scene, memory, choice, inputs, remaining) : null;
      const reason = purposes[choice.kind], actions = route ? route.map(leg => inputs.find(input => input.action_ref === leg.action)!) : [action];
      return { status: 'proposed', kind: observedRouteInterventionId, actions,
        memory: canTransfer ? { ...memory, approach: { cage: null } } : memory, scene, choice, needId: need.id,
        ...(route ? { route } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: (route ?? [choice]).map((leg, index) => ({ action: actions[index]!, expected_after: { cursor: leg.actor, markedBody: leg.carrier },
          resolutionExplanation: { ...explainRouteStep(observation, scene, memory, leg, roles!, evidence, index, actions.length,
            index > 0 && route ? route[index - 1]!.actor : scene.actor), evidence } })),
        sicSituationCard: { strategy, mode: choice.toggle ? 'exploration' : 'solving', need: 'Bring the autonomous body to its matching outline',
          situation: reason, evidence, agenda: [], controlledPiece: cellBox(grid, scene.actor), addressedRegion: cellBox(grid, choice.target),
          markedBody: cellBox(grid, scene.carrier), marker: scene.cue === null ? null : cellBox(grid, scene.cue),
          rival: choice.rival ? cellBox(grid, choice.rival.cell) : null, destination: cellBox(grid, scene.exit) },
        question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: reason, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && proposal.route) {
        const scene = roles && measuredRouteScene(packet.frame_rows, proposal.memory.grid, roles, proposal.scene);
        const admitted = !!roles?.routeVerified && roles.epoch === observation.level_epoch && roles.score === observation.levels_completed
          && observation.available_action_refs.includes(proposal.actions[index]!.action_ref)
          && openingStillWaiting(proposal, scene, proposal.route[index - 1]!.actor);
        return { admitted, reason: admitted ? 'opening_preparation_still_supported' : 'opening_preparation_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'observed_route_bound' : 'observed_route_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const prior = proposal.route && roles ? measuredRouteScene(first, proposal.memory.grid, roles, proposal.scene) : proposal.scene;
      const step = proposal.route ? { ...proposal, choice: proposal.route[index]!, scene: prior ?? proposal.scene } : proposal;
      const scene = roles ? proposal.route ? measuredRouteScene(second, step.memory.grid, roles, expectedCells(step))
        : project(second, step.memory.grid, roles, expectedCells(step), Boolean(step.memory.shelter)) : null;
      const matched = roles && prior ? verifyIntervention(step, scene, second, roles.wall) : false;
      const last = index + 1 >= proposal.actions.length;
      const retained = !proposal.route || last || openingStillWaiting(proposal, scene, step.choice.actor);
      return { matched, seal_prefix: last || matched !== true || !retained, reason: matched === null ? 'intervention_covered_by_mobile'
        : !retained ? 'opening_preparation_premise_changed'
        : matched ? 'projected_route_effect_observed' : 'projected_route_effect_differs',
        ...(roles && prior ? { resolutionObservation: routeObservation(before, after, step.scene, step.memory,
          step.choice, roles, scene, matched) } : {}),
        observed: scene ? observedRouteReturn(step.scene, scene, step.choice, step.memory.grid, matched)
          + (!retained ? ' The next step needs a new check because the situation has changed.' : '')
          : 'SIC could not verify the pieces and their route on the returned board.' };
    },
    record(before, after, _command, first, second, proposal, index, frames = []) {
      const memory = index > 0 && state?.epoch === before.level_epoch ? state : proposal.memory;
      const scene = index > 0 && roles ? measuredRouteScene(first, memory.grid, roles, memory.cells) : proposal.scene;
      if (!scene) return { events: [] };
      const choice = proposal.route?.[index] ?? proposal.choice, step = { ...proposal, memory, scene, choice };
      if (roles && after.levels_completed > before.levels_completed) {
        const proof = routeCompletion(scene, memory.grid, roles, first, frames);
        const resolutionObservation = routeObservation(before, after, scene, memory, choice, roles, null, true,
          before.level_epoch, Boolean(proof?.resolutionCompletion));
        roles = { ...roles, epoch: after.level_epoch, score: after.levels_completed,
          refs: [...memory.refs.slice(-5), after.observation_ref], routeVerified: roles.routeVerified || memory.opening !== undefined,
          rivalCount: Math.max(memory.rivalCount ?? 0, scene.rivals.length) };
        return { events: [], ...proof, resolutionObservation };
      }
      if (!roles || before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const overlapping = Boolean(memory.shelter);
      const projected = expectedCells(step), next = proposal.route ? measuredRouteScene(second, memory.grid, roles, projected)
        : project(second, memory.grid, roles, projected, overlapping);
      if (!next) {
        if (memory.shelter || choice.kind === 'meet' || choice.kind === 'hold') state = { ...memory, shelter: null };
        if (memory.approach) state = { ...memory, approach: null };
        return { events: [], resolutionObservation: routeObservation(before, after, scene, memory, choice, roles, null, false) };
      }
      const verified = verifyIntervention(step, next, second, roles.wall);
      const resolutionObservation = routeObservation(before, after, scene, memory, choice, roles, next, verified);
      const followedRival = choice.kind === 'contain' ? choice.rival : null;
      const caged = choice.toggle && followedRival && verified !== false;
      const cells = verified === false && choice.toggle ? project(second, memory.grid, roles, scene, overlapping) ?? next : next;
      state = { ...memory, count: memory.count + 1, visited: [...new Set([...memory.visited, scene.carrier])], cells,
        lastMatched: verified,
        intercept: caged ? null : followedRival?.id ?? null, caged: caged ? [...memory.caged, followedRival!.id] : memory.caged,
        refs: [...memory.refs.slice(-6), after.observation_ref], rivalCount: Math.max(memory.rivalCount ?? 0, scene.rivals.length) };
      if (choice.kind === 'open' && choice.toggle && verified !== false) state.opening = choice.target;
      if (memory.approach && verified === false) state.approach = null;
      else if (choice.kind === 'cage_interceptor' && choice.rival) state.approach = { cage: { cell: choice.target, rival: choice.rival } };
      else if (choice.kind === 'clear_interceptor') state.approach = { cage: null };
      if (choice.kind === 'shield' && choice.rival) state.shield = { cell: choice.target, rivalId: choice.rival.id };
      if (verified === false && (memory.shelter || choice.kind === 'meet' || choice.kind === 'hold')) state.shelter = null;
      else if (choice.kind === 'meet') state.shelter = { phase: 'meet', cell: choice.target };
      else if (choice.kind === 'hold') state.shelter = { phase: 'hold', cell: choice.target };
      else if (choice.kind === 'prepare' && choice.toggle && memory.shelter?.phase === 'hold') {
        state.shelter = { phase: 'release', cell: memory.shelter.cell, opening: choice.target };
      } else if (choice.kind === 'release' && choice.toggle && memory.shelter?.phase === 'release') {
        state.shelter = { ...memory.shelter, phase: 'seal' };
      } else if (choice.kind === 'seal' && choice.toggle) state.shelter = { phase: 'exit', cell: choice.target };
      if (choice.toggle && verified !== false) {
        const observed = observedRouteReturn(scene, next, choice, memory.grid, verified);
        const witness = interventionWitness(scene, next, choice, memory.grid, second, frames);
        return { events: [], resolutionObservation, reviewEvidence: observed, ...(witness ? { resolutionAnimation: witness } : {}),
          ...(verified === null ? { resolutionFinding: { verdict: 'undecided' as const, observed } } : {}) };
      }
      if (choice.kind === 'escort' && !choice.toggle && scene.cue !== null) {
        const { grid } = memory;
        const focus = [{ label: 'Next-position mark before the move', box: cellBox(grid, scene.cue) },
          { label: 'Marked piece before the move', box: cellBox(grid, scene.carrier) },
          { label: 'Cursor after the move', box: cellBox(grid, next.actor) }];
        if (next.carrier !== scene.cue && next.carrier !== scene.carrier)
          focus.push({ label: 'Marked piece’s observed arrival', box: cellBox(grid, next.carrier) });
        const witness = observedTrackedRegions(frames, second, focus);
        return { events: [], resolutionObservation, reviewEvidence: observedRouteReturn(scene, next, choice, grid, verified),
          ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      if (!choice.toggle && (choice.kind === 'contain' || choice.kind === 'open')) {
        const { grid } = memory;
        const rival = choice.rival && next.rivals.find(piece => piece.id === choice.rival!.id);
        const focus = [{ label: 'Cursor at return', box: cellBox(grid, next.actor) },
          { label: choice.kind === 'open' ? 'Wall targeted by the approach' : 'Proposed interception square', box: cellBox(grid, choice.target) },
          ...(rival && rival.cell !== choice.target ? [{ label: 'Observed rival position', box: cellBox(grid, rival.cell) }] : [])];
        const witness = observedTrackedRegions(frames, second, focus);
        return { events: [], resolutionObservation, reviewEvidence: observedRouteReturn(scene, next, choice, grid, verified),
          ...(witness ? { resolutionAnimation: witness } : {}) };
      }
      return { events: [], resolutionObservation };
    },
    state: () => ({ state, roles }),
    restore(value: NativeRecord) {
      state = structuredClone((value.state as Memory | null | undefined) ?? null);
      if (state) {
        state.intercept = state.intercept === null ? null : String(state.intercept);
        state.caged = state.caged.map(String);
      }
      roles = structuredClone((value.roles as RouteInterventionWitness | null | undefined) ?? null);
    },
  };
}
