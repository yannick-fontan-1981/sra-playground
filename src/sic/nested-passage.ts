import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeExecution, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { motionIntoFootprint } from './observed-translation.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { boardPixelLocation, publicActionLabels } from './public-command-label.ts';
import { nestedPassageRouteChoice } from './choice-nested-passage-rationale.ts';

export const nestedPassageId = 'sic_nested_passage';
export const learnNestedPassageId = 'sic_connect_openings_after_observed_motion';

const dirs = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;
type Part = ReturnType<typeof geometricComponents>[number];
type WallBounds = Pick<Part, 'bbox' | 'color'>;
type Room = { width: number; height: number; parent: number; walls: NativePoint[]; color: number };
type Position = { rooms: NativePoint[]; selected: number };
type Layout = { origin: NativePoint; pitch: number; rooms: Room[]; source: { room: number; point: NativePoint }; exit: NativePoint; highlight: number };
type PlacementSearchBasis = { round: number; selectedCost: number; alternatives: { cost: number; passage: number; rank: number }[] };
type State = { epoch: number; layout: Layout; position: Position; refs: string[]; rejected: string[]; route?: Move[]; routeFrame?: string;
  routeChoice?: PlacementSearchBasis; rejectionEvidence?: Record<string, string> };
type Move = { position: Position; input: string; click?: NativePoint };
type RoomRoute = { position: Position; moves: Move[] };
type OpeningPlan = { first: Move; end: Position; commands: number };
type RoomCrossing = { before: NativePoint; after: NativePoint; projected: NativePoint };
type RoomClearance = { room: number; footprint: NativeBox; conflict: NativeBox };
type Proposal = NativeProposal & { local: State; move: Move; needId: string; attempt: string;
  crossing?: RoomCrossing; clearedRouteCell?: NativePoint; movedRouteWall?: { before: NativePoint; after: NativePoint }; clearance?: RoomClearance };

const key = (p: NativePoint) => p.join(',');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const add = ([x, y]: NativePoint, [a, b]: NativePoint): NativePoint => [x + a, y + b];
const sub = ([x, y]: NativePoint, [a, b]: NativePoint): NativePoint => [x - a, y - b];
const within = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => x >= l && x <= r && y >= t && y <= b;
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const contains = (a: NativeBox, b: NativeBox) => within(a, [b[0], b[1]]) && within(a, [b[2], b[3]]);
const intersects = ([l, t, r, b]: NativeBox, [x, y, u, v]: NativeBox) => l <= u && x <= r && t <= v && y <= b;
const positionKey = (p: Position) => p.selected + '/' + p.rooms.map(key).join(';');

function boxFor(layout: Layout, p: Position, index: number): NativeBox {
  const room = layout.rooms[index]!, at = p.rooms[index]!, s = layout.pitch;
  const [x, y] = add(layout.origin, [at[0] * s, at[1] * s]);
  return [x, y, x + room.width * s - 1, y + room.height * s - 1];
}

function centerOfCell(layout: Layout, cell: NativePoint): NativePoint {
  const mid = Math.floor(layout.pitch / 2);
  return add(layout.origin, [cell[0] * layout.pitch + mid, cell[1] * layout.pitch + mid]);
}

function cellAtSite([x, y]: NativePoint, pitch: number): NativeBox {
  const left = x - Math.floor(pitch / 2), top = y - Math.floor(pitch / 2);
  return [left, top, left + pitch - 1, top + pitch - 1];
}

function crossAt(rows: NativeRows, [x, y]: NativePoint): boolean {
  const middle = rows[y]?.[x], arm = rows[y - 1]?.[x];
  return middle !== undefined && arm !== undefined && middle !== arm && rows[y + 1]?.[x] === arm
    && rows[y]?.[x - 1] === arm && rows[y]?.[x + 1] === arm;
}

function markedExit(root: Part, parts: Part[], pitch: number): NativePoint | null {
  const [l, t, r, b] = root.bbox, columns = width(root.bbox) / pitch, rows = height(root.bbox) / pitch;
  const exits = parts.flatMap(({ bbox, color, rectangular }) => {
    if (color !== root.color || !rectangular || bbox === root.bbox) return [];
    const [x, y, u, v] = bbox;
    const sideY = Math.floor(((y + v) / 2 - t) / pitch), sideX = Math.floor(((x + u) / 2 - l) / pitch);
    if (height(bbox) <= pitch && width(bbox) >= 2 * pitch && y >= t && v <= b) {
      if (x === r + 1) return [[columns - 1, sideY] as NativePoint];
      if (u === l - 1) return [[0, sideY] as NativePoint];
    }
    if (width(bbox) <= pitch && height(bbox) >= 2 * pitch && x >= l && u <= r) {
      if (y === b + 1) return [[sideX, rows - 1] as NativePoint];
      if (v === t - 1) return [[sideX, 0] as NativePoint];
    }
    return [];
  });
  return exits.length === 1 ? exits[0]! : null;
}

function joinWallFragments(parts: Part[]): WallBounds[] {
  const byColor = new Map<number, WallBounds>();
  for (const part of parts) {
    // The source marker can contain isolated pixels painted with a wall color.
    if (part.area <= 1) continue;
    const prior = byColor.get(part.color);
    if (!prior) {
      byColor.set(part.color, part);
      continue;
    }
    const [l, t, r, b] = prior.bbox, [x, y, u, v] = part.bbox;
    byColor.set(part.color, {
      color: part.color,
      bbox: [Math.min(l, x), Math.min(t, y), Math.max(r, u), Math.max(b, v)],
    });
  }
  return [...byColor.values()];
}

function measure(rows: NativeRows, parts = geometricComponents(rows), splitWalls = false,
  allowThinExternalExit = false): { layout: Layout; position: Position } | null {
  const candidates = parts.filter(p => p.area > width(p.bbox) + height(p.bbox) && p.area < 750
    && width(p.bbox) > 30 && height(p.bbox) > 20
    && p.bbox[0] > 0 && p.bbox[2] < rows[0]!.length - 1 && p.bbox[1] > 0 && p.bbox[3] < rows.length - 4);
  const goals = parts.filter(p => p.area === 9 && width(p.bbox) === 3 && height(p.bbox) === 3 && (p.bbox[0] === 0 || p.bbox[2] === rows[0]!.length - 1));
  if (goals.length > 1) return null;
  const goal = goals[0], goalY = goal ? goal.bbox[1] + 1 : null;
  const painted = (part: WallBounds, x: number, y: number) => rows[y]?.[x] === part.color;
  const isFrame = (part: WallBounds, pitch: number) => {
    const bounds = part.bbox;
    if (width(bounds) % pitch || height(bounds) % pitch || width(bounds) < pitch * 4 || height(bounds) < pitch * 4) return false;
    const [l, t, r, b] = bounds;
    const walls = Array.from({ length: width(bounds) / pitch }, (_, i) => [painted(part, l + i * pitch, t), painted(part, l + i * pitch, b - pitch + 1)]).flat();
    for (let y = t + pitch; y <= b - pitch; y += pitch) walls.push(painted(part, l, y), painted(part, r - pitch + 1, y));
    return walls.filter(Boolean).length >= walls.length * 0.75;
  };
  const layouts = [];
  for (const root of candidates) for (const pitch of [2, 3, 4, 1]) {
    if (pitch > 1 && root.area <= 180 || pitch === 1 && goal && !allowThinExternalExit) continue;
    if (!isFrame(root, pitch)) continue;
    const origin: NativePoint = [root.bbox[0], root.bbox[1]];
    let exit: NativePoint | null;
    if (goal && goalY !== null) {
      if (goalY < root.bbox[1] || goalY > root.bbox[3]) continue;
      exit = [goal.bbox[0] === 0 ? 0 : width(root.bbox) / pitch - 1, Math.floor((goalY - origin[1]) / pitch)];
    } else exit = markedExit(root, parts, pitch);
    if (!exit) continue;
    const background = rows[origin[1] + pitch]?.[origin[0] + pitch];
    if (background === undefined || background === root.color) continue;
    const innerParts = parts.filter(p => p.color !== root.color && p.color !== background && contains(root.bbox, p.bbox));
    const enclosed = (splitWalls ? joinWallFragments(innerParts) : innerParts)
      .filter(p => (p.bbox[0] - origin[0]) % pitch === 0 && (p.bbox[1] - origin[1]) % pitch === 0 && isFrame(p, pitch))
      .sort((a, b) => width(b.bbox) * height(b.bbox) - width(a.bbox) * height(a.bbox));
    if (enclosed.length < 2 || !splitWalls && enclosed.length > 5 || new Set(enclosed.map(p => p.color)).size !== enclosed.length) continue;
    if (splitWalls && enclosed.some((room, i) => enclosed.slice(i + 1).some(other =>
      intersects(room.bbox, other.bbox) && !contains(room.bbox, other.bbox)))) continue;
    const rectangles = [root, ...enclosed];
    if (painted(root, origin[0] + exit[0] * pitch, origin[1] + exit[1] * pitch)) continue;
    const position: Position = { rooms: rectangles.map(p => [(p.bbox[0] - origin[0]) / pitch, (p.bbox[1] - origin[1]) / pitch]), selected: 1 };
    const rooms: Room[] = rectangles.map((p, i) => {
      const w = width(p.bbox) / pitch, h = height(p.bbox) / pitch;
      const parent = rectangles.reduce((parent, outer, j) => j < i && contains(outer.bbox, p.bbox) ? j : parent, -1);
      const walls: NativePoint[] = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const wx = p.bbox[0] + x * pitch, wy = p.bbox[1] + y * pitch;
        if (rectangles.slice(i + 1).some(child => within(child.bbox, [wx, wy]))) continue;
        if (rows.slice(wy, wy + pitch).every(row => row.slice(wx, wx + pitch).every(c => c === p.color))) walls.push([x, y]);
      }
      return { width: w, height: h, parent, walls, color: p.color };
    });
    const sources = [];
    const [l, t, r, b] = root.bbox;
    for (let y = t + Math.floor(pitch / 2); y < b; y += pitch) for (let x = l + Math.floor(pitch / 2); x < r; x += pitch) {
      if (!crossAt(rows, [x, y]) || rows[y]![x] !== enclosed[0]!.color) continue;
      const room = rectangles.reduce((innermost, part, index) => within(part.bbox, [x, y]) ? index : innermost, -1);
      if (room <= 0) continue;
      const bounds = rectangles[room]!.bbox;
      sources.push({ room, point: [Math.floor((x - bounds[0]) / pitch), Math.floor((y - bounds[1]) / pitch)] as NativePoint });
    }
    if (sources.length !== 1 || rooms.some(room => room.walls.length < 8)) continue;
    layouts.push({ layout: { origin, exit, pitch, rooms, source: sources[0]!, highlight: enclosed[0]!.color }, position });
  }
  const multiscale = layouts.filter(candidate => candidate.layout.pitch > 1);
  const eligible = multiscale.length ? multiscale : layouts;
  if (eligible.length === 1) return eligible[0]!;
  if (eligible.length) return null;
  if (!splitWalls) return measure(rows, parts, true);
  return goal && !allowThinExternalExit ? measure(rows, parts, true, true) : null;
}

function connected(layout: Layout, position: Position, path?: NativePoint[]): boolean {
  const walls = new Set(layout.rooms.flatMap((room, i) => room.walls.map(p => key(add(p, position.rooms[i]!)))));
  const start = add(position.rooms[layout.source.room]!, layout.source.point);
  const queue = [start], seen = new Set([key(start)]);
  const parents = path ? [-1] : undefined;
  const outer = layout.rooms[0]!;
  for (const [index, at] of queue.entries()) {
    if (same(at, layout.exit)) {
      if (path && parents) {
        for (let prior = index; prior >= 0; prior = parents[prior]!) path.push(queue[prior]!);
        path.reverse();
      }
      return true;
    }
    for (const [, dx, dy] of dirs) {
      const [x, y] = nextPoint(at, dx, dy), k = key([x, y]);
      if (x < 0 || y < 0 || x >= outer.width || y >= outer.height || walls.has(k) || seen.has(k)) continue;
      seen.add(k);
      queue.push([x, y]);
      parents?.push(index);
    }
  }
  return false;
}

function nextPoint([x, y]: NativePoint, dx: number, dy: number): NativePoint { return [x + dx, y + dy]; }

function translated(layout: Layout, p: Position, dx: number, dy: number): Position | null {
  const index = p.selected, room = layout.rooms[index]!, parent = layout.rooms[room.parent]!;
  const [px, py] = p.rooms[room.parent]!, [x, y] = nextPoint(p.rooms[index]!, dx, dy);
  const covers = ([a, b]: NativePoint) => a >= x && b >= y && a < x + room.width && b < y + room.height;
  if (x < px + 1 || y < py + 1 || x + room.width > px + parent.width - 1 || y + room.height > py + parent.height - 1
    || parent.walls.some(p => covers(add(p, [px, py])))) return null;
  if (layout.rooms.some((sibling, j) => {
    if (j === index || sibling.parent !== room.parent) return false;
    const [a, b] = p.rooms[j]!;
    return x < a + sibling.width && x + room.width > a && y < b + sibling.height && y + room.height > b;
  })) return null;
  const moved = new Set([index]), rooms = p.rooms.map((at, j) => {
    if (moved.has(layout.rooms[j]!.parent)) moved.add(j);
    return moved.has(j) ? nextPoint(at, dx, dy) : at;
  });
  return { ...p, rooms };
}

function choose(local: State): OpeningPlan | null {
  const { position, layout, rejected } = local;
  const queue: { p: Position; first: Move | null; commands: number }[] = [{ p: position, first: null, commands: 0 }];
  const seen = new Set([positionKey(position)]);
  for (let i = 0; i < queue.length && i < 3000; i++) {
    const { p, first, commands } = queue[i]!;
    if (connected(layout, p)) return { first: first ?? { position: p, input: 'ACTION5' }, end: p, commands };
    const offer = (m: Move) => {
      const k = positionKey(m.position);
      if (seen.has(k) || !first && rejected.includes(positionKey(p) + '/' + k)) return;
      seen.add(k);
      queue.push({ p: m.position, first: first ?? m, commands: commands + 1 });
    };
    for (let j = 1; j < layout.rooms.length; j++) if (j !== p.selected) {
      const [x, y] = boxFor(layout, p, j);
      offer({ position: { ...p, selected: j }, input: 'ACTION6', click: [x + 1, y + 1] });
    }
    for (const [input, dx, dy] of dirs) {
      const next = translated(layout, p, dx, dy);
      if (next) offer({ position: next, input });
    }
  }
  return null;
}

function passageDistance(layout: Layout) {
  const { width, height } = layout.rooms[0]!, area = width * height, wallCost = 100;
  const index = ([x, y]: NativePoint) => x + y * width;
  const exit = index(layout.exit), cache = new Map<string, { cost: number; open: boolean }>();
  const neighbors = Array.from({ length: area }, (_, i) => dirs.flatMap(([, dx, dy]) => {
    const x = i % width + dx, y = Math.floor(i / width) + dy;
    return x >= 0 && x < width && y >= 0 && y < height ? [index([x, y])] : [];
  }));
  return (position: Position, physical: string) => {
    const earlier = cache.get(physical);
    if (earlier) return earlier;
    const walls = new Uint8Array(area);
    for (const [i, room] of layout.rooms.entries()) for (const wall of room.walls) walls[index(add(position.rooms[i]!, wall))] = 1;
    const start = index(add(position.rooms[layout.source.room]!, layout.source.point));
    const distances = new Int32Array(area).fill(0x7fffffff), buckets = Array.from({ length: wallCost + 2 }, () => [] as number[]);
    distances[start] = 0;
    buckets[0]!.push(start);
    let distance = 0, pending = 1;
    while (pending) {
      const bucket = buckets[distance % buckets.length]!;
      if (!bucket.length) { distance++; continue; }
      const at = bucket.pop()!;
      pending--;
      if (distances[at] !== distance) continue;
      if (at === exit) break;
      for (const destination of neighbors[at]!) {
        const cost = distance + 1 + walls[destination]! * wallCost;
        if (cost >= distances[destination]!) continue;
        distances[destination] = cost;
        buckets[cost % buckets.length]!.push(destination);
        pending++;
      }
    }
    // The wall penalty guides search. A long passage can still be entirely open.
    const result = { cost: distance, open: distance < wallCost || connected(layout, position) };
    cache.set(physical, result);
    return result;
  };
}

function* roomPlacements(layout: Layout, route: RoomRoute, rejected: ReadonlySet<string>): Generator<RoomRoute> {
  const entry = positionKey(route.position), firstSegment = route.moves.length === 0;
  for (let room = 1; room < layout.rooms.length; room++) {
    const origin = { ...route.position, selected: room }, [x, y] = boxFor(layout, origin, room);
    const selection: Move[] = room === route.position.selected ? [] : [{ input: 'ACTION6', click: [x, y], position: origin }];
    if (firstSegment && selection.length && rejected.has(entry + '/' + positionKey(origin))) continue;
    const queue: RoomRoute[] = [{ position: origin, moves: selection }], seen = new Set([key(origin.rooms[room]!)]);
    for (const { position, moves } of queue) for (const [input, dx, dy] of dirs) {
      const next = translated(layout, position, dx, dy);
      if (!next || firstSegment && !moves.length && rejected.has(entry + '/' + positionKey(next))) continue;
      const pose = key(next.rooms[room]!);
      if (seen.has(pose)) continue;
      seen.add(pose);
      const segment = [...moves, { input, position: next }];
      queue.push({ position: next, moves: segment });
      yield { position: next, moves: [...route.moves, ...segment] };
    }
  }
}

async function searchPlacements(local: State, execution?: NativeExecution): Promise<{ moves: Move[]; basis: PlacementSearchBasis } | null> {
  const { layout, position } = local, rejected = new Set(local.rejected);
  const measure = passageDistance(layout), costs = new Map([[positionKey(position), 0]]);
  let frontier: RoomRoute[] = [{ position, moves: [] }];
  // Keep alternative room placements while limiting work on larger hierarchies.
  for (let round = 0; round < 6 && frontier.length; round++) {
    const next: { route: RoomRoute; rank: number; physical: string }[] = [];
    let best: Move[] | null = null;
    const alternatives: PlacementSearchBasis['alternatives'] = [];
    const result = () => best ? { moves: best, basis: { round, selectedCost: best.length, alternatives } } : null;
    for (const [i, from] of frontier.entries()) {
      if (execution && i > 0 && i % 8 === 0) await execution.yieldControl();
      if (execution?.signal?.aborted || (execution?.now?.() ?? performance.now()) >= (execution?.deadlineMs ?? Infinity)) return result();
      for (const route of roomPlacements(layout, from, rejected)) {
        const id = positionKey(route.position), cost = route.moves.length;
        if (cost >= (costs.get(id) ?? Infinity)) continue;
        costs.set(id, cost);
        const physical = route.position.rooms.map(key).join(';'), passage = measure(route.position, physical);
        if (passage.open && (!best || cost < best.length)) best = route.moves;
        next.push({ route, rank: passage.cost * 2 + cost * 3, physical });
        alternatives.push({ cost, passage: passage.cost, rank: passage.cost * 2 + cost * 3 });
      }
    }
    if (best) return result();
    const poses = new Set<string>();
    frontier = next.sort((a, b) => a.rank - b.rank).filter(candidate => {
      if (poses.has(candidate.physical)) return false;
      poses.add(candidate.physical);
      return true;
    }).slice(0, 48).map(candidate => candidate.route);
  }
  return null;
}

function checked(rows: NativeRows, { local, move }: Proposal): boolean {
  const { layout } = local;
  const predicted = move.position;
  const selected = predicted.selected, shell = layout.highlight;
  const at = (i: number, p: NativePoint) => add(layout.origin, add(predicted.rooms[i]!, p).map(v => v * layout.pitch) as [number, number]);
  return layout.rooms.every((room, i) => room.walls.every(p => {
    const [x, y] = at(i, p), actual = rows[y]?.[x];
    if (i === selected) return actual === shell;
    return room.color === shell ? actual !== shell : actual === room.color;
  }));
}

function completedPassage(proposal: Proposal, first: NativeRows, frames: readonly NativeRows[]) {
  const { local, move } = proposal, { layout } = local;
  if (!connected(layout, move.position)) return;
  if (!crossAt(first, sourceSite(layout, local.position))) return;
  const [sx, sy] = sourceSite(layout, move.position), [gx, gy] = centerOfCell(layout, layout.exit);
  const bounds = boxFor(layout, move.position, 0);
  const walls = new Set(layout.rooms.map(room => room.color).concat(layout.highlight));
  const witness = observedCompletionFrame(frames, bounds, frame => {
    const ink = frame[sy]?.[sx];
    if (ink === undefined || walls.has(ink) || frame[gy]?.[gx] !== ink
      || (first[sy]?.[sx] === ink && first[gy]?.[gx] === ink) || !checked(frame, proposal)) return false;
    return geometricComponents(frame).some(part => part.color === ink
      && part.mask.some(([x, y]) => x + part.bbox[0] === sx && y + part.bbox[1] === sy)
      && part.mask.some(([x, y]) => x + part.bbox[0] === gx && y + part.bbox[1] === gy));
  });
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: 'The winning animation draws one continuous line from the source through the aligned room openings to the exit.' };
}

function sourceSite(layout: Layout, position: Position): NativePoint {
  return centerOfCell(layout, add(position.rooms[layout.source.room]!, layout.source.point));
}

function roomMovement(before: Position, move: Move) {
  const selection = move.position.selected;
  const [dx, dy] = sub(move.position.rooms[selection]!, before.rooms[selection]!);
  if (dx) return dx < 0 ? 'left' : 'right';
  if (dy) return dy < 0 ? 'up' : 'down';
  return null;
}

function projectedConnection(layout: Layout, end: Position, moving: readonly number[]) {
  const cells: NativePoint[] = [];
  if (!connected(layout, end, cells) || cells.length < 2) return undefined;
  let passage: { room: number; opening: NativePoint } | undefined;
  for (const index of moving) {
    const room = layout.rooms[index]!, [left, top] = end.rooms[index]!;
    const right = left + room.width - 1, bottom = top + room.height - 1;
    const inside = ([x, y]: NativePoint) => x > left && x < right && y > top && y < bottom;
    const boundary = ([x, y]: NativePoint) => within([left, top, right, bottom], [x, y])
      && (x === left || x === right || y === top || y === bottom);
    const opening = cells.find((cell, i) => boundary(cell)
      && [cells[i - 1], cells[i + 1]].some(neighbor => neighbor && inside(neighbor)));
    if (opening) {
      passage = { room: index, opening: centerOfCell(layout, opening) };
      break;
    }
  }
  const points = cells.filter((at, index) => !index || index === cells.length - 1
    || !same(sub(at, cells[index - 1]!), sub(cells[index + 1]!, at))).map(cell => centerOfCell(layout, cell));
  return { passage, cells,
    projectedPaths: { destination: 'the exit after the room moves', paths: [points], connection: true as const } };
}

function openingAt(opening: NativePoint, layout: Layout, end: Position, position: Position, selected: number) {
  const [dx, dy] = sub(position.rooms[selected]!, end.rooms[selected]!);
  return add(opening, [dx * layout.pitch, dy * layout.pitch]);
}

function wallRemovedFromRoute(layout: Layout, before: Position, move: Move, path: readonly NativePoint[]) {
  const selected = move.position.selected, room = layout.rooms[selected]!;
  const previousWalls = new Set(room.walls.map(offset => key(add(before.rooms[selected]!, offset))));
  const nextWalls = new Set(layout.rooms.flatMap((other, index) => other.walls.map(offset => key(add(move.position.rooms[index]!, offset)))));
  const wall = path.find(cell => previousWalls.has(key(cell)) && !nextWalls.has(key(cell)));
  return wall && centerOfCell(layout, wall);
}

function clearanceForLaterRoom(layout: Layout, position: Position, route: readonly Move[]) {
  const current = route[0];
  if (!current || !roomMovement(position, current)) return undefined;
  const selected = current.position.selected, room = layout.rooms[selected]!;
  const before = boxFor(layout, position, selected), after = boxFor(layout, current.position, selected);
  for (const candidate of route.slice(1)) {
    if (!same(candidate.position.rooms[selected]!, current.position.rooms[selected]!)) return undefined;
    const other = candidate.position.selected;
    if (other === selected || layout.rooms[other]!.parent !== room.parent || candidate.click) continue;
    const footprint = boxFor(layout, candidate.position, other);
    if (!intersects(before, footprint) || intersects(after, footprint)) continue;
    const conflict: NativeBox = [Math.max(before[0], footprint[0]), Math.max(before[1], footprint[1]),
      Math.min(before[2], footprint[2]), Math.min(before[3], footprint[3])];
    return { room: other, footprint, conflict };
  }
}

function describeRoomReturn(proposal: Proposal, first: NativeRows, second: NativeRows) {
  const { local: { layout, position }, move, crossing, clearedRouteCell, movedRouteWall, clearance } = proposal;
  const { pitch } = layout, selected = move.position.selected, room = layout.rooms[selected]!;
  const focus: NativeBoardFocus[] = [];
  const pixel = (rows: NativeRows, [x, y]: NativePoint) => rows[y]?.[x];
  if (move.click) {
    const highlight = room.walls.map(offset => centerOfCell(layout, add(move.position.rooms[selected]!, offset))).find(point =>
      pixel(first, point) !== layout.highlight && pixel(second, point) === layout.highlight);
    if (!highlight) return undefined;
    focus.push({ label: 'Wall of the newly highlighted room', box: cellAtSite(highlight, pitch) });
    const previous = layout.rooms[position.selected]!.walls.map(offset => centerOfCell(layout, add(position.rooms[position.selected]!, offset)))
      .find(point => pixel(first, point) === layout.highlight && pixel(second, point) !== layout.highlight);
    if (previous) focus.push({ label: 'Wall of the previously highlighted room', box: cellAtSite(previous, pitch) });
    return { focus, observed: `The ${room.width} × ${room.height} room took the highlight. The tracked walls stayed in place. SIC can now move this room separately.` };
  }
  const direction = roomMovement(position, move);
  if (!direction) return undefined;
  const statements = [`The selected room’s walls shifted one cell ${direction} and match their projected layout.`];
  const wallInks = new Set(layout.rooms.map(item => item.color).concat(layout.highlight));
  const open = (rows: NativeRows, [x, y]: NativePoint) => {
    const [left, top, right, bottom] = cellAtSite([x, y], pitch);
    return rows.slice(top, bottom + 1).length === pitch && rows.slice(top, bottom + 1).every(row => {
      const cells = row.slice(left, right + 1);
      return cells.length === pitch && cells.every(ink => !wallInks.has(ink));
    });
  };
  if (crossing && open(first, crossing.before) && open(second, crossing.after)) {
    const use = same(crossing.after, crossing.projected) ? 'The projected route crosses this wall through that opening.'
      : `The projected route uses it at ${boardPixelLocation(...crossing.projected)} after further room moves.`;
    statements.push(`The opening is visible at ${boardPixelLocation(...crossing.after)}. ${use}`);
    focus.push({ label: 'Opening before the move', box: cellAtSite(crossing.before, pitch) },
      { label: 'Opening after the move', box: cellAtSite(crossing.after, pitch) });
  } else if (clearedRouteCell && pixel(first, clearedRouteCell) === layout.highlight && open(second, clearedRouteCell)) {
    statements.push(`The wall cleared ${boardPixelLocation(...clearedRouteCell)}, a cell on the projected route.`);
    focus.push({ label: 'Cell cleared for the projected route', box: cellAtSite(clearedRouteCell, pitch) });
  } else if (movedRouteWall && pixel(first, movedRouteWall.before) === layout.highlight
    && pixel(second, movedRouteWall.after) === layout.highlight) {
    statements.push(`The wall section moved from ${boardPixelLocation(...movedRouteWall.before)} to ${boardPixelLocation(...movedRouteWall.after)}. The planned route still needs additional room moves.`);
    focus.push({ label: 'Wall section before the move', box: cellAtSite(movedRouteWall.before, pitch) },
      { label: 'Same wall section after the move', box: cellAtSite(movedRouteWall.after, pitch) });
  } else if (clearance) {
    const other = layout.rooms[clearance.room]!;
    statements.push(`The moved room cleared the overlap at ${boardPixelLocation(clearance.conflict[0], clearance.conflict[1])} with the planned footprint of the ${other.width} × ${other.height} room.`);
    focus.push({ label: 'Area cleared for the later room', box: clearance.conflict });
  }
  const sourceBefore = sourceSite(layout, position), sourceAfter = sourceSite(layout, move.position);
  if (!same(sourceBefore, sourceAfter) && crossAt(first, sourceBefore) && crossAt(second, sourceAfter)
    && !crossAt(first, sourceAfter) && !crossAt(second, sourceBefore) && pixel(first, sourceBefore) === pixel(second, sourceAfter)) {
    statements.push(`The source marker moved with the room to ${boardPixelLocation(...sourceAfter)}.`);
    const sourceBox = ([x, y]: NativePoint): NativeBox => [x - 1, y - 1, x + 1, y + 1];
    focus.push({ label: 'Source before the move', box: sourceBox(sourceBefore) },
      { label: 'Source after the move', box: sourceBox(sourceAfter) });
  }
  return { focus, observed: statements.join(' ') };
}

export function createSicNestedPassage(family = nestedPassageId): NativeFamily<Proposal> {
  const learns = family === learnNestedPassageId;
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !['ACTION5', 'ACTION6', ...dirs.map(([id]) => id)].every(id => observation.available_action_refs.includes(id))) return null;
      const prior = state?.epoch === observation.level_epoch && (!state.route || state.routeFrame === observation.frame_hash) ? state : null;
      const initial = prior ?? measure(rows);
      if (!initial) return null;
      const receipt = learns && !prior ? execution?.readDirectionalMotion?.() : null;
      const motion = receipt?.afterRef === observation.observation_ref && receipt.levelEpoch === observation.level_epoch
        ? motionIntoFootprint(receipt, boxFor(initial.layout, initial.position, initial.position.selected)) : null;
      const projected = dirs.find(([id]) => id === receipt?.command);
      const supported = !!motion && !!projected &&
        motion[0] === projected[1] * initial.layout.pitch && motion[1] === projected[2] * initial.layout.pitch;
      if (learns && !prior && !supported) return null;
      const current = prior ?? { ...initial, epoch: observation.level_epoch,
        refs: supported && receipt ? [receipt.beforeRef, receipt.afterRef] : [], rejected: [] };
      const immediate = current.route?.length ? null : choose(current);
      const searched = current.route?.length || immediate ? null : await searchPlacements(current, execution);
      const route = current.route?.length ? current.route : searched?.moves ?? null;
      const move = immediate?.first ?? route?.[0];
      if (!move) return null;
      const local = route ? { ...current, route, routeFrame: observation.frame_hash,
        ...(searched ? { routeChoice: searched.basis } : {}) } : current;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs,
        ...local.rejected.flatMap(attempt => local.rejectionEvidence?.[attempt] ?? [])].filter(v => v !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: move.input, expected: move.position.rooms[move.position.selected]!, evidence };
      const probe = !local.refs.length || !!move.click;
      const situationFacts = { eligibleProbe: probe, routeSupported: !probe, knownInteraction: false, mode };
      const decision = learns ? await decide?.run({ situation: situationFacts }, { signal: execution?.signal }) : null;
      const navigation = learns ? null : resolveNavigationPrimitives({ mode, evidence,
        probe: probe ? offer : null, access: !probe ? offer : null, interaction: null });
      const strategy = decision?.result ?? navigation?.selected?.id;
      if (strategy !== 'P05' && strategy !== 'P07') return null;
      const witness = move.click ? await ObservedInputDomain.makeLocusWitness(observation, rows, move.click, { reason: 'Select a visible room', evidence }) : null;
      if (move.click && !witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'join_room_openings_into_reachable_route', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['movable_rooms', 'visible_openings', 'source_and_exit'], parentObjective: parent, satisfactionContract: 'official_progress_after_joining_openings' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = nestedPassageId + ':' + need.id;
      const action: NativeCommand = { action_ref: move.input, data: move.click ? { x: move.click[0], y: move.click[1] } : {} };
      const situation = move.click ? 'Change the selected room to move its openings independently'
        : move.input === 'ACTION5' ? 'Test the arrangement because the projected openings already connect the source to the exit'
          : 'Move the selected room and its contents toward a continuous passage';
      const { layout, position } = local;
      const p = layout.pitch, [sx, sy] = add(layout.origin, add(position.rooms[layout.source.room]!, layout.source.point).map(v => v * p) as [number, number]);
      const [gx, gy] = add(layout.origin, layout.exit.map(v => v * p) as [number, number]);
      const room = layout.rooms[move.position.selected]!;
      const direction = roomMovement(position, move);
      const end = immediate?.end ?? route?.at(-1)?.position;
      const selected = move.position.selected;
      const carried = move.position.rooms.flatMap((at, i) => i !== selected && !same(position.rooms[i]!, at) ? [i] : []);
      const projection = end && projectedConnection(layout, end, [selected, ...carried]);
      const commands = immediate?.commands ?? route?.length ?? 0;
      const projectedOpening = projection?.passage?.opening;
      const openingRoom = projection?.passage?.room ?? selected;
      const nextOpening = end && projectedOpening && openingAt(projectedOpening, layout, end, move.position, openingRoom);
      const currentOpening = end && projectedOpening && openingAt(projectedOpening, layout, end, position, openingRoom);
      const crossing = currentOpening && nextOpening && projectedOpening
        ? { before: currentOpening, after: nextOpening, projected: projectedOpening } : undefined;
      const clearedRouteCell = !crossing && direction && projection && wallRemovedFromRoute(layout, position, move, projection.cells);
      const blockedRouteCell = !crossing && !clearedRouteCell && direction && projection && end
        && wallRemovedFromRoute(layout, position, { ...move, position: { ...end, selected } }, projection.cells);
      const shift = sub(move.position.rooms[selected]!, position.rooms[selected]!);
      const movedRouteWall = blockedRouteCell ? { before: blockedRouteCell,
        after: add(blockedRouteCell, [shift[0] * p, shift[1] * p]) } : undefined;
      const clearance = !crossing && !clearedRouteCell && !movedRouteWall && route
        ? clearanceForLaterRoom(layout, position, route) : undefined;
      const laterRoom = clearance ? layout.rooms[clearance.room] : undefined;
      const laterOpening = end && clearance && projectedConnection(layout, end, [clearance.room])?.passage?.opening;
      const placement = `${immediate ? 'The shortest modeled route uses' : 'The retained route has'} ${commands} ${commands === 1 ? 'command' : 'commands'} to align the openings.`;
      const reachesOpening = nextOpening && projectedOpening && same(nextOpening, projectedOpening);
      const openingName = openingRoom === selected ? 'the room’s opening' : 'an opening in a room it carries';
      const openingMove = nextOpening && projectedOpening && (reachesOpening
        ? ` This puts ${openingName} at ${boardPixelLocation(...nextOpening)}, where the projected passage crosses its wall.`
        : ` This moves ${openingName} to ${boardPixelLocation(...nextOpening)}. The projected passage uses it at ${boardPixelLocation(...projectedOpening)} after the remaining moves.`);
      const routeEffect = openingMove || (clearedRouteCell
        ? ` This moves a wall away from ${boardPixelLocation(...clearedRouteCell)}, a cell on the projected passage.`
        : movedRouteWall ? ` The projected passage needs the wall at ${boardPixelLocation(...movedRouteWall.before)} out of the way. This step shifts that wall section to ${boardPixelLocation(...movedRouteWall.after)}.`
          : clearance && laterRoom ? ` This clears the space at ${boardPixelLocation(clearance.conflict[0], clearance.conflict[1])} needed by the ${laterRoom.width} × ${laterRoom.height} room later in the route.${laterOpening
            ? ` The passage uses that room’s opening at ${boardPixelLocation(...laterOpening)}.` : ''}` : '');
      const selectionGoal = projectedOpening
        ? ` The projected passage uses its opening at ${boardPixelLocation(...projectedOpening)}.` : '';
      const why = move.click ? `The route needs to move the ${room.width} × ${room.height} room separately from its enclosing room. Select it before moving its walls.${selectionGoal} ${placement}`
        : move.input === 'ACTION5' ? 'The measured openings already give the source a continuous route to the exit. Test that connection with the rooms in place.'
          : `Move the ${room.width} × ${room.height} room${direction ? ` ${direction}` : ''} to prepare a connection from the source to the exit.${routeEffect} ${placement}`;
      const alternatives = immediate && move.input !== 'ACTION5' ? dirs.filter(([input]) => input !== move.input).map(([input, dx, dy]) => {
        const other = translated(layout, position, dx, dy);
        const rejected = other && local.rejected.includes(positionKey(position) + '/' + positionKey(other));
        const suitable = other && !rejected;
        const alternativeOpening = suitable && end && projectedOpening && position.selected === selected
          ? openingAt(projectedOpening, layout, end, other, openingRoom) : undefined;
        return { id: `Move ${publicActionLabels[input]}`, applicability: suitable ? 'applicable' : 'inapplicable',
          result: suitable ? 'lower_priority' : 'skipped',
          reason: rejected ? 'An earlier return contradicted this room placement from the same arrangement.'
            : !other ? 'The selected room cannot occupy that footprint within its enclosing walls and the other rooms.'
              : alternativeOpening ? `This would place the same opening at ${boardPixelLocation(...alternativeOpening)}. The model found its first shortest route with the chosen opening placement.`
                : 'This placement fits the enclosing room. SIC found a shortest connection starting with the chosen command.' };
      }) : undefined;
      const focus = currentOpening ? { label: 'Opening used by the projected passage, at its current position', box: cellAtSite(currentOpening, p) }
        : clearedRouteCell || movedRouteWall ? { label: 'Wall currently on the projected passage', box: cellAtSite(clearedRouteCell || movedRouteWall!.before, p) }
          : clearance ? { label: 'Overlap with the later room’s footprint', box: clearance.conflict } : undefined;
      const expectedSite = nextOpening ? ` Check whether the opening reaches ${boardPixelLocation(...nextOpening)}.`
        : clearedRouteCell ? ` Check whether the wall clears ${boardPixelLocation(...clearedRouteCell)}.`
          : movedRouteWall ? ` Check for the moved wall section at ${boardPixelLocation(...movedRouteWall.after)}.`
            : clearance ? ` Check the room clears the overlap at ${boardPixelLocation(clearance.conflict[0], clearance.conflict[1])}.`
              : ' Check the new alignment of its openings.';
      const choice = direction && alternatives?.every(item => item.applicability === 'inapplicable')
        ? ` ${publicActionLabels[move.input]} is the only usable shift of this room from its current position.` : '';
      const roomFacts = (index: number) => ({ index, width: layout.rooms[index]!.width, height: layout.rooms[index]!.height,
        before: boxFor(layout, position, index), after: boxFor(layout, move.position, index) });
      return {
        status: 'proposed', kind: family, local, move, needId: need.id, attempt: positionKey(position) + '/' + positionKey(move.position),
        ...(crossing ? { crossing } : {}), ...(clearedRouteCell ? { clearedRouteCell } : {}),
        ...(movedRouteWall ? { movedRouteWall } : {}),
        ...(clearance ? { clearance } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, expected_after: move.position.rooms, resolutionExplanation: { why: why + choice,
          choice: nestedPassageRouteChoice({ kind: move.click ? 'select' : move.input === 'ACTION5' ? 'test'
            : crossing ? 'opening' : clearedRouteCell ? 'clear_wall' : movedRouteWall ? 'prepare_wall' : clearance ? 'clear_room' : 'move',
            command: move.input, room: roomFacts(selected),
            parent: room.parent >= 0 && layout.rooms[room.parent] ? roomFacts(room.parent) : null,
            openingRoom: crossing ? roomFacts(openingRoom) : null,
            shortest: !!immediate, routeLength: commands, carried: carried.length,
            carriedRooms: carried,
            onlyShift: !!direction && !!alternatives?.every(item => item.applicability === 'inapplicable'), rejected: local.rejected,
            opening: crossing ?? null, clearance: clearance ?? null,
            clearedRouteCell: clearedRouteCell || null, movedRouteWall: movedRouteWall ?? null,
            laterRoom: clearance && laterRoom ? { ...roomFacts(clearance.room), opening: laterOpening ?? null } : null,
            source: { before: sourceSite(layout, position), after: sourceSite(layout, move.position) },
            exit: centerOfCell(layout, layout.exit),
            connection: { projection: projection ?? null, end: end ?? null, source: layout.source, exit: layout.exit },
            before: { layout, position }, projected: move.position,
            route: { steps: route ?? null, search: local.routeChoice ?? null },
          }, evidence),
          ...(projection ? { projectedPaths: projection.projectedPaths } : {}),
          ...(alternatives ? { alternatives } : {}),
          ...(focus && move.input !== 'ACTION5' ? { boardFocus: [focus], retainDecisionBoard: true } : {}),
          expected: move.click ? 'The chosen room should become highlighted and the walls should stay in place.'
            : move.input === 'ACTION5' ? 'Check whether a path appears from the source to the exit.'
              : `The selected room and its contents should shift together by one cell${direction ? ` ${direction}` : ''}.${expectedSite}` },
          ...(witness ? { point_binding: witness } : {}) }],
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: situationFacts } } : {}),
        sicSituationCard: { strategy, need: 'Connect the source to the exit through the room openings', situation, evidence,
          agenda: navigation?.entries ?? [], mode, triggerCard: navigation?.card ?? decision?.receipt.workflow,
          room: boxFor(layout, position, move.position.selected), source: [sx, sy, sx + p - 1, sy + p - 1], exit: [gx, gy, gx + p - 1, gy + p - 1] },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, current) {
      const admitted = index === 0 && proposal.binding?.observation_ref === current.observation_ref;
      return { admitted, reason: admitted ? 'room_move_bound' : 'room_layout_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const matched = checked(second, proposal);
      return { matched, seal_prefix: true, reason: matched ? proposal.move.click ? 'room_selection_observed' : 'room_walls_at_predicted_positions' : 'room_projection_contradicted' };
    },
    record(before, after, _action, first, second, proposal, _index, frames) {
      const completion = after.levels_completed > before.levels_completed ? completedPassage(proposal, first, frames) : undefined;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return completion ?? { events: [] };
      const { local, move } = proposal, matched = checked(second, proposal);
      state = { ...local, position: matched ? move.position : local.position, refs: matched ? [...local.refs.slice(-4), after.observation_ref] : local.refs,
        rejected: matched ? local.rejected : [...local.rejected, proposal.attempt],
        ...(!matched ? { rejectionEvidence: { ...local.rejectionEvidence, [proposal.attempt]: after.observation_ref } } : {}),
        ...(local.route ? { route: matched ? local.route.slice(1) : [], routeFrame: after.frame_hash } : {}) };
      if (completion) return completion;
      const detail = matched ? describeRoomReturn(proposal, first, second) : undefined;
      const proof = detail && observedTrackedRegions(frames, second, detail.focus);
      return { events: [], ...(detail ? { reviewEvidence: detail.observed } : {}),
        ...(proof ? { resolutionAnimation: proof } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
