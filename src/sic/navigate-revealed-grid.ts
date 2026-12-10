import { gridRecord } from './physical-results.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedPatternArrival, observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import { gridChoiceRationale, type GridChoiceFacts } from './choice-navigation-rationales.ts';
import { revealedGridChoiceRationale, type GridObstacleGate } from './choice-revealed-grid-rationale.ts';

export const navigateRevealedGridId = 'sic_navigate_revealed_grid';

type Part = ReturnType<typeof geometricComponents>[number];
type Mechanisms = { pads: Record<number, NativePoint>; doors: Record<number, number> };
type Sentry = [number, number, number][];
type Grid = { box: NativeBox; pitch: number; columns: number; size: number; tint: number; base: number; actor: number; enemy: number; trail: number;
  goal: number; charges: NativePoint[]; actorPixels?: NativePoint[]; rail?: number; sentry?: Sentry; multipleSentries?: true;
  sentryPatterns?: Sentry[];
  mechanisms?: Mechanisms };
type Cell = 'wall' | 'free';
type Reading = { position: number; obstacle: number | null; obstacles: number[]; risk: number[];
  memory: Partial<Record<number, Cell>>; charges: number; sentries?: number[]; sentryRisk?: number[];
  closedDoors?: number[]; landings?: Record<number, number>; failedEntrances?: number[]; nextHazards?: number[] };
type Motion = { from: number; at: number; beforeRef?: string; afterRef?: string };
type WaitOpening = { from: number; crossing: number; doors: number[]; command: string; beforeRef: string; afterRef: string };
type EntryRejection = { from: number; target: number; command: string; beforeRef: string; afterRef: string };
type RailTrack = { at: number; shifted: number[]; period?: number };
type RailClock = { turn: number; rails: Record<string, RailTrack>; crossed: number[]; visits: number[]; scans: number[];
  gateGoal?: number; gateEntry?: { gate: number; from: number } };
type Timing = { start: number; patrols: number[][]; walls: number[][]; scannedPads: number[]; pendingPad?: number;
  clock?: RailClock };
type StationaryControl = { input: string; at: number; wall: number; before: string; after: string };
type GuardedHold = { role: StationaryControl; rail: string; period: number; count: number; target: number };
type CompletedNavigation = { epoch: number; score: number; before: string; after: string; actor: number; tint: number; inputs: string[] };
type State = { epoch: number; score?: number; grid: Grid; last: Reading; previousObstacle: number | null; motions?: Motion[]; refs: string[]; consecutiveWaits: number; timing?: Timing; completed?: CompletedNavigation; stationary?: StationaryControl;
  openingSources?: Partial<Record<number, string>>; readingRef?: string; previousObstacleRef?: string | null; previousObstacleAfterRef?: string | null; entryRejection?: EntryRejection | null; waitOpening?: WaitOpening | null };
type Choice = { action: NativeCommand; kind: 'pulse' | 'wait' | 'move'; target: number; uncertain: boolean; entry?: number; selectedBy?: string;
  avoided?: { target:number; blocked:boolean; threatened:boolean } };
type Walk = { action: string; target: number; entry?: number; cost?:number };
type Proposal = NativeProposal & { local: State; choice: Choice; walk?: Walk[]; hold?: GuardedHold; exitAfterProbe?: number[]; needId: string };

const directions = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION4', 1, 0], ['ACTION3', -1, 0]] as const;
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const colorAt = (rows: NativeRows, [x, y]: NativePoint) => rows[y]?.[x];

function tile(grid: Grid, index: number): NativeBox {
  const x = grid.box[0] + index % grid.columns * grid.pitch;
  const y = grid.box[1] + Math.floor(index / grid.columns) * grid.pitch;
  return [x, y, x + grid.pitch - 1, y + grid.pitch - 1];
}

function measureMechanisms(rows: NativeRows, marks: readonly Part[], grid: Grid): Mechanisms | null {
  const { pitch, box: [x, y], columns, size } = grid;
  const pads: Mechanisms['pads'] = {}, doors: Mechanisms['doors'] = {};
  const midpoint = Math.floor((pitch - 1) / 2);
  for (const mark of marks) {
    const [left, top] = mark.bbox, cx = left + midpoint, cy = top + midpoint, ink = rows[cy]![cx]!;
    const arrows = directions.filter(([, dx, dy]) => rows[cy + dy]?.[cx + dx] === ink
      && rows[cy + dx]?.[cx - dy] === ink && rows[cy - dx]?.[cx + dy] === ink && rows[cy - dy]?.[cx - dx] !== ink);
    if (arrows.length !== 1 || ink === mark.color) return null;
    const [, dx, dy] = arrows[0]!;
    pads[(top - y) / pitch * columns + (left - x) / pitch] = [dx, dy];
  }
  const known = new Set([grid.base, grid.tint, grid.actor, grid.enemy, grid.trail]);
  for (let i = 0; i < size; i++) {
    if (pads[i]) continue;
    const [a, b] = tile(grid, i), left = rows[b + 1]![a + 1]!, right = rows[b + 1]![a + pitch - 2]!;
    const innerRows = rows.slice(b + 1, b + pitch - 1);
    if (left !== right && !known.has(left) && !known.has(right)
      && innerRows.every(row => row[a + 1] === left && row[a + pitch - 2] === right)) doors[i] = left;
    else if (grid.sentryPatterns) {
      const edge = rows[b + 1]![a]!, far = a + pitch - 1;
      if (!known.has(edge) && rows[b]![a] === grid.tint && rows[b]![far] !== edge
        && innerRows.every(row => row[a] === edge && row[far] === edge && row[a + 1] !== edge)) doors[i] = edge;
    }
  }
  return { pads, doors };
}

function visibleLattice(rows: NativeRows, grid: Pick<Grid, 'box' | 'pitch' | 'columns' | 'size' | 'tint' | 'base'>): boolean {
  let aligned = 0;
  for (let cell = 0; cell < grid.size; cell++) {
    const x = grid.box[0] + cell % grid.columns * grid.pitch;
    const y = grid.box[1] + Math.floor(cell / grid.columns) * grid.pitch;
    if (rows[y]?.[x] === grid.tint && rows[y]?.[x + 1] === grid.base) aligned++;
  }
  return aligned >= grid.size * 0.8;
}

function measure(rows: NativeRows, inherited?: Grid): Grid | null {
  const parts = geometricComponents(rows), candidates: Grid[] = [];
  const outlines = parts.filter(p => width(p.bbox) >= 24 && height(p.bbox) >= 24
    && p.area >= 2 * (width(p.bbox) + height(p.bbox) - 2)
    && p.area < width(p.bbox) * height(p.bbox) / 4);
  for (const frame of outlines) {
    const box: NativeBox = [frame.bbox[0] + 1, frame.bbox[1] + 1, frame.bbox[2] - 1, frame.bbox[3] - 1];
    const [x, y] = box, tint = frame.color;
    const base = rows[y]?.[x + 1];
    if (base === undefined || base === tint) continue;
    const inside = (p: Part) => p.bbox[0] >= box[0] && p.bbox[1] >= box[1] && p.bbox[2] <= box[2] && p.bbox[3] <= box[3];
    for (let pitch = 4; pitch <= 9; pitch++) {
      if (width(box) % pitch || height(box) % pitch) continue;
      const columns = width(box) / pitch, size = columns * height(box) / pitch;
      if (!visibleLattice(rows, { box, pitch, columns, size, tint, base })) continue;
      const squareFrames: Part[] = parts.filter(p => inside(p) && width(p.bbox) === pitch && height(p.bbox) === pitch
        && (p.bbox[0] - x) % pitch === 0 && (p.bbox[1] - y) % pitch === 0 && p.color !== base && p.color !== tint && !p.rectangular);
      if (squareFrames.length < 2) continue;
      const repeated = squareFrames.length > 2;
      const goalFrames: Part[] = repeated ? squareFrames.filter(p => squareFrames.filter(q => p.color === q.color).length === 1)
        : squareFrames.filter(p => colorAt(rows, center(p.bbox)) === base);
      if (goalFrames.length !== 1) continue;
      const goalFrame = goalFrames[0]!;
      const changedBounds = repeated && inherited && box.some((boundary, i) => boundary !== inherited.box[i]);
      const marks = changedBounds && inherited ? squareFrames.filter(p => p !== goalFrame && p.color !== inherited.enemy) : [];
      const enemyFrames = squareFrames.filter(p => p !== goalFrame && !marks.includes(p));
      const enemyFrame = enemyFrames[0];
      if (!enemyFrame) continue;
      const rebound: Grid | null = inherited && (inherited.pitch !== pitch || changedBounds) && inherited.tint === tint && inherited.base === base
        && enemyFrame.color === inherited.enemy ? inherited : null;
      if (inherited && !rebound) continue;
      const trail: number | undefined = (!repeated ? rebound?.trail : undefined) ?? colorAt(rows, center(enemyFrame.bbox));
      if (trail === undefined || trail === enemyFrame.color || trail === tint) continue;
      if (repeated && enemyFrames.some(frame => frame.color !== enemyFrame.color || colorAt(rows, center(frame.bbox)) !== trail)) continue;
      const details = new Set<number>();
      if (repeated) for (const frame of enemyFrames) {
        const [left, top, right, bottom] = frame.bbox;
        for (let v = top + 1; v < bottom; v++) for (let u = left + 1; u < right; u++) {
          const color = rows[v]?.[u];
          if (color !== undefined && color !== enemyFrame.color && color !== trail && color !== base && color !== tint) details.add(color);
        }
      }
      const rail = details.size === 1 ? [...details][0]! : rebound?.rail ?? null;
      const bodies = parts.filter(p => inside(p) && p.color !== base && p.color !== tint && width(p.bbox) === height(p.bbox)
        && width(p.bbox) >= 2 && width(p.bbox) <= (repeated ? Math.ceil(pitch / 2) : pitch / 2) && !p.rectangular
        && !squareFrames.some(f => p.bbox[0] >= f.bbox[0] && p.bbox[1] >= f.bbox[1] && p.bbox[2] <= f.bbox[2] && p.bbox[3] <= f.bbox[3]));
      const player = rebound ? bodies.filter(body => body.color === rebound.actor) : bodies;
      if (player.length !== 1) continue;
      const badges = parts.filter(p => p.color === enemyFrame.color && p.rectangular && p.bbox[3] < y
        && width(p.bbox) >= 2 && width(p.bbox) <= pitch && height(p.bbox) >= 2 && height(p.bbox) <= pitch);
      if (!badges.length) continue;
      const goal = ((goalFrame.bbox[1] - y) / pitch) * columns + (goalFrame.bbox[0] - x) / pitch;
      const actor = player[0]!;
      const actorPixels = actor.mask.map(([dx, dy]) => [(actor.bbox[0] - x) % pitch + dx, (actor.bbox[1] - y) % pitch + dy] as const);
      if ((repeated || rebound) && actorPixels.some(([dx, dy]) => dx >= pitch || dy >= pitch)) continue;
      const phase = ([left, top]: NativeBox) => [(left - x) % pitch, (top - y) % pitch];
      const otherBodies = rebound ? bodies.filter(body => body !== actor && body.area === actor.area
        && width(body.bbox) === width(actor.bbox) && phase(body.bbox).every((value, axis) => value === phase(actor.bbox)[axis])) : [];
      const sentryPatterns = otherBodies.map(body => {
        const [left, top, right, bottom] = body.bbox, [u, v] = phase(body.bbox);
        const pixels: [number, number, number][] = [];
        for (let row = top; row <= bottom; row++) for (let col = left; col <= right; col++) {
          pixels.push([u! + col - left, v! + row - top, rows[row]![col]!]);
        }
        return pixels;
      });
      const signature = sentryPatterns[0];
      const sentry = signature?.some(([, , value]) => value === actor.color)
        && sentryPatterns.every(pattern => pattern.every(([, , value], i) => value === signature[i]?.[2])) ? signature : undefined;
      const secondSignatures = !sentry && rebound?.sentry ? sentryPatterns.filter(pattern =>
        pattern.some(([, , value]) => value === actor.color) && new Set(pattern.map(([, , value]) => value)).size === 2
        && pattern.length === rebound.sentry!.length
        && pattern.every(([dx,dy], i) => dx === rebound.sentry![i]?.[0] && dy === rebound.sentry![i]?.[1])) : [];
      const separateSentries = [...new Map(secondSignatures.map(pattern => [JSON.stringify(pattern), pattern])).values()];
      const grid: Grid = { box, pitch, columns, size, tint, base, actor: actor.color, enemy: enemyFrame.color, trail,
        goal, charges: badges.map(p => center(p.bbox)), ...(repeated || rebound ? { actorPixels } : {}),
        ...(rail === null ? {} : { rail }), ...(sentry ? { sentry } : {}),
        ...(sentry && sentryPatterns.length > 1 ? { multipleSentries: true as const } : {}),
        ...(separateSentries.length > 1 ? { sentryPatterns: separateSentries, multipleSentries: true as const } : {}) };
      const mechanisms = rebound && marks.length ? measureMechanisms(rows, marks, grid) : null;
      if (marks.length && !mechanisms) continue;
      candidates.push(mechanisms ? { ...grid, mechanisms } : grid);
    }
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function visibleStaticWall(rows: NativeRows, grid: Grid, cell: number): boolean {
  if (cell < 0 || cell >= grid.size) return false;
  const [x, y] = tile(grid, cell), a = rows[y]?.[x], b = rows[y]?.[x + 1], c = rows[y + 1]?.[x + 1];
  return a !== undefined && a === b && c !== b && a !== grid.tint && a !== grid.base && a !== grid.enemy
    && !grid.sentry?.every(([dx, dy, ink]) => rows[y + dy]?.[x + dx] === ink)
    && !grid.sentryPatterns?.some(pattern => pattern.every(([dx, dy, ink]) => rows[y + dy]?.[x + dx] === ink));
}

function read(rows: NativeRows, grid: Grid, prior?: Reading): Reading | null {
  const memory = { ...prior?.memory }, risk = new Set(prior?.risk);
  const positions: number[] = [], obstacles: number[] = [], sentries: number[] = [];
  const closedDoors: number[] = [];
  for (let i = 0; i < grid.size; i++) {
    const [x, y] = tile(grid, i), m = Math.floor(grid.pitch / 2);
    const a = rows[y]?.[x], b = rows[y]?.[x + 1], c = rows[y + 1]?.[x + 1], d = rows[y + m]?.[x + m];
    const actorVisible = grid.actorPixels ? grid.actorPixels.every(([dx, dy]) => rows[y + dy]?.[x + dx] === grid.actor) : d === grid.actor;
    const occupied = actorVisible && a !== grid.enemy && i !== grid.goal;
    if (occupied) positions.push(i);
    const patrolled = grid.sentry?.every(([dx, dy, value]) => rows[y + dy]?.[x + dx] === value)
      || grid.sentryPatterns?.some(pattern => pattern.every(([dx, dy, value]) => rows[y + dy]?.[x + dx] === value));
    if (patrolled) sentries.push(i);
    if (a === grid.enemy) obstacles.push(i);
    if (a === grid.enemy || d === grid.trail || (grid.rail !== undefined && d === grid.rail)) risk.add(i);
    const door = grid.mechanisms?.doors[i];
    if (door !== undefined) {
      const open = rows.slice(y + 1, y + grid.pitch - 1).every(row => row[x] === door && row[x + grid.pitch - 1] === door);
      if (!open) closedDoors.push(i);
      memory[i] = 'free';
    } else if (i === grid.goal || occupied || grid.mechanisms?.pads[i]) memory[i] = 'free';
    // A separately measured moving body occludes terrain; its silhouette is not a wall.
    else if (a === grid.enemy || patrolled) continue;
    else if (a === b && c !== b && a !== grid.tint && a !== grid.base) memory[i] = 'wall';
    else if (a === grid.tint && b === a && c === a && memory[i] !== 'wall') memory[i] = 'free';
  }
  if (positions.length !== 1 || (!grid.actorPixels && obstacles.length > 1) || (grid.sentry && !sentries.length)) return null;
  const sentryRisk = grid.multipleSentries ? new Set([...prior?.sentryRisk ?? [], ...sentries.flatMap(sentry => {
    const [x, y] = coordinate(sentry, grid);
    return [sentry, ...directions.flatMap(([, dx, dy]) => {
      const target = (y + dy) * grid.columns + x + dx;
      return x + dx >= 0 && x + dx < grid.columns && target >= 0 && target < grid.size ? [target] : [];
    })];
  })]) : null;
  return { position: positions[0]!, obstacle: obstacles[0] ?? null, obstacles, risk: [...risk], memory,
    charges: grid.charges.filter(p => colorAt(rows, p) === grid.enemy).length, ...(grid.sentry || grid.sentryPatterns ? { sentries } : {}),
    ...(sentryRisk ? { sentryRisk: [...sentryRisk] } : {}),
    ...(grid.mechanisms ? { closedDoors, landings: { ...prior?.landings }, failedEntrances: prior?.failedEntrances ?? [] } : {}) };
}

function hazardOnNextMove(reading: Reading, target: number): boolean {
  return reading.obstacles.includes(target) || !!reading.sentries?.includes(target) || !!reading.nextHazards?.includes(target);
}

function route(reading: Reading, grid: Grid, protectInitialMove = false, destination = grid.goal, clock?: RailClock): Walk[] | null {
  const start = reading.position, risk = new Set(reading.risk), sentryRisk = new Set(reading.sentryRisk);
  const { mechanisms } = grid;
  const repeats = new Map<number, number>();
  for (const cell of clock?.visits ?? []) repeats.set(cell, (repeats.get(cell) ?? 0) + 1);
  type Candidate = { index: number; cost: number; from?: { parent: Candidate; step: Walk } };
  const queue: Candidate[] = [{ index: start, cost: 0 }], best = new Map([[start, 0]]);
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const candidate = queue.shift()!, { index, cost } = candidate;
    if (cost !== best.get(index)) continue;
    if (index === destination) {
      const path: Walk[] = [];
      for (let node = candidate; node.from; node = node.from.parent) path.push(node.from.step);
      return path.reverse();
    }
    for (const [action, dx, dy] of directions) {
      const x = index % grid.columns + dx, y = Math.floor(index / grid.columns) + dy;
      const entry = y * grid.columns + x;
      if (x < 0 || x >= grid.columns || y < 0 || entry >= grid.size || reading.memory[entry] === 'wall') continue;
      const closed = reading.closedDoors?.includes(entry);
      if (closed && !reading.charges) continue;
      const arrow = mechanisms?.pads[entry], projected = arrow ? entry + arrow[0] + arrow[1] * grid.columns : entry;
      const alongPad = clock && arrow && x + arrow[0] >= 0 && x + arrow[0] < grid.columns && projected >= 0 && projected < grid.size
        && reading.memory[projected] !== 'wall' && !reading.closedDoors?.includes(projected)
        && axisDistance(projected, destination, grid) < axisDistance(entry, destination, grid);
      const target = reading.landings?.[entry] ?? (alongPad ? projected : entry);
      if (index === start && (mechanisms ? protectInitialMove && (hazardOnNextMove(reading, entry) || hazardOnNextMove(reading, target))
        : reading.sentries?.some(sentry => axisDistance(sentry, target, grid) <= 1))) continue;
      const movesAway = arrow && entry === target && axisDistance(projected, grid.goal, grid) > axisDistance(entry, grid.goal, grid);
      const riskyStep = clock && destination === grid.goal ? 6 : mechanisms ? 1 : 8;
      const patrolledStep = clock && destination === grid.goal ? 2 : mechanisms ? 1 : 6;
      const nextCost = cost + 1 + (reading.memory[target] ? 0 : mechanisms ? 1 : 2)
        + (risk.has(target) ? riskyStep : 0) + (sentryRisk.has(target) ? patrolledStep : 0)
        + Math.max(0, (repeats.get(target) ?? 0) - 1) * 3 + (clock?.crossed.includes(entry) ? 9 : 0)
        + (movesAway ? 10 : 0) + (closed ? grid.sentryPatterns ? 4 : 16 : 0) + (reading.failedEntrances?.includes(entry) ? 25 : 0);
      if (nextCost >= (best.get(target) ?? Infinity)) continue;
      best.set(target, nextCost);
      queue.push({ index: target, cost: nextCost, from: { parent: candidate, step: { action, target, cost:nextCost, ...(target === entry ? {} : { entry }) } } });
    }
  }
  return null;
}

function coordinate(index: number, grid: Grid): NativePoint {
  return [index % grid.columns, Math.floor(index / grid.columns)];
}

function gridLocation(index: number, grid: Grid): string {
  const [x, y] = coordinate(index, grid);
  return `row ${y + 1}, column ${x + 1}`;
}

function axisDistance(a: number, b: number, grid: Grid): number {
  const [x, y] = coordinate(a, grid), [u, v] = coordinate(b, grid);
  return Math.abs(x - u) + Math.abs(y - v);
}

function track(previous: Reading, current: Reading, grid: Grid, motions: Motion[] = [], beforeRef?: string, afterRef?: string): Motion[] {
  const old = previous.obstacles ?? [];
  return current.obstacles.flatMap(at => {
    const nearby = old.filter(from => axisDistance(from, at, grid) <= 1);
    if (nearby.length !== 1 || current.obstacles.filter(other => axisDistance(nearby[0]!, other, grid) <= 1).length !== 1) return [];
    const from = nearby[0]!;
    if (at !== from) return [{ from, at, ...(beforeRef && afterRef ? { beforeRef, afterRef } : {}) }];
    const known = motions.find(motion => motion.at === at);
    return known ? [known] : [];
  });
}

function updateTracks(previous: number[][], positions: number[], grid: Grid): number[][] {
  return positions.map(at => {
    const nearby = previous.filter(points => axisDistance(points.at(-1)!, at, grid) <= 1);
    const track = nearby.length === 1 && positions.filter(other => axisDistance(nearby[0]!.at(-1)!, other, grid) <= 1).length === 1
      ? nearby[0]! : [];
    return [...track.slice(-63), at];
  });
}

function forecastTracks(tracks: readonly number[][]): number[] {
  return tracks.flatMap(track => {
    for (let size = Math.min(9, track.length - 1); size >= 2; size--) {
      const suffix = track.slice(-size), next = new Set<number>();
      for (let start = 0; start + size < track.length; start++) {
        if (suffix.every((cell, index) => cell === track[start + index])) next.add(track[start + size]!);
      }
      if (next.size === 1) return [...next];
    }
    return [];
  });
}

function movingRails(rows: NativeRows, grid: Grid) {
  const { box, pitch, columns, size } = grid;
  return geometricComponents(rows).flatMap(({ bbox: [l,t,r,b], color }) => {
    const w = r - l + 1, h = b - t + 1;
    if (color !== grid.enemy || l < box[0] || t < box[1] || r > box[2] || b > box[3]
      || w % pitch || h % pitch || (l - box[0]) % pitch || (t - box[1]) % pitch) return [];
    const x = (l - box[0]) / pitch, y = (t - box[1]) / pitch;
    const cx = l + Math.floor(w / 2), cy = t + Math.floor(h / 2);
    if (grid.rail === undefined || rows[cy]?.[cx] !== grid.rail) return [];
    const headings = directions.filter(([, dx, dy]) => rows[cy + dy]?.[cx + dx] === grid.rail);
    if (headings.length !== 1) return [];
    const [, dx, dy] = headings[0]!;
    const next: number[] = [], cells: number[] = [];
    for (let j = 0; j < h / pitch; j++) for (let i = 0; i < w / pitch; i++) {
      cells.push((y + j) * columns + x + i);
      const col = x + i + dx, at = (y + j + dy) * columns + col;
      if (col >= 0 && col < columns && at >= 0 && at < size) next.push(at);
    }
    return [{ id: [w, h, dx ? 'row' : 'column', dx ? y : x].join(','), at: y * columns + x, next, cells }];
  });
}

function updateRailClock(rows: NativeRows, grid: Grid, prior?: RailClock): Pick<RailClock, 'turn' | 'rails'> {
  const turn = (prior?.turn ?? -1) + 1;
  const rails: Record<string, RailTrack> = {};
  const items = movingRails(rows, grid);
  for (const item of items) {
    if (items.filter(candidate => candidate.id === item.id).length !== 1) continue;
    const previous = prior?.rails[item.id], moved = previous && previous.at !== item.at;
    const shifted = moved ? [...previous.shifted.slice(-3), turn] : previous?.shifted ?? [];
    const diff = shifted.length >= 2 ? shifted.at(-1)! - shifted.at(-2)! : 0;
    const repeat = shifted.length >= 3 && diff === shifted.at(-2)! - shifted.at(-3)!
      || shifted.length === 2 && diff === shifted[0] ? diff : 0;
    const retained = previous?.period && (!moved || diff % previous.period === 0) ? previous.period : 0;
    const period = retained || repeat;
    rails[item.id] = { at: item.at, shifted, ...(period ? { period } : {}) };
  }
  return { turn, rails };
}

function initialTiming(rows: NativeRows, grid: Grid, last: Reading): Timing | undefined {
  if (!grid.mechanisms) return undefined;
  return { start: last.position, patrols: updateTracks([], last.sentries ?? [], grid),
    walls: updateTracks([], last.obstacles, grid), scannedPads: [],
    ...(grid.sentryPatterns ? { clock: { ...updateRailClock(rows, grid), crossed: [], visits: [last.position], scans: [] } } : {}) };
}

function scheduledRailHazards(rows: NativeRows, grid: Grid, clock: NonNullable<Timing['clock']>) {
  return movingRails(rows, grid).flatMap(item => {
    const track = clock.rails[item.id];
    return track?.period && (clock.turn + 1 - track.shifted.at(-1)!) % track.period !== 0 ? [] : item.next;
  });
}

function chooseTimed({ grid, last, timing, consecutiveWaits }: State, path: Walk[] | null): Choice | null {
  const pulse = (target: number, kind: 'pulse' | 'wait', selectedBy:string): Choice =>
    ({ action: { action_ref: 'ACTION5', data: {} }, kind, target, uncertain: true,selectedBy });
  const pending = timing?.pendingPad;
  if (pending !== undefined && axisDistance(last.position, pending, grid) === 1 && !hazardOnNextMove(last, pending)) {
    const move = directions.find(([, dx, dy]) => dx + dy * grid.columns === pending - last.position);
    if (move) return { action: { action_ref: move[0], data: {} }, kind: 'move', target: pending, uncertain: true,selectedBy:'pending_scanned_pad' };
  }
  const first = path?.[0];
  let avoided:Choice['avoided'];
  if (first && (hazardOnNextMove(last, first.target) || first.entry !== undefined && hazardOnNextMove(last, first.entry))) {
    if (!last.nextHazards?.includes(last.position) && consecutiveWaits < 4) return pulse(first.target, 'wait','wait_predicted_hazard');
    avoided={target:first.entry??first.target,blocked:!!last.closedDoors?.includes(first.entry??first.target),threatened:true};
    path = route(last, grid, true);
  }
  const next = path?.[0];
  if (!next) return null;
  const { target, entry } = next, contact = entry ?? target;
  if (last.closedDoors?.includes(contact) && last.charges) return pulse(contact, 'pulse','pulse_closed_passage');
  const pad = grid.mechanisms?.pads[contact];
  if (pad && last.landings?.[contact] === undefined && !last.closedDoors?.length && last.charges
    && !timing?.scannedPads.includes(contact)) return pulse(contact, 'pulse','scan_unmeasured_marker');
  return { action: { action_ref: next.action, data: {} }, kind: 'move', target,selectedBy:'timed_route',
    uncertain: !last.memory[target] || !!pad && last.landings?.[contact] === undefined,
    ...(avoided?{avoided}:{}),
    ...(entry === undefined ? {} : { entry }) };
}

function chooseWithPulseReserve(local: State, path: Walk[] | null, destination: number): Choice | null {
  const { grid, last, consecutiveWaits } = local;
  const clock = local.timing!.clock!;
  const first = path?.[0];
  const contact = first ? first.entry ?? first.target : last.position;
  const canScan = last.charges > 0 && !last.nextHazards?.includes(last.position);
  const closed = !!last.closedDoors?.includes(contact);
  const reveal = clock.crossed.length > 0 && !last.risk.includes(last.position)
    && !clock.scans.some(cell => axisDistance(cell, last.position, grid) <= 2)
    && (!path || last.charges > 1 && path.slice(0, 5).filter(leg => !last.memory[leg.target]).length >= 2);
  if (canScan && (closed || reveal)) {
    return { action: { action_ref: 'ACTION5', data: {} }, kind: 'pulse', target: closed ? contact : last.position, uncertain: true,selectedBy:closed?'pulse_closed_passage':'reveal_unmapped_route' };
  }
  if (!first) return null;
  const hazardous = closed || hazardOnNextMove(last, first.target) || hazardOnNextMove(last, contact);
  const move = ({ action, target, entry }: Walk,selectedBy:string): Choice => ({
    action: { action_ref: action, data: {} }, kind: 'move', target,selectedBy,
    uncertain: !last.memory[target] || !!grid.mechanisms?.pads[entry ?? target] && last.landings?.[entry ?? target] === undefined,
    ...(entry === undefined ? {} : { entry }),
  });
  if (!hazardous) return move(first,'weighted_safe_route');
  const [x, y] = coordinate(last.position, grid);
  if (!last.nextHazards?.includes(last.position) && consecutiveWaits < 12) {
    if (!last.charges) return { action: { action_ref: 'ACTION5', data: {} }, kind: 'wait', target: contact, uncertain: true,selectedBy:'wait_exhausted_reserve' };
    const hold = directions.find(([, dx, dy]) => {
      const next = (y + dy) * grid.columns + x + dx;
      return x + dx >= 0 && x + dx < grid.columns && y + dy >= 0 && next < grid.size && last.memory[next] === 'wall';
    });
    if (hold) return { action: { action_ref: hold[0], data: {} }, kind: 'wait', target: contact, uncertain: true,selectedBy:'preserve_pulse_reserve' };
  }
  const alternate = route(last, grid, true, destination, local.timing?.clock)?.[0];
  if (alternate && !last.closedDoors?.includes(alternate.entry ?? alternate.target)) return {...move(alternate,'protected_alternate'),
    avoided:{target:contact,blocked:closed,threatened:hazardOnNextMove(last,first.target)||hazardOnNextMove(last,contact)}};
  const refuge = directions.flatMap(([action, dx, dy]) => {
    const target = (y + dy) * grid.columns + x + dx;
    return x + dx >= 0 && x + dx < grid.columns && y + dy >= 0 && target < grid.size && last.memory[target] === 'free'
      && !grid.mechanisms?.pads[target] && !last.closedDoors?.includes(target) && !hazardOnNextMove(last, target)
      ? [{ action, target }] : [];
  }).sort((a, b) => Number(last.risk.includes(a.target)) - Number(last.risk.includes(b.target))
    || axisDistance(a.target, contact, grid) - axisDistance(b.target, contact, grid))[0];
  return refuge ? move(refuge,'safe_refuge') : null;
}

function showsActor(rows: NativeRows, grid: Grid, position: number): boolean {
  const [left, top] = tile(grid, position);
  return !!grid.actorPixels?.every(([a, b]) => rows[top + b]?.[left + a] === grid.actor);
}

function forcedLanding(grid: Grid, entry: number, position: number, frames: readonly NativeRows[]): boolean {
  const arrow = grid.mechanisms?.pads[entry];
  if (!arrow || !grid.actorPixels || entry === position) return false;
  const [x, y] = coordinate(entry, grid), [u, v] = coordinate(position, grid), [dx, dy] = arrow;
  if (dx ? v !== y || (u - x) * dx <= 0 : u !== x || (v - y) * dy <= 0) return false;
  return frames.some(frame => showsActor(frame, grid, entry));
}

function restoredGridStart(local: State, choice: Choice, next: Reading): boolean {
  const { timing, last } = local;
  return !!timing && next.position === timing.start && last.position !== timing.start
    && choice.target !== timing.start && (next.charges > last.charges
      || !!timing.clock && axisDistance(last.position, timing.start, local.grid) > 1);
}

function choose({ grid, last, previousObstacle, consecutiveWaits, motions }: State, path: Walk[] | null): Choice | null {
  const next = path?.[0];
  if (!next) return null;
  const target = next.target, uncertain = !last.memory[target], obstacle = last.obstacle;
  const approaching = grid.actorPixels ? motions?.some(({ at, from }) => target === 2 * at - from && axisDistance(at, target, grid) === 1)
    : obstacle !== null && previousObstacle !== null && target === 2 * obstacle - previousObstacle;
  const wait = last.obstacles.includes(target) || approaching;
  if (last.charges && (!Object.keys(last.memory).some(i => Number(i) !== grid.goal && Number(i) !== last.position) || uncertain)) {
    return { action: { action_ref: 'ACTION5', data: {} }, kind: 'pulse', target, uncertain: true,selectedBy:'scan_before_unknown_step' };
  }
  if (wait) {
    if (consecutiveWaits >= 2 * Math.max(1, last.risk.length)) return null;
    return { action: { action_ref: 'ACTION5', data: {} }, kind: 'wait', target, uncertain: true,selectedBy:'wait_approaching_obstacle' };
  }
  return { action: { action_ref: next.action, data: {} }, kind: 'move', target, uncertain,selectedBy:'weighted_route' };
}

export type NavigationAcquisition = { epoch: number; grid: Grid | null; pulse?: string; movement?: string; won?: number };
export function acquireRevealedNavigation(previous: NavigationAcquisition | undefined, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, first: NativeRows, second: NativeRows): NavigationAcquisition | undefined {
  if (before.available_action_refs.includes('ACTION6')
    || !['ACTION5', ...directions.map(([id]) => id)].every(id => before.available_action_refs.includes(id))) return previous;
  if (previous?.won === before.levels_completed && previous.epoch === before.level_epoch - 1) return previous;
  const local = previous?.epoch === before.level_epoch ? previous : { epoch: before.level_epoch, grid: measure(first) };
  const { grid } = local;
  if (!grid || grid.mechanisms) return local;
  if (after.levels_completed > before.levels_completed) {
    return local.movement ? { ...local, won: after.levels_completed } : local;
  }
  if (before.level_epoch !== after.level_epoch || before.frame_hash === after.frame_hash) return local;
  const current = read(first, grid), next = current && read(second, grid, current);
  if (!current || !next) return local;
  const pulse = command.action_ref === 'ACTION5' && next.charges < current.charges
    && Object.keys(next.memory).length > Object.keys(current.memory).length;
  const movement = directions.some(([input, dx, dy]) => command.action_ref === input && next.position === current.position + grid.columns * dy + dx);
  return { ...local, ...(pulse ? { pulse: after.observation_ref } : {}), ...(movement ? { movement: after.observation_ref } : {}) };
}

export function projectRecalledNavigation(transfer: NavigationAcquisition, previous: State | undefined, observation: NativeObservation, rows: NativeRows) {
  if (!transfer.grid || !transfer.movement || transfer.won !== observation.levels_completed
    || transfer.epoch !== observation.level_epoch - 1) return null;
  const grid = previous?.grid ?? measure(rows) ?? measure(rows, transfer.grid);
  if (!grid || grid.actor !== transfer.grid.actor || grid.tint !== transfer.grid.tint || grid.mechanisms) return null;
  const last = read(rows, grid, previous?.last);
  if (!last) return null;
  const local: State = previous ? { ...previous, last, readingRef: observation.observation_ref } : { epoch: observation.level_epoch, score: observation.levels_completed, grid, last, readingRef: observation.observation_ref, previousObstacle: null,
    refs: transfer.pulse ? [transfer.pulse, transfer.movement] : [transfer.movement], consecutiveWaits: 0 };
  const path = route(last, grid), choice = choose(local, path);
  if (!choice) return null;
  return { local, choice, box: tile(grid, choice.target), goal: tile(grid, grid.goal),
    rationale: detailedNavigationChoice({ branch: choice.selectedBy ?? 'weighted_route', command: choice.action.action_ref,
      kind: choice.kind, from: coordinate(last.position, grid), target: coordinate(choice.target, grid), destination: coordinate(grid.goal, grid),
      uncertain: choice.uncertain, charges: last.charges, unknown: path?.filter(step => !last.memory[step.target]).length ?? Number(!last.memory[choice.target]),
      blocked: false, predictedDanger: !!last.nextHazards?.includes(choice.target), currentSafe: !last.nextHazards?.includes(last.position),
      waits: local.consecutiveWaits, ...(path ? { path: path.map(step => ({ target: coordinate(step.target, grid), cost: step.cost })) } : {}),
      ...(choice.avoided?{avoided:{...choice.avoided,target:coordinate(choice.avoided.target,grid)}}:{}),
      ...(local.openingSources?.[choice.target] ? { openingEvidence: local.openingSources[choice.target] } : {}),
      riskCells: last.risk.length, patrolCells: last.sentryRisk?.length ?? 0, failedEntrances: last.failedEntrances?.length ?? 0 }, local, path, 0,
      [observation.observation_ref, ...local.refs, ...(local.openingSources?.[choice.target] ? [local.openingSources[choice.target]!] : [])]),
    novelty: !previous && (!!grid.multipleSentries !== !!transfer.grid.multipleSentries || grid.size !== transfer.grid.size || grid.pitch !== transfer.grid.pitch) };
}

export function observeRecalledNavigation({ local, choice }: NonNullable<ReturnType<typeof projectRecalledNavigation>>,
  rows: NativeRows, ref: string) {
  const next = read(rows, local.grid, local.last);
  if (!next) return { matched: false, local, stopped: true };
  const matched = choice.kind === 'pulse' ? next.charges < local.last.charges && Object.keys(next.memory).length > Object.keys(local.last.memory).length
    : choice.kind === 'move' ? next.position === choice.target : null;
  let entryRejection: EntryRejection | null = null;
  if (choice.kind === 'move' && next.position === local.last.position
    && !next.obstacles.includes(choice.target) && !next.risk.includes(choice.target)) {
    next.memory[choice.target] = 'wall';
    if (local.readingRef) entryRejection = { from: local.last.position, target: choice.target, command: choice.action.action_ref,
      beforeRef: local.readingRef, afterRef: ref };
  }
  return { matched, stopped: false, local: { ...local, last: next, readingRef: ref, entryRejection,
    previousObstacle: next.obstacle !== local.last.obstacle ? local.last.obstacle : local.previousObstacle,
    previousObstacleRef: (next.obstacle !== local.last.obstacle ? local.readingRef : local.previousObstacleRef) ?? null,
    previousObstacleAfterRef: (next.obstacle !== local.last.obstacle ? ref : local.previousObstacleAfterRef) ?? null,
    ...(local.grid.actorPixels ? { motions: track(local.last, next, local.grid, local.motions, local.readingRef, ref) } : {}),
    refs: [...local.refs.slice(-4), ref], consecutiveWaits: choice.kind === 'wait' ? local.consecutiveWaits + 1 : 0 } };
}

function noteMeasuredOpenings(local: State, next: Reading, ref: string) {
  const sources = Object.entries(next.memory).flatMap(([cell, value]) => {
    const at = Number(cell);
    return value === 'free' && local.last.memory[at] !== 'free' ? [[at, ref] as const] : [];
  });
  if (next.position !== local.last.position && !local.openingSources?.[next.position]) sources.push([next.position, ref]);
  return sources.length ? { openingSources: { ...local.openingSources, ...Object.fromEntries(sources) } } : {};
}

function acquireNavigationStep(local: State, choice: Choice, after: NativeObservation,
  second: NativeRows, frames: readonly NativeRows[], beforeRef: string) {
  const next = read(second, local.grid, local.last);
  if (!next) return null;
  const contact = choice.entry ?? choice.target, timing = local.timing;
  const reset = restoredGridStart(local, choice, next);
  const ejected = !reset && choice.kind === 'move' && next.position !== local.last.position
    && forcedLanding(local.grid, contact, next.position, frames);
  if (ejected && next.landings) next.landings[contact] = next.position;
  if (reset) next.failedEntrances = [...new Set([...(next.failedEntrances ?? []), contact])];
  const clock = timing?.clock;
  const didNotEnter = next.position === local.last.position || !!clock && next.position !== contact && frames.length > 0
    && !frames.some(frame => showsActor(frame, local.grid, contact));
  let entryRejection: EntryRejection | null = null;
  if (!reset && !ejected && choice.kind === 'move' && didNotEnter
    && !next.obstacles.includes(contact) && !next.risk.includes(contact) && !next.closedDoors?.includes(contact)
    && (!timing || !local.last.sentries?.includes(contact) && !next.sentries?.includes(contact))) {
    next.memory[contact] = 'wall';
    if (next.position === local.last.position) entryRejection = { from: local.last.position, target: contact,
      command: choice.action.action_ref, beforeRef, afterRef: after.observation_ref };
  }
  const scanned = !reset && choice.kind === 'pulse' && !!local.grid.mechanisms?.pads[contact];
  const entered = clock && !reset && next.position !== local.last.position && local.grid.mechanisms?.doors[next.position] !== undefined
    && !clock.crossed.includes(next.position) ? { gate: next.position, from: local.last.position } : undefined;
  const left = clock?.gateEntry && next.position !== clock.gateEntry.gate ? clock.gateEntry : undefined;
  const crossed = clock && !reset && left && next.position !== left.from ? [...clock.crossed, left.gate] : reset ? [] : clock?.crossed ?? [];
  const gateEntry = reset ? undefined : entered ?? (left ? undefined : clock?.gateEntry);
  const selectedGate = choice.kind === 'pulse' && local.last.closedDoors?.includes(contact) ? contact : clock?.gateGoal;
  const gateGoal = reset || selectedGate !== undefined && crossed.includes(selectedGate) ? undefined : selectedGate;
  const visits = !clock || reset ? [next.position] : next.position === local.last.position
    ? clock.visits : [...clock.visits.slice(-31), next.position];
  const scans = !clock || reset ? [] : choice.kind === 'pulse' && next.charges < local.last.charges
    ? [...clock.scans, local.last.position] : clock.scans;
  const direction = directions.find(([input]) => input === choice.action.action_ref);
  const heldWall = direction ? local.last.position + direction[1] + direction[2] * local.grid.columns : -1;
  const stationary = choice.kind === 'wait' && direction && !reset && local.refs.length > 0
    && next.position === local.last.position && next.charges === local.last.charges
    && local.last.memory[heldWall] === 'wall' && visibleStaticWall(second, local.grid, heldWall)
    ? { input: choice.action.action_ref, at: next.position, wall: heldWall,
      before: beforeRef, after: after.observation_ref } : local.stationary;
  // A door is stored as free terrain even while closed. Only its measured
  // closed-to-open edge can explain a new first step after a stationary wait.
  const openedDoors = !reset && choice.kind === 'wait' && choice.action.action_ref === 'ACTION5' && next.position === local.last.position
    && local.last.obstacles.includes(contact) && next.obstacles.includes(contact)
    ? local.last.closedDoors?.filter(cell => cell !== contact && local.grid.mechanisms?.doors[cell] !== undefined
      && next.closedDoors && !next.closedDoors.includes(cell)) : undefined;
  const waitOpening: WaitOpening | null = openedDoors?.length ? {
    from: local.last.position, crossing: contact, doors: openedDoors, command: choice.action.action_ref,
    beforeRef, afterRef: after.observation_ref,
  } : null;
  const state: State = { ...local, ...(waitOpening || local.waitOpening ? { waitOpening } : {}), ...noteMeasuredOpenings(local, next, after.observation_ref), ...(stationary ? { stationary } : {}), score: after.levels_completed, last: next, readingRef: after.observation_ref, entryRejection,
    previousObstacle: next.obstacle !== local.last.obstacle ? local.last.obstacle : local.previousObstacle,
    previousObstacleRef: (next.obstacle !== local.last.obstacle ? beforeRef : local.previousObstacleRef) ?? null,
    previousObstacleAfterRef: (next.obstacle !== local.last.obstacle ? after.observation_ref : local.previousObstacleAfterRef) ?? null,
    ...(local.grid.actorPixels ? { motions: track(local.last, next, local.grid, local.motions, beforeRef, after.observation_ref) } : {}),
    ...(timing ? { timing: { start: timing.start, patrols: updateTracks(reset ? [] : timing.patrols, next.sentries ?? [], local.grid),
      walls: updateTracks(reset ? [] : timing.walls, next.obstacles, local.grid),
      scannedPads: reset ? [] : scanned ? [...timing.scannedPads, contact] : timing.scannedPads,
      ...(clock ? { clock: { ...updateRailClock(second, local.grid, reset ? undefined : clock), crossed, visits, scans,
        ...(gateGoal === undefined ? {} : { gateGoal }), ...(gateEntry ? { gateEntry } : {}) } } : {}),
      ...(scanned ? { pendingPad: contact } : {}) } } : {}),
    refs: [...local.refs.slice(-4), after.observation_ref],
    consecutiveWaits: choice.kind === 'wait' ? local.consecutiveWaits + 1 : 0 };
  const opened = timing && local.last.closedDoors?.some(cell => !next.closedDoors?.includes(cell));
  return { state, ejected, ...(reset ? { reviewEvidence: 'The return restored the starting position and pulse reserve.' }
    : opened ? { reviewEvidence: 'The pulse changed a closed passage into an opening.' } : {}) };
}

function observedRailClearance(local: State, target: number, turns: number): boolean {
  const timing = local.timing, clock = timing?.clock;
  if (!clock || turns < 1) return false;
  const tracks = timing.walls.filter(track => track.includes(target));
  if (tracks.length !== 1) return false;
  const track = tracks[0]!, rails = Object.values(clock.rails).filter(rail => rail.at === track.at(-1));
  if (rails.length !== 1 || !rails[0]!.period) return false;
  const predictions = new Set<number>();
  for (let period = rails[0]!.period!; period <= Math.floor(track.length / 2); period += rails[0]!.period!) {
    const last = track.slice(-period), previous = track.slice(-2 * period, -period);
    if (new Set(last).size > 1 && last.every((cell, i) => cell === previous[i])) predictions.add(last[(turns - 1) % period]!);
  }
  return predictions.size === 1 && !predictions.has(target);
}

function knownWalkCell(local: State, reading: Reading, target: number, turns: number): boolean {
  const clearance = observedRailClearance(local, target, turns);
  return reading.memory[target] === 'free' && !reading.sentryRisk?.includes(target) && !reading.sentries?.includes(target)
    && (!reading.risk.includes(target) || clearance)
    && (!reading.obstacles.includes(target) || turns > 1 && clearance)
    && (!reading.nextHazards?.includes(target) || turns > 1 && clearance);
}

// Hazard avoidance may select a different already measured route. Its known
// prefix belongs to that selected access, not to the discarded initial path.
function selectedNavigationPath(local: State, choice: Choice, initial: Walk[] | null, destination: number): Walk[] | null {
  if (choice.kind !== 'move') return null;
  const matches = (path: Walk[] | null) => path?.[0]?.action === choice.action.action_ref
    && path[0].target === choice.target && path[0].entry === choice.entry;
  if (matches(initial)) return initial;
  const alternate = route(local.last, local.grid, true, destination, local.timing?.clock);
  return matches(alternate) ? alternate : null;
}

function navigationDestination({ grid, last, timing }: State): number {
  const clock = timing?.clock;
  const door = clock ? clock.gateGoal ?? (last.charges
    ? last.closedDoors?.find(cell => !clock.crossed.includes(cell)) : undefined) : undefined;
  const gateEntry = clock?.gateEntry;
  const across = gateEntry?.gate === last.position ? gateEntry.gate * 2 - gateEntry.from : undefined;
  return across === undefined ? door ?? grid.goal : last.landings?.[across] ?? across;
}

function exitTile(rows: NativeRows, grid: Grid): number[] {
  const [left, top, right, bottom] = tile(grid, grid.goal);
  return rows.slice(top, bottom + 1).flatMap(row => row.slice(left, right + 1));
}

function guardedExitAfterProbe(local: State, choice: Choice, rows: NativeRows, initial: Walk[] | null,
  destination: number, remaining: number): { walk: Walk[]; surface: number[] } | null {
  const { grid, last } = local;
  if (remaining < 2 || !local.timing?.clock || destination !== grid.goal || !choice.uncertain || choice.entry !== undefined
      || last.memory[choice.target] !== undefined || grid.mechanisms?.pads[choice.target] || grid.mechanisms?.doors[choice.target] !== undefined
      || grid.mechanisms?.pads[grid.goal] || grid.mechanisms?.doors[grid.goal] !== undefined) return null;
  const walk = selectedNavigationPath(local, choice, initial, destination);
  if (walk?.length !== 2 || walk[1]!.target !== grid.goal || walk[1]!.entry !== undefined
      || !knownWalkCell(local, last, grid.goal, 1) || !knownWalkCell(local, last, grid.goal, 2)) return null;
  const bounds = tile(grid, grid.goal);
  const marker = geometricComponents(rows).filter(part => !part.rectangular && part.color !== grid.base && part.color !== grid.tint
    && part.bbox.every((position, axis) => position === bounds[axis]));
  return marker.length === 1 ? { walk, surface: exitTile(rows, grid) } : null;
}

function exitAfterProbeStillVisible(local: State, rows: NativeRows, expected: readonly number[]): boolean {
  const actual = exitTile(rows, local.grid);
  return navigationDestination(local) === local.grid.goal && actual.length === expected.length
    && actual.every((ink, index) => ink === expected[index]);
}

function guardedHold(local: State, choice: Choice, rows: NativeRows, remaining: number): GuardedHold | null {
  const role = local.stationary, clock = local.timing?.clock;
  if (choice.kind !== 'wait' || !role || !clock || role.input !== choice.action.action_ref
    || role.at !== local.last.position || local.last.memory[role.wall] !== 'wall' || !visibleStaticWall(rows, local.grid, role.wall)
    || !local.refs.includes(role.after) || role.before === role.after
    || local.last.nextHazards?.includes(role.at) || !local.last.obstacles.includes(choice.target)) return null;
  const rails = movingRails(rows, local.grid).filter(item => item.cells.includes(choice.target));
  if (rails.length !== 1) return null;
  const rail = rails[0]!, track = clock.rails[rail.id], period = track?.period;
  if (!period || period < 2 || track.at !== rail.at || !track.shifted.length) return null;
  const count = Math.min(remaining, maximumCommittedActions, period - (clock.turn - track.shifted.at(-1)!) % period);
  return count > 1 ? { role: { ...role }, rail: rail.id, period, count, target: choice.target } : null;
}

function carriesCompletedNavigation(local: State | null, observation: NativeObservation): boolean {
  const completed = local?.completed, scope = observation.observation_ref.split(':epoch:', 1)[0]! + ':epoch:';
  return !!completed && completed.epoch === observation.level_epoch - 1 && completed.score === observation.levels_completed
    && completed.before !== completed.after && completed.before.startsWith(scope) && completed.after.startsWith(scope)
    && completed.inputs.length === observation.available_action_refs.length
    && completed.inputs.every(input => observation.available_action_refs.includes(input));
}

function navigationChoice(proposal: Proposal, index: number): Choice {
  if (index === 0 && proposal.exitAfterProbe) return proposal.choice;
  const leg = proposal.walk?.[index];
  return leg ? { action: proposal.actions[index]!, kind: 'move', target: leg.target, uncertain: false,
    ...(leg.entry === undefined ? {} : { entry: leg.entry }) } : { ...proposal.choice, action: proposal.actions[index]! };
}

function explainNavigationStep({ grid, last, openingSources }: State, choice: Choice, destination: number, from: number,
  leg?: Walk, candidateRoute?: readonly Walk[] | null) {
  const next = leg?.target ?? choice.target, entrance = leg?.entry ?? choice.entry ?? next;
  const goal = destination === grid.goal ? 'the exit' : 'the next marked passage';
  const location = (index: number) => gridLocation(index, grid);
  if (choice.kind === 'pulse' && !leg) return {
    why: last.closedDoors?.includes(entrance) ? 'A closed passage blocks this approach. A pulse can test whether the passage opens.'
      : grid.mechanisms?.pads[entrance] ? `The directional marker at ${location(entrance)} is visible. A pulse can reveal more of the area before entering it.`
        : `The next stretch toward ${goal} contains unverified cells. The reserve shows ${last.charges} ${last.charges === 1 ? 'pulse' : 'pulses'} available to reveal the nearby layout.`,
    expected: 'Compare the cells around the piece and check how many pulses remain.',
  };
  if (choice.kind === 'wait' && !leg) return {
    why: choice.action.action_ref === 'ACTION5' ? 'A moving obstacle threatens the next crossing. Observe its next position before committing to the move.'
      : 'The path is temporarily blocked. A direction into the adjacent wall can advance the board while preserving the pulse reserve.',
    expected: 'Check that the piece holds position, and compare the obstacle’s old and new positions.',
  };
  const marker = grid.mechanisms?.pads[entrance];
  if (marker) {
    const knownLanding = last.landings?.[entrance];
    const direction = marker[0] ? marker[0] < 0 ? 'left' : 'right' : marker[1] < 0 ? 'up' : 'down';
    return knownLanding === undefined ? {
      why: `The route toward ${goal} passes through the marker at ${location(entrance)}. It points ${direction}, so SIC tests whether it redirects the piece and where it lands.`,
      expected: 'Look for the piece on the marker, then check whether it stays there or continues in the indicated direction.',
    } : {
      why: `The marker at ${location(entrance)} previously led to ${location(knownLanding)}. The current route uses that landing to continue toward ${goal}.`,
      expected: `Check whether the piece again lands at ${location(knownLanding)} after crossing the marker.`,
    };
  }
  const gap = axisDistance(next, destination, grid);
  const reason = gap < axisDistance(from, destination, grid)
    ? `The known opening at ${location(next)} brings the piece closer to ${goal}.`
    : `The route to ${goal} uses the measured opening at ${location(next)} as a detour around the direct approach.`;
  if (choice.uncertain && !leg) {
    const first = candidateRoute?.[0];
    const route = first && first.action === choice.action.action_ref && first.target === next && first.entry === choice.entry
      ? candidateRoute : undefined;
    const unknown = route?.filter(step => last.memory[step.target] === undefined).length;
    const why = route && unknown ? `The model ranks routes by movement, unknown tiles and recorded danger. Its lowest-cost route to ${goal} takes ${route.length} ${route.length === 1 ? 'move' : 'moves'} through ${unknown} unverified ${unknown === 1 ? 'tile' : 'tiles'}. It starts by testing entry at ${location(entrance)}.`
      : `Entry at ${location(entrance)} is unverified. SIC tests this step toward ${goal} before relying on it.`;
    return {
      why,
      expected: `Check whether the piece enters ${location(entrance)}. A successful entry confirms this step of the route.`,
      boardFocus: [{ label: 'Unverified entrance', box: tile(grid, entrance) },
        { label: 'Destination of the route', box: tile(grid, destination) }],
    };
  }
  return {
    why: next === grid.goal ? 'The exit is the next tile on the measured route.' : reason,
    expected: next === grid.goal ? 'Check the piece at the marked exit and whether the game advances.'
      : `Check that the piece reaches ${location(next)} and the next part of the route stays open.`,
    ...(openingSources?.[next] ? { primaryEvidence: openingSources[next] } : {}),
  };
}

/** Narrative capture of the exact occupancy/forecast/approach predicates used
 * by choose, chooseTimed and chooseWithPulseReserve. It never changes a choice. */
function capturedObstacleGate(local: State, checkedCells: readonly number[]): GridObstacleGate | null {
  if (!local.readingRef) return null;
  const { grid, last, timing } = local, checked = [...new Set(checkedCells)];
  const motions = timing ? [] : grid.actorPixels ? local.motions ?? []
    : last.obstacle !== null && local.previousObstacle !== null
      ? [{ from: local.previousObstacle, at: last.obstacle, beforeRef: local.previousObstacleRef, afterRef: local.previousObstacleAfterRef }] : [];
  const approaching = !timing && checked.some(target => grid.actorPixels
    ? local.motions?.some(({ at, from }) => target === 2 * at - from && axisDistance(at, target, grid) === 1)
    : last.obstacle !== null && local.previousObstacle !== null && target === 2 * last.obstacle - local.previousObstacle);
  return { mode: timing ? 'timed' : 'classic', capturedRef: local.readingRef,
    checked: checked.map(cell => coordinate(cell, grid)),
    occupied: checked.filter(cell => last.obstacles.includes(cell)).map(cell => coordinate(cell, grid)),
    patrol: timing ? checked.filter(cell => last.sentries?.includes(cell)).map(cell => coordinate(cell, grid)) : [],
    projected: timing ? checked.filter(cell => last.nextHazards?.includes(cell)).map(cell => coordinate(cell, grid)) : [],
    approaching: !!approaching, neighborRequired: !!grid.actorPixels,
    motions: motions.flatMap(motion => motion.beforeRef && motion.afterRef ? [{ from: coordinate(motion.from, grid),
      at: coordinate(motion.at, grid), beforeRef: motion.beforeRef, afterRef: motion.afterRef }] : []) };
}

function detailedNavigationChoice(facts: GridChoiceFacts, local: State, path: readonly Walk[] | null | undefined,
  stepIndex: number, evidence: readonly string[], initialPath: readonly Walk[] | null | undefined = path) {
  const { grid, last, timing } = local;
  const cell = ([x, y]: NativePoint) => y * grid.columns + x;
  const from = cell(facts.from), target = cell(facts.target), entry = cell(facts.marker ?? facts.target);
  // A held command does not consume a movement leg.
  const remaining = path?.slice(facts.kind === 'move' ? stepIndex : 0) ?? null;
  const remainingRoute = remaining?.map(leg => ({ target: coordinate(leg.target, grid), known: last.memory[leg.target] === 'free',
    ...(leg.entry === undefined ? {} : { entry: coordinate(leg.entry, grid) }),
    ...(leg.cost === undefined ? {} : { cost: leg.cost }) })) ?? null;
  const direction = directions.find(([command]) => command === facts.command);
  const adjacent = direction ? from + direction[1] + direction[2] * grid.columns : undefined;
  const holdingWall = facts.kind === 'wait' && adjacent !== undefined && last.memory[adjacent] === 'wall'
    ? coordinate(adjacent, grid) : null;
  const first = initialPath?.[0];
  const initialChecked = first ? [first.target, first.entry ?? first.target] : [entry, target];
  const obstacleGate = stepIndex === 0 && facts.kind !== 'pulse'
    ? capturedObstacleGate(local, facts.kind === 'wait' ? initialChecked : [target, entry]) : null;
  const avoidedGate = facts.avoided ? capturedObstacleGate(local, initialChecked) : null;
  const rejected = local.entryRejection;
  const entryRejection = facts.kind === 'move' && stepIndex === 0 && rejected && rejected.afterRef === local.readingRef
    && rejected.from === from && rejected.target !== entry && last.memory[rejected.target] === 'wall'
    ? { ...rejected, from: coordinate(rejected.from, grid), target: coordinate(rejected.target, grid), mapValue: 'wall' as const } : null;
  const previous = local.waitOpening;
  const waitOpening = previous && previous.afterRef === local.readingRef && previous.from === from && facts.waits > 0
    && facts.kind === 'move' && facts.branch === 'timed_route' && !facts.avoided && stepIndex === 0
    && first?.target === target && first.action === facts.command && entry === target && previous.doors.includes(entry)
    && last.closedDoors && !last.closedDoors.includes(entry) && last.obstacles.includes(previous.crossing)
    && !hazardOnNextMove(last, entry)
    ? { from: facts.from, crossing: coordinate(previous.crossing, grid), opened: coordinate(entry, grid),
      command: previous.command, beforeRef: previous.beforeRef, afterRef: previous.afterRef } : null;
  const factsEvidence = [...new Set([...evidence,
    ...(waitOpening ? [waitOpening.beforeRef, waitOpening.afterRef] : []),
    ...[obstacleGate, avoidedGate].flatMap(gate => gate ? [gate.capturedRef, ...gate.motions.flatMap(motion => [motion.beforeRef, motion.afterRef])] : []),
    ...(entryRejection ? [entryRejection.beforeRef, entryRejection.afterRef] : [])])];
  const clock = timing?.clock;
  return revealedGridChoiceRationale({ ...facts, exit: coordinate(grid.goal, grid), entry: coordinate(entry, grid),
    readingRef: local.readingRef, obstacleGate, avoidedGate, entryRejection, ...(waitOpening ? { waitOpening } : {}),
    targetKnown: last.memory[target] === 'free', entryKnown: last.memory[entry] === 'free', stepIndex,
    remainingRoute, remainingUnknown: remainingRoute?.filter(leg => !leg.known).length ?? Number(!last.memory[target]),
    reserveSites: grid.charges, markerDirection: grid.mechanisms?.pads[entry] ?? null, holdingWall,
    obstacles: last.obstacles.map(index => coordinate(index, grid)), patrols: (last.sentries ?? []).map(index => coordinate(index, grid)),
    nextHazards: (last.nextHazards ?? []).map(index => coordinate(index, grid)),
    destinationClosed: !!last.closedDoors?.includes(cell(facts.destination)),
    pulseContext: clock ? { crossed: clock.crossed.length, nearbyScans: clock.scans.filter(index => axisDistance(index, from, grid) <= 2).length,
      unknownNextFive: path?.slice(0, 5).filter(leg => !last.memory[leg.target]).length ?? 0,
      atRecordedRisk: last.risk.includes(from), currentThreatened: !!last.nextHazards?.includes(from) } : null,
    remainingHold: facts.hold ? facts.hold.count - stepIndex : null }, factsEvidence) ?? gridChoiceRationale(facts, evidence);
}
function navigationDetailFocus(grid: Grid, from: number, entry: number, destination: number) {
  const reserve = grid.charges.map(([x, y]): NativeBox => [x, y, x, y]);
  return [{ label: 'Controlled piece before the command', box: tile(grid, from) },
    { label: 'Next entrance or crossing', box: tile(grid, entry) },
    { label: destination === grid.goal ? 'Marked exit' : 'Current route destination', box: tile(grid, destination) },
    { label: 'Map and pulse reserve', box: encloseReturnRegions(grid.box, reserve) }];
}

function nextNavigationHazards(local: State, rows: NativeRows): number[] {
  const timing = local.timing;
  return !timing ? [] : timing.clock
    ? [...scheduledRailHazards(rows, local.grid, timing.clock), ...forecastTracks(timing.patrols)]
    : forecastTracks([...timing.walls, ...timing.patrols]);
}

export function createSicNavigateRevealedGrid(): NativeFamily<Proposal> {
  let state: State | null = null;
  // Per-return state is private to this prefix. Only record publishes acquired facts.
  const prefixReturns = new WeakMap<Proposal, Map<number, { ref: string; state: State }>>();
  const prefixBasis = (proposal: Proposal, index: number, before: NativeObservation): State | null => {
    if (index === 0) return proposal.binding?.observation_ref === before.observation_ref ? proposal.local : null;
    const returned = prefixReturns.get(proposal)?.get(index - 1);
    return returned?.ref === before.observation_ref && returned.state.epoch === before.level_epoch
      && returned.state.score === before.levels_completed ? returned.state : null;
  };
  return {
    id: navigateRevealedGridId,
    async proposeInGroup(group, observation, rows, inputs, remaining, execution): Promise<Proposal | null> {
      if (group === observedPressureRecoveryGroup) {
        if (!carriesCompletedNavigation(state, observation)) return null;
        const proposal = await this.propose(observation, rows, inputs, remaining, execution), completed = state!.completed!;
        // The previous score proves the navigation role, not every candidate
        // shape on a new board. Rebind the same measured carrier and surface.
        return proposal?.local.grid.actor === completed.actor && proposal.local.grid.tint === completed.tint ? proposal : null;
      }
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (state?.epoch !== observation.level_epoch - 1 && !state?.grid.sentry && !state?.grid.sentryPatterns) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal?.local.grid.sentry || proposal?.local.grid.sentryPatterns ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !['ACTION5', ...directions.map(([id]) => id)].every(id => observation.available_action_refs.includes(id))) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const inherited = state?.epoch === observation.level_epoch - 1 ? state : null;
      const normal = prior?.grid ?? measure(rows);
      const grid = normal ?? (inherited ? measure(rows, inherited.grid) : null);
      if (!grid) return null;
      const last = read(rows, grid, prior?.last);
      if (!last) return null;
      const timing = prior?.timing ?? initialTiming(rows, grid, last);
      if (timing) last.nextHazards = [...new Set(timing.clock
        ? [...forecastTracks(timing.patrols), ...scheduledRailHazards(rows, grid, timing.clock)]
        : forecastTracks([...timing.walls, ...timing.patrols]))];
      const local: State = prior ? { ...prior, last, readingRef: observation.observation_ref } : { epoch: observation.level_epoch, score: observation.levels_completed, grid, last, readingRef: observation.observation_ref, previousObstacle: null,
        refs: !normal && inherited ? inherited.refs : [], consecutiveWaits: 0, ...(timing ? { timing } : {}),
        ...(inherited?.completed ? { completed: inherited.completed } : {}) };
      const destination = navigationDestination(local);
      const path = route(last, grid, false, destination, timing?.clock), choice = timing ? grid.sentryPatterns
        ? chooseWithPulseReserve(local, path, destination) : chooseTimed(local, path) : choose(local, path);
      if (!choice) return null;
      const hold = guardedHold(local, choice, rows, remaining);
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...new Set([
        ...local.refs, ...(hold ? [hold.role.before, hold.role.after] : []), ...(carriesCompletedNavigation(local, observation) ? [local.completed!.before, local.completed!.after] : []),
      ].filter(v => v !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const target = tile(grid, choice.target), offer = { input: choice.action.action_ref, expected: center(target), evidence };
      const known = choice.kind === 'move' && !choice.uncertain;
      const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence, probe: known ? null : offer,
        access: known ? offer : null, interaction: null });
      if (!selected) return null;
      const waiting = grid.multipleSentries && last.charges > 0 ? 'Send a pulse to observe the next positions of the moving obstacles'
        : last.obstacles.length > 1 ? 'Check the next positions of the moving obstacles before crossing'
          : 'Check the next phase of the moving obstacle before crossing';
      const traversing = last.sentryRisk?.length ? 'Follow the route through observed open cells while avoiding observed patrol areas'
        : 'Follow the route through observed open cells';
      const contact = choice.entry ?? choice.target, pad = grid.mechanisms?.pads[contact];
      const situation = choice.kind === 'pulse' && last.closedDoors?.includes(contact) ? 'Test the pulse at the visible closed passage'
        : choice.kind === 'pulse' ? 'Reveal nearby cells before taking an uncertain route'
          : choice.kind === 'wait' && choice.action.action_ref !== 'ACTION5' ? 'Advance the obstacle phase without spending a pulse'
            : choice.kind === 'wait' && timing ? 'Let the moving obstacle pass before crossing'
            : choice.kind === 'wait' ? waiting : pad && choice.uncertain ? 'Test the landing from the directional marker'
              : choice.uncertain ? 'Test the next unconfirmed cell on the route' : traversing;
      const parent = 'G_official_completion';
      const objective = { kind: 'navigate_with_partially_revealed_terrain', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['controlled_sprite', 'revealed_cells', 'moving_obstacle', 'exit'], parentObjective: parent, satisfactionContract: 'official_progress_at_visible_exit' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = navigateRevealedGridId + ':' + need.id, action = choice.action;
      const conditionalExit = guardedExitAfterProbe(local, choice, rows, path, destination, remaining);
      const walk: Walk[] = conditionalExit?.walk ?? [];
      const selectedPath = known ? selectedNavigationPath(local, choice, path, destination) : null;
      for (const leg of selectedPath?.slice(0, Math.min(remaining, maximumCommittedActions)) ?? []) {
        if (!knownWalkCell(local, last, leg.target, walk.length + 1)) break;
        if (timing && (leg.entry !== undefined || grid.mechanisms?.pads[leg.target] || grid.mechanisms?.doors[leg.target] !== undefined)) break;
        walk.push(leg);
      }
      const actions = walk.length > 1 ? walk.map(leg => ({ action_ref: leg.action, data: {} }))
        : hold ? Array.from({ length: hold.count }, () => ({ ...action, data: { ...action.data } })) : [action];
      return {
        status: 'proposed', kind: navigateRevealedGridId, local, choice, needId: need.id,
        ...(walk.length > 1 ? { walk } : {}), ...(hold ? { hold } : {}),
        ...(conditionalExit ? { exitAfterProbe: conditionalExit.surface } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: actions.map((action, index) => ({ action, expected_after: choice.kind === 'move' ? tile(grid, walk[index]?.target ?? choice.target) : null,
          resolutionExplanation: { ...explainNavigationStep(local, choice, destination, walk[index - 1]?.target ?? last.position,
            index === 0 && conditionalExit ? undefined : walk[index], path),
            boardFocus: navigationDetailFocus(grid, walk[index - 1]?.target ?? last.position,
              walk[index]?.entry ?? choice.entry ?? walk[index]?.target ?? choice.target, destination),
            choice:(()=>{const leg=walk[index],target=leg?.target??choice.target,entry=leg?.entry??choice.entry??target;
              const pathForChoice=selectedPath??(path?.[0]?.target===choice.target&&path[0].action===choice.action.action_ref?path:null);
              return detailedNavigationChoice({branch:hold?'hold_observed_period':index>0?'continue_guarded_route':choice.selectedBy??'selected_route',
                command:action.action_ref,kind:leg?'move':choice.kind,from:coordinate(walk[index-1]?.target??last.position,grid),
                target:coordinate(target,grid),destination:coordinate(destination,grid),uncertain:index===0&&choice.uncertain,
                charges:last.charges,unknown:pathForChoice?.filter(item=>!last.memory[item.target]).length??Number(!last.memory[target]),
                blocked:!!last.closedDoors?.includes(entry),predictedDanger:!!last.nextHazards?.includes(entry),
                currentSafe:!last.nextHazards?.includes(last.position),waits:local.consecutiveWaits,
                ...(choice.avoided?{avoided:{...choice.avoided,target:coordinate(choice.avoided.target,grid)}}:{}),
                ...(pathForChoice?{path:pathForChoice.map(item=>({target:coordinate(item.target,grid),...(item.cost===undefined?{}:{cost:item.cost})}))}:{}),
                ...(grid.mechanisms?.pads[entry]?{marker:coordinate(entry,grid)}:{}),
                ...(last.landings?.[entry]===undefined?{}:{knownLanding:coordinate(last.landings[entry],grid)}),
                ...(local.openingSources?.[target]?{openingEvidence:local.openingSources[target]}:{}),
                ...(hold?{hold:{period:hold.period,count:hold.count,proof:hold.role.after}}:{}),
                riskCells:last.risk.length,patrolCells:last.sentryRisk?.length??0,failedEntrances:last.failedEntrances?.length??0},
                local, pathForChoice ?? (choice.kind !== 'move' ? path : null), index,
                [...new Set([...evidence,...(local.openingSources?.[target]?[local.openingSources[target]!]:[])])], path);})() } })),
        sicSituationCard: { strategy: selected.id, need: 'Find a passable route to the exit', situation, evidence, agenda: entries, mode,
          triggerCard: card, actor: tile(grid, last.position), target, exit: tile(grid, grid.goal),
          obstacle: last.obstacle === null ? null : tile(grid, last.obstacle),
          ...(last.obstacles.length > 1 ? { obstacles: last.obstacles.map(index => tile(grid, index)) } : {}),
          ...(last.sentries?.length ? { sentries: last.sentries.map(index => tile(grid, index)) } : {}),
          revealedWalls: Object.values(last.memory).filter(v => v === 'wall').length },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: selected.id, objective: { id, label: navigationPrimitives[selected.id], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    observePublicOutcome(before, after, command, first, second, frames = []) {
      const inherited = state;
      const scope = before.observation_ref.split(':epoch:', 1)[0]!;
      if (!inherited || inherited.epoch !== before.level_epoch - 1 || inherited.score === undefined
        || inherited.score + 1 !== before.levels_completed || before.level_epoch !== after.level_epoch
        || before.levels_completed !== after.levels_completed || before.state !== after.state || after.revision <= before.revision
        || !after.observation_ref.startsWith(scope + ':epoch:') || inherited.refs.length < 2
        || !inherited.refs.every(ref => ref.startsWith(scope + ':epoch:'))) return;
      const direction = directions.find(([action]) => action === command.action_ref);
      if (!direction || !before.available_action_refs.includes(command.action_ref)) return;
      const grid = measure(first, inherited.grid);
      if (!grid || !visibleLattice(second, grid)
        || measure(second) || measure(second, inherited.grid)) return;
      const [left, top, right, bottom] = tile(grid, grid.goal);
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        if (first[y]?.[x] !== second[y]?.[x]) return;
      }
      const previous = read(first, grid), next = previous && read(second, grid, previous);
      if (!previous || !next) return;
      const [, dx, dy] = direction, [x, y] = coordinate(previous.position, grid);
      const target = (y + dy) * grid.columns + x + dx;
      if (x + dx < 0 || x + dx >= grid.columns || target < 0 || target >= grid.size) return;
      // Only an ordinary cardinal step is reassociated here. A pad or passage
      // interaction keeps its own acquisition path, even if the carrier moved.
      if (grid.mechanisms) {
        const { pads, doors } = grid.mechanisms;
        if ([previous.position, target].some(cell => pads[cell] || doors[cell] !== undefined)) return;
        for (const cell of new Set([...Object.keys(pads), ...Object.keys(doors)].map(Number))) {
          const [l, t, r, b] = tile(grid, cell);
          for (let row = t; row <= b; row++) for (let column = l; column <= r; column++) {
            if (first[row]?.[column] !== second[row]?.[column]) return;
          }
        }
      }
      const moved = next.position === target;
      const blocked = next.position === previous.position && previous.memory[target] === undefined && next.memory[target] === 'wall';
      if ((!moved && !blocked) || next.charges !== previous.charges
        || Object.entries(previous.memory).some(([cell, value]) => next.memory[Number(cell)] !== value)) return;
      const timing = initialTiming(first, grid, previous);
      const local: State = { epoch: before.level_epoch, score: before.levels_completed, grid, last: previous, readingRef: before.observation_ref,
        previousObstacle: null, refs: [...inherited.refs.slice(-3), before.observation_ref], consecutiveWaits: 0,
        ...(timing ? { timing } : {}), ...(inherited.completed ? { completed: inherited.completed } : {}) };
      const choice: Choice = { action: command, kind: 'move', target, uncertain: previous.memory[target] === undefined };
      const acquired = acquireNavigationStep(local, choice, after, second, frames, before.observation_ref);
      if (acquired) state = acquired.state;
    },
    before(proposal, index, packet, current) {
      if (index > 0 && proposal.hold) {
        const basis = prefixBasis(proposal, index, current), hold = proposal.hold;
        const reading = basis && read(packet.frame_rows, basis.grid, basis.last);
        const hazards = basis ? nextNavigationHazards(basis, packet.frame_rows) : [];
        const admitted = !!basis && !!reading && reading.position === hold.role.at && reading.memory[hold.role.wall] === 'wall'
          && visibleStaticWall(packet.frame_rows, basis.grid, hold.role.wall)
          && reading.charges === proposal.local.last.charges && reading.obstacles.includes(hold.target)
          && basis.timing?.clock?.rails[hold.rail]?.period === hold.period && !hazards.includes(reading.position);
        return { admitted, reason: admitted ? 'stationary_control_still_blocked' : 'stationary_control_changed' };
      }
      if (index > 0 && proposal.walk) {
        const { local } = proposal, basis = prefixBasis(proposal, index, current);
        const reading = basis && read(packet.frame_rows, local.grid, basis.last), target = proposal.walk[index]!.target;
        const nextHazards = basis ? nextNavigationHazards(basis, packet.frame_rows) : [];
        const admitted = !!basis && local.epoch === current.level_epoch && reading?.position === proposal.walk[index - 1]!.target
          && knownWalkCell(basis, { ...reading, nextHazards }, target, 1)
          && (!proposal.exitAfterProbe || exitAfterProbeStillVisible(basis, packet.frame_rows, proposal.exitAfterProbe));
        return { admitted, reason: admitted ? 'next_grid_cell_still_open' : 'revealed_grid_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === current.observation_ref;
      return { admitted, reason: admitted ? 'revealed_grid_bound' : 'revealed_grid_changed' };
    },
    after(proposal, index, before, after, first, second, frames) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const local = proposal.walk || proposal.hold ? prefixBasis(proposal, index, before) : proposal.local, choice = navigationChoice(proposal, index);
      if (!local) return { matched: false, seal_prefix: true, reason: 'grid_preceding_return_missing' };
      const prior = index > 0 ? read(first, local.grid, local.last) ?? local.last : local.last;
      const next = read(second, local.grid, prior);
      if (!next) return { matched: false, seal_prefix: true, reason: 'grid_return_unreadable' };
      if (restoredGridStart(local, choice, next)) return { matched: false, seal_prefix: true, reason: 'crossing_restored_start' };
      const doorChanged = next.closedDoors?.some(cell => !prior.closedDoors?.includes(cell))
        || prior.closedDoors?.some(cell => !next.closedDoors?.includes(cell));
      const contact = choice.entry ?? choice.target;
      const probeLanding = choice.kind === 'move' && !!local.grid.mechanisms?.pads[contact]
        && prior.landings?.[contact] === undefined && next.position !== prior.position && next.position !== contact;
      const matched = proposal.hold ? next.position === prior.position && next.charges === prior.charges
        && visibleStaticWall(second, local.grid, proposal.hold.role.wall)
        : choice.kind === 'pulse' ? next.charges < local.last.charges
        && (!!doorChanged || Object.keys(next.memory).length > Object.keys(local.last.memory).length)
        : choice.kind === 'move' && !probeLanding ? next.position === choice.target : null;
      // A newly uncovered cell need not change an already observed route. Contradictions
      // and hazards still close the prefix; acquisition remains deferred to record.
      const terrainContradicted = (proposal.walk || proposal.hold) && Object.entries(next.memory).some(([cell, value]) =>
        prior.memory[Number(cell)] !== undefined && prior.memory[Number(cell)] !== value);
      const acquired = (proposal.walk || proposal.hold) && matched ? acquireNavigationStep(local, choice, after, second, frames ?? [], before.observation_ref) : null;
      if (acquired) {
        const prefix = prefixReturns.get(proposal) ?? new Map();
        prefix.set(index, { ref: after.observation_ref, state: acquired.state });
        prefixReturns.set(proposal, prefix);
        next.nextHazards = nextNavigationHazards(acquired.state, second);
      }
      const routeChanged = proposal.walk?.slice(index + 1).some((leg, offset) =>
        !knownWalkCell(acquired?.state ?? local, next, leg.target, offset + 1));
      const exitChanged = index === 0 && proposal.exitAfterProbe && (!acquired
        || !exitAfterProbeStillVisible(acquired.state, second, proposal.exitAfterProbe));
      const holdChanged = proposal.hold && (!next.obstacles.includes(proposal.hold.target)
        || next.nextHazards?.includes(next.position)
        || acquired?.state.timing?.clock?.rails[proposal.hold.rail]?.period !== proposal.hold.period);
      const seal = !matched || !!terrainContradicted || !!routeChanged || !!exitChanged || !!holdChanged || index + 1 >= proposal.actions.length;
      // The runtime defers record() until the prefix closes. Capture the
      // intermediate public return here without advancing the acquired state.
      const intermediate = proposal.hold && matched && prior.obstacles.includes(choice.target)
        ? { schema:'sic.crossing-wait.v1', beforeRef:before.observation_ref, afterRef:after.observation_ref,
          from:coordinate(prior.position,local.grid), to:coordinate(next.position,local.grid),
          crossing:coordinate(choice.target,local.grid), occupied:next.obstacles.includes(choice.target)
            || !!next.sentries?.includes(choice.target), charges:next.charges, changed:before.frame_hash!==after.frame_hash }
        : !seal && proposal.walk && choice.kind === 'move'
        ? gridRecord(local.grid, prior, next, choice.target, before.observation_ref, after.observation_ref)
        : undefined;
      return { matched, seal_prefix: seal, ...(intermediate ? { resolutionObservation: intermediate } : {}), reason: choice.kind === 'pulse' ? 'check_revealed_cells' : choice.kind === 'move'
        ? probeLanding ? 'check_directional_marker_landing' : matched ? 'observed_grid_step' : 'grid_step_contradicted' : proposal.hold ? 'verify_stationary_control_return' : 'observe_obstacle_phase' };
    },
    record(before, after, _action, first, second, proposal, index, frames) {
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const choice = navigationChoice(proposal, index);
      if (after.levels_completed === before.levels_completed + 1 && choice.kind === 'move' && choice.target === local.grid.goal) {
        state = { ...local, completed: { epoch: before.level_epoch, score: after.levels_completed,
          before: before.observation_ref, after: after.observation_ref, actor: local.grid.actor, tint: local.grid.tint,
          inputs: [...before.available_action_refs] } };
        const { grid, last } = local;
        const source = tile(grid, last.position);
        if (last.position !== grid.goal && read(first, grid)?.position === last.position) {
          const [left, top] = source;
          const pixels = grid.actorPixels ?? Array.from({ length: grid.pitch ** 2 }, (_, index): NativePoint =>
            [index % grid.pitch, Math.floor(index / grid.pitch)]).filter(([x, y]) => first[top + y]?.[left + x] === grid.actor);
          const witness = pixels.length > 1 && observedPatternArrival(first, frames ?? [],
            { source, destination: tile(grid, grid.goal), mask: pixels, ink: grid.actor });
          if (witness) return { events: [], resolutionCompletion: witness,
            resolutionObservation: { schema: 'sic.exit-arrival.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
              from: coordinate(last.position, grid), exit: coordinate(grid.goal, grid), frame: witness.frameIndex },
            reviewEvidence: 'The winning animation shows the controlled piece reach the marked exit.' };
        }
        return { events: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const acquired = acquireNavigationStep(local, choice, after, second, frames, before.observation_ref);
      if (!acquired) return { events: [] };
      state = acquired.state;
      const returned = acquired.state.last;
      if (acquired.ejected) {
        const { grid } = local, entry = choice.entry ?? choice.target, landing = returned.position;
        const next = { ...returned, nextHazards: nextNavigationHazards(state, second) };
        const destination = navigationDestination(state);
        const path = route(next, grid, false, destination, state.timing?.clock);
        const firstStep = path?.[0];
        const nextCell = firstStep && (firstStep.entry ?? firstStep.target);
        const continuation = nextCell === undefined
          ? path ? ' The landing reaches the route’s current target.' : ' The updated map has no candidate route from the landing to the current target.'
          : knownWalkCell(state, next, nextCell, 1) && !next.closedDoors?.includes(nextCell)
            ? ` The updated route can approach the observed open tile at ${gridLocation(nextCell, grid)}.`
            : ` The updated route first needs to check the tile at ${gridLocation(nextCell, grid)}.`;
        const comparison = observedTrackedRegions(frames, second, [
          { label: 'Directional marker entered', box: tile(grid, entry) },
          { label: 'Observed landing', box: tile(grid, landing) },
        ]);
        const entryFrame = frames.findIndex(frame => showsActor(frame, grid, entry));
        const resolutionAnimation = comparison && entryFrame >= 0 && entryFrame < comparison.frameIndex
          ? { ...comparison, beforeFrameIndex: entryFrame } : comparison;
        const earlierLanding = local.last.landings?.[entry];
        const changedLanding = earlierLanding !== undefined && earlierLanding !== landing;
        const contrast = changedLanding ? ` The previously observed landing was at ${gridLocation(earlierLanding, grid)}.` : '';
        const observed = `The animation shows the piece enter the marker at ${gridLocation(entry, grid)} and slide to ${gridLocation(landing, grid)}.${contrast}${continuation}`;
        return { events: [], reviewEvidence: observed,
          ...(comparison && !changedLanding && nextCell !== undefined && entryFrame >= 0 && entryFrame < comparison.frameIndex
            ? { resolutionObservation: { schema: 'sic.marker-landing.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
              entry: coordinate(entry, grid), landing: coordinate(landing, grid), next: coordinate(nextCell, grid),
              available: knownWalkCell(state, next, nextCell, 1) && !next.closedDoors?.includes(nextCell),
              entryFrame, frame: comparison.frameIndex } } : {}),
          resolutionFinding: { verdict: changedLanding ? 'refuted' : 'supported', observed },
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      if (!acquired.reviewEvidence && choice.kind === 'move' && choice.uncertain && returned.position === choice.target
        && local.last.position !== returned.position) {
        const { grid } = local;
        const observed = `The piece entered ${gridLocation(returned.position, grid)}. The return confirms that this step of the route is passable.`;
        const proof = observedTrackedRegions(frames, second, [
          { label: 'Piece before the command', box: tile(grid, local.last.position) },
          { label: 'Observed entry', box: tile(grid, returned.position) },
        ]);
        const resolutionObservation = gridRecord(grid, local.last, returned, choice.target,
          before.observation_ref, after.observation_ref);
        return { events: [], reviewEvidence: observed, resolutionObservation, ...(proof ? { resolutionAnimation: proof } : {}) };
      }
      const revealed = choice.kind === 'pulse' ? Object.keys(returned.memory).filter(key => local.last.memory[Number(key)] === undefined).length : 0;
      const reviewEvidence = acquired.reviewEvidence ?? (choice.kind === 'pulse'
        ? `The return revealed ${revealed} previously unknown ${revealed === 1 ? 'tile' : 'tiles'} and left ${returned.charges} ${returned.charges === 1 ? 'pulse' : 'pulses'}.`
        : choice.kind === 'wait' ? returned.position === local.last.position
          ? before.frame_hash === after.frame_hash ? 'The return showed the same positions.' : 'The controlled piece stayed in place as the scene changed.'
          : undefined
          : returned.position === choice.target ? 'The piece reached the projected tile.'
            : returned.position === local.last.position ? 'The piece stayed in place. The projected entry remains unverified.'
              : 'The piece landed on a different tile. The next route uses the observed position.');
      const focus = navigationDetailFocus(local.grid, local.last.position, choice.entry ?? choice.target, navigationDestination(local));
      const resolutionAnimation = observedTrackedRegions(frames, second, focus) ?? observedSettledRegions(first, second, focus);
      // Keep the immediate comparison of a stationary prefix. Its earlier
      // patrol positions can differ from the ones seen when it was planned.
      return { events: [], ...(proposal.hold ? {} : { resolutionObservation: gridRecord(local.grid, local.last, returned, choice.target,
        before.observation_ref, after.observation_ref) }), ...(reviewEvidence ? { reviewEvidence } : {}), ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
