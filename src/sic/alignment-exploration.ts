import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { colorName, contactDirections, type ContactDiscoveries, type DiscoveryTrial } from './contact-discoveries.ts';
import type { ExplorationScene } from './contact-exploration.ts';

export interface AlignmentEvidence {
  readonly crossing: ContactDiscoveries['crossings'][number];
  readonly goals: readonly NativeBox[];
  readonly mark?: { readonly pattern: readonly number[]; readonly sides: readonly string[] };
  readonly pusher?: Actor;
  readonly puller?: Actor;
  readonly probes?: readonly string[];
  readonly traversal?: { readonly side: Side; readonly from: NativeBox; readonly to: NativeBox };
}

export interface Actor { readonly color: number; readonly ink: number; readonly highlight: number }

type Side = NonNullable<DiscoveryTrial['alignment']>['side'];
type Phase = NonNullable<DiscoveryTrial['alignment']>['phase'];
type Direction = { readonly action: string; readonly dx: number; readonly dy: number };
type Step = DiscoveryTrial['steps'][number];
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((value, i) => value === b[i]);

export function boardOf(scene: Pick<ExplorationScene, 'grid' | 'currentActor' | 'floor' | 'alignment'>, rows: NativeRows, allowed: readonly string[],
  motions: readonly Direction[] = contactDirections) {
  const { columns, rows: height, cellWidthPx: w, cellHeightPx: h, originXPx: x, originYPx: y } = scene.grid;
  const boxes: NativeBox[] = Array.from({ length: columns * height }, (_, i) => {
    const l = x + i % columns * w, t = y + Math.floor(i / columns) * h;
    return [l, t, l + w - 1, t + h - 1];
  });
  const index = ([l, t]: NativeBox) => (t - y) / h * columns + (l - x) / w;
  const pixels = boxes.map(box => cropReturn(rows, box, 1).flat());
  const move = (i: number, { dx, dy }: Direction, sign = 1) => {
    if (i < 0) return -1;
    const col = i % columns + sign * dx, row = Math.floor(i / columns) + sign * dy;
    return row >= 0 && row < height && col >= 0 && col < columns ? row * columns + col : -1;
  };
  const directions = motions.filter(dir => allowed.includes(dir.action));
  const goalCells = new Set(scene.alignment?.goals.map(index));
  const locate = (actor: Actor) => {
    const active = index(scene.currentActor);
    const activeTile = pixels[active];
    const activeInk = activeTile?.filter(color => color === actor.color).length ?? 0;
    if (activeTile?.includes(actor.highlight) && activeInk >= actor.ink && activeInk <= actor.ink + 1) return active;
    const matches = pixels.flatMap((tile, i) => {
      const ink = tile.filter(color => color === actor.color).length;
      return ink >= actor.ink && ink <= actor.ink + 1 && tile.every(color => color === actor.color
        || color === actor.highlight || color === scene.floor || goalCells.has(i)) ? [i] : [];
    });
    return matches.length === 1 ? matches[0]! : -1;
  };
  const distance = (a: number, b: number) => Math.abs(a % columns - b % columns) + Math.abs(Math.floor(a / columns) - Math.floor(b / columns));
  return { boxes, index, pixels, move, directions, locate, distance };
}

type Board = ReturnType<typeof boardOf>;
type Path = readonly Step[];
type Reach = Map<number, Path>;
type CargoMove = { readonly actor: 0 | 1; readonly from: number; readonly to: number; readonly end: number; readonly path: Path;
  readonly action: string; readonly support: boolean };
export type CargoState = { readonly actors: readonly [number, number]; readonly crates: readonly number[]; readonly supports: readonly number[];
  readonly active: 0 | 1; readonly first?: CargoMove; readonly cost: number };

function landingPreview(board: Board, from: number, to: number, actor: Actor, other: Actor): boolean {
  const subject = board.pixels[from], landing = board.pixels[to];
  if (!subject || !landing) return false;
  const mask = subject.map(pixel => pixel === actor.color || pixel === actor.highlight);
  const ink = landing[mask.indexOf(true)];
  if (ink === undefined || [actor.color, other.color, actor.highlight].includes(ink)) return false;
  return mask.filter(Boolean).length >= actor.ink && mask.some(value => !value)
    && mask.every((on, i) => (landing[i] === ink) === on);
}

function centerLabel([left, top, right, bottom]: NativeBox): string {
  return `row ${Math.floor((top + bottom) / 2) + 1}, column ${Math.floor((left + right) / 2) + 1}`;
}

export function routes(board: Board, start: number, canEnter: (from: number, to: number, dir: Direction) => boolean): Reach {
  const paths: Reach = new Map([[start, []]]), queue = [start];
  for (const from of queue) for (const dir of board.directions) {
    const to = board.move(from, dir);
    if (to < 0 || paths.has(to) || !canEnter(from, to, dir)) continue;
    paths.set(to, [...paths.get(from)!, { action: dir.action, position: board.boxes[to]! }]);
    queue.push(to);
  }
  return paths;
}

function bridgeRoute(board: Board, start: readonly number[], end: number, dry: ReadonlySet<number>,
  wet: ReadonlySet<number>, capacity: number): number[] | null {
  const queued = [...start], costs = new Map(start.map(i => [i, 0])), before = new Map<number, number>();
  for (const from of queued) for (const dir of board.directions) {
    const to = board.move(from, dir);
    if (!dry.has(to) && !wet.has(to)) continue;
    const cost = costs.get(from)! + Number(wet.has(to));
    if (cost > capacity || cost >= (costs.get(to) ?? Infinity)) continue;
    costs.set(to, cost);
    before.set(to, from);
    queued.push(to);
  }
  if (!costs.has(end)) return null;
  const route = [];
  for (let i = end; before.has(i); i = before.get(i)!) route.push(i);
  return route.reverse();
}

function bridgePath(board: Board, start: readonly number[], end: number, dry: ReadonlySet<number>, wet: ReadonlySet<number>, capacity: number) {
  return bridgeRoute(board, start, end, dry, wet, capacity)?.filter(cell => wet.has(cell)) ?? null;
}

/** Rank a consumed resource by the region it would join and the remaining gap to a visible goal. */
export function accessBridges(board: Board, sources: readonly number[], goals: readonly number[],
  dry: ReadonlySet<number>, medium: ReadonlySet<number>, supply: number) {
  const current = routes(board, sources[0]!, (_from, to) => dry.has(to));
  if (!goals.length || goals.some(goal => current.has(goal))) return [];
  const useful = [...medium].flatMap(footing => {
    const neighbours = board.directions.map(dir => board.move(footing, dir));
    if (!neighbours.some(cell => current.has(cell))) return [];
    const joined = routes(board, footing, (_from, to) => dry.has(to));
    const gained = [...joined.keys()].filter(cell => cell !== footing && !current.has(cell));
    if (!gained.length) return [];
    const gap = Math.min(...goals.map(goal => bridgePath(board, gained, goal, dry, medium, supply - 1)?.length ?? Infinity));
    if (!Number.isFinite(gap)) return [];
    const closest = (cells: Iterable<number>) => Math.min(...Array.from(cells).flatMap(cell => goals.map(goal => board.distance(cell, goal))));
    if (closest(gained) >= closest(current.keys()) && gap > 0) return [];
    const landing = neighbours.filter(cell => gained.includes(cell)).sort((a, b) => closest([a]) - closest([b]))[0]!;
    return [{ footing, landing, gap, gain: gained.length, placements: [footing] }];
  });
  const direct = useful.sort((a, b) => a.gap - b.gap || b.gain - a.gain);
  const chains = goals.flatMap(goal => {
    const route = bridgeRoute(board, [...current.keys()], goal, dry, medium, supply);
    if (!route?.length) return [];
    const start = route.findIndex(cell => medium.has(cell));
    const end = route.findIndex((cell, i) => i > start && dry.has(cell));
    if (start < 0 || end < start + 2) return [];
    const placements = route.slice(start, end);
    return [{ footing: placements[0]!, landing: route[end]!, gap: route.slice(end).filter(cell => medium.has(cell)).length, gain: 1, placements }];
  }).sort((a, b) => a.gap - b.gap || a.placements.length - b.placements.length);
  return [...direct, ...chains];
}

export function cargoKey(move: CargoMove): string {
  return `${move.actor}:${move.from}:${move.to}:${move.end}`;
}

/** Plan with the observed push, pull and support effects, and release only the first manipulation. */
export function firstCargoMove(board: Board, initial: CargoState, dry: ReadonlySet<number>, remaining: readonly number[],
  mark: number, refused: readonly string[], placement: 'footholds' | 'weights' = 'footholds', onRoute?: (cost:number)=>void): CargoMove | null {
  const occupied = (state: CargoState) => placement === 'weights' ? state.crates : state.supports;
  const order = (state: CargoState) => {
    const unmet = remaining.filter(i => !occupied(state).includes(i));
    const distances = unmet.reduce((sum, goal) => sum + Math.min(...state.crates.map(crate => board.distance(crate, goal))), 0);
    return state.cost + unmet.length * 24 + distances * 3;
  };
  const queue: CargoState[] = [initial], visited = new Map<string, number>();
  for (let i = 0; queue.length && i < 3600; i++) {
    const state = queue.shift()!;
    if (remaining.every(goal => occupied(state).includes(goal))) {
      onRoute?.(state.cost);
      return state.first ?? null;
    }
    const free = (cell: number) => (dry.has(cell) || state.supports.includes(cell)) && cell !== mark && !state.crates.includes(cell);
    for (const actor of [state.active, 1 - state.active] as const) {
      const role = actor as 0 | 1, other = state.actors[1 - role]!;
      const walk = (to: number) => free(to) && to !== other;
      const paths = routes(board, state.actors[role], (from, to, dir) =>
        walk(to) && (role === 0 || !state.crates.includes(board.move(from, dir, -1))));
      for (const crate of state.crates) for (const dir of board.directions) {
        if (placement === 'weights' && remaining.includes(crate)) continue;
        const to = board.move(crate, dir), approach = role === 0 ? board.move(crate, dir, -1) : to;
        const end = role === 0 ? crate : board.move(to, dir);
        const path = paths.get(approach);
        const support = placement === 'footholds' && remaining.includes(to) && !state.supports.includes(to);
        if (!path || to === other || state.crates.includes(to) || (!free(to) && !support)
          || (role === 1 && (!walk(end) || support))) continue;
        const move: CargoMove = { actor: role, from: crate, to, end, path, action: dir.action, support };
        if (!state.first && refused.includes(cargoKey(move))) continue;
        const actors: [number, number] = [...state.actors];
        actors[role] = end;
        const crates = state.crates.filter(item => item !== crate);
        if (!support) crates.push(to);
        const supports = support ? [...state.supports, to].sort((a, b) => a - b) : state.supports;
        const cost = state.cost + path.length + 1 + Number(role !== state.active);
        const key = [...actors, ...crates.sort((a, b) => a - b), '/', ...supports, role].join(',');
        if (cost >= (visited.get(key) ?? Infinity)) continue;
        visited.set(key, cost);
        queue.push({ actors, crates, supports, active: role, cost, first: state.first ?? move });
      }
    }
    queue.sort((a, b) => order(a) - order(b));
    if (queue.length > 420) queue.length = 420;
  }
  return null;
}

export function planAlignment(scene: ExplorationScene, rows: NativeRows, palette: readonly string[], allowed: readonly string[], limit: number,
  refused: readonly string[]): { id: string; choice: DiscoveryTrial } | null {
  const evidence = scene.alignment;
  if (!evidence?.mark || !evidence.pusher || !evidence.puller || !allowed.includes('ACTION5')) return null;
  const { mark, pusher, puller, crossing } = evidence;
  if (!scene.footholds.some(box => same(box, crossing.foothold))) return null;
  const board = boardOf(scene, rows, allowed), activeIndex = board.index(scene.currentActor);
  const actors = [board.locate(pusher), board.locate(puller)] as const;
  if (actors.includes(-1) || !actors.includes(activeIndex)) return null;
  const active = actors[0] === activeIndex ? 0 : 1;
  const marks = board.pixels.flatMap((tile, i) => same(tile, mark.pattern) ? [i] : []);
  if (marks.length !== 1) return null;
  const markAt = marks[0]!;
  const crates = board.pixels.flatMap((tile, i) => same(tile, crossing.loosePiece) ? [i] : []);
  const wet = new Set(board.pixels.flatMap((tile, i) => tile.every(color => color === crossing.surface) ? [i] : []));
  const support = new Set(scene.footholds.map(board.index));
  const floor = new Set(board.pixels.flatMap((tile, i) => tile.every(color => color === scene.floor) ? [i] : []));
  const goals = evidence.goals.map(board.index);
  const dry = new Set([...floor, ...support, ...actors, ...crates, ...goals]);
  const walk = (role: 0 | 1) => routes(board, actors[role], (from, to, dir) => dry.has(to) && to !== markAt
    && to !== actors[1 - role] && !crates.includes(to) && (role !== 1 || !crates.includes(board.move(from, dir, -1))));
  const pusherPaths = walk(0);
  const actorName = (role: 0 | 1) => `${colorName([pusher, puller][role]!.color, palette)} actor`;
  const choose = (side: Side, label: string, reason: string) => {
    const build = (id: string, phase: Phase, kind: DiscoveryTrial['kind'], question: string, target: number, steps: Path,
      extras: Partial<DiscoveryTrial> = {}) => ({ id: `alignment:${id}`, choice: { kind, objective: label,
        question: `${reason} ${question}`, unlocksAccess: true, evidence: 'recorded_change' as const,
        target: board.boxes[target]!, steps, alignment: { phase, side }, ...extras } });
    const select = (role: 0 | 1, question: string) => {
      const [l, t, r, b] = board.boxes[actors[role]]!;
      return allowed.includes('ACTION6') && !refused.includes(`select:${activeIndex}:${actors[role]}`)
        ? build(`select:${activeIndex}:${actors[role]}`, 'select', 'test_control_transfer', question, actors[role],
          [{ action: 'ACTION6', position: board.boxes[actors[role]]! }], { point: [Math.floor((l + r) / 2), Math.floor((t + b) / 2)] }) : null;
    };
    return { build, select };
  };
  if (evidence.traversal) {
    const { side, from, to } = evidence.traversal;
    const start = board.index(from), outlet = board.index(to);
    const { build, select } = choose(side, 'Bring both actors to the yellow cells',
      'The first aligned Space moved an actor onto a yellow cell, providing a verified crossing.');
    const pending = actors.findIndex(position => !goals.includes(position)) as -1 | 0 | 1;
    if (pending === -1) return null;
    const reached = pending === 0 ? 1 : 0;
    if (actors[reached] === outlet) {
      if (active !== reached) return select(reached, 'Select the actor at the outlet to clear the landing cell.');
      const path = walk(reached);
      const otherGoal = goals.find(goal => goal !== outlet && path.get(goal)?.length);
      if (otherGoal === undefined || refused.includes(`clear:${outlet}`)) return null;
      return build(`clear:${outlet}`, 'approach', 'test_crossing', 'Step onto the other yellow cell to leave the landing free.',
        otherGoal, path.get(otherGoal)!.slice(0, limit));
    }
    if (active !== pending) return select(pending, 'Select the actor still on this side.');
    const path = walk(pending).get(start);
    if (!path || evidence.probes?.includes(`reuse:${pending}`)) return null;
    if (path.length >= limit) return build(`approach:${pending}`, 'approach', 'test_crossing',
      'Follow the verified footholds.', start, path.slice(0, limit));
    return build(`probe:reuse:${pending}`, 'probe', 'test_mark', 'Reuse the observed Space crossing from the same foothold.',
      start, [...path, { action: 'ACTION5', position: from }]);
  }
  const possible = [{ at: markAt, shift: null }, ...board.directions.flatMap(dir => {
    const at = board.move(markAt, dir), from = board.move(markAt, dir, -1);
    return floor.has(at) && pusherPaths.has(from) && !refused.includes(`position:${markAt}:${at}`)
      && goals.some(goal => board.distance(at, goal) < board.distance(markAt, goal)) ? [{ at, shift: dir }] : [];
  })];
  const inletDirections = board.directions.flatMap<{ dir: Direction; side: Side }>(dir => dir.dy === 1 && mark.sides.includes('bottom') ? [{ dir, side: 'bottom' as const }]
    : dir.dx === 1 && mark.sides.includes('right') ? [{ dir, side: 'right' as const }] : []);
  const approaches = possible.flatMap(({ at, shift }) => inletDirections.flatMap(({ dir, side }) => {
    let landing = board.move(at, dir), gap = 0;
    while (wet.has(landing) || support.has(landing)) { gap++; landing = board.move(landing, dir); }
    if (!dry.has(landing) || evidence.probes?.includes(`${side}:${at}:${landing}`)) return [];
    const placements = bridgePath(board, actors, landing, dry, wet, crates.length);
    if (!placements || placements.includes(at)) return [];
    const other = inletDirections.find(candidate => candidate.side !== side);
    const span = board.distance(at, landing);
    const projected = other ? board.move(at, other.dir, span) : -1;
    const outlet = goals.includes(projected) ? projected : undefined;
    const preview = outlet !== undefined && landing === activeIndex
      && landingPreview(board, landing, outlet, [pusher, puller][active]!, [pusher, puller][1 - active]!);
    return [{ at, shift, landing, side, gap, placements, span, outlet, preview,
      rank: side === 'bottom' && gap > 0 ? 0 : 1 }];
  })).sort((a, b) => Number(b.preview) - Number(a.preview) || a.rank - b.rank || Number(!!a.shift) - Number(!!b.shift)
    || a.placements.length - b.placements.length || a.gap - b.gap);
  const down = board.move(markAt, contactDirections[1]), right = board.move(markAt, contactDirections[3]);
  const rightPath = bridgePath(board, actors, right, dry, wet, Infinity);
  const directLimits = [
    !dry.has(down) && !wet.has(down) ? 'The cell directly below the sprite blocks entry.' : '',
    rightPath && rightPath.length > crates.length
      ? `The cell on the right needs ${rightPath.length} footholds. Only ${crates.length} movable objects are available to build them.` : '',
  ].filter(Boolean).join(' ');
  for (const goal of approaches) {
    const { side, landing, placements, at, shift, span, outlet, preview } = goal;
    const access = side === 'bottom'
      ? `Choose the bottom opening.${shift && directLimits ? ` ${directLimits}` : ''} This aligns the sprite with the isolated foothold. ${placements.length ? `The path needs ${placements.length} more foothold${placements.length === 1 ? '' : 's'}.` : 'The foothold is now reachable.'}`
      : 'Choose the right opening. There is a route to the foothold on that side.';
    const reach = outlet === undefined ? ''
      : ` The foothold lies ${span} ${span === 1 ? 'cell' : 'cells'} from the sprite. The same distance along the other axis would reach the marked destination at ${centerLabel(board.boxes[outlet]!)}.`;
    const reason = preview ? `The actor is on the foothold and a matching landing outline is visible at ${centerLabel(board.boxes[outlet!]!)}.`
      : `${access}${reach}`;
    const { build, select } = choose(side, `Test alignment from the ${side}`, reason);
    if (shift) {
      if (active !== 0) {
        const selection = select(0, `Select the ${actorName(0)}, whose push was observed, to reposition the sprite.`);
        if (selection) return selection;
        continue;
      }
      const path = pusherPaths.get(board.move(markAt, shift, -1))!;
      const note = 'Move the sprite into line with the foothold and verify its displacement before moving either crate.';
      if (path.length >= limit) return build(`walk:${at}`, 'approach', 'test_crossing', note, at, path.slice(0, limit));
      return build(`position:${markAt}:${at}`, 'position', 'test_push', note, at,
        [...path, { action: shift.action, position: board.boxes[markAt]! }], { object: board.boxes[markAt]!, objectDestination: board.boxes[at]! });
    }
    if (!placements.length) {
      const path = walk(active).get(landing);
      if (!path) {
        if (walk(active === 0 ? 1 : 0).has(landing)) {
          const selection = select(active === 0 ? 1 : 0, 'Select the actor with a clear route to the alignment foothold.');
          if (selection) return selection;
        }
        continue;
      }
      if (path.length) return build(`walk:${landing}`, 'approach', 'test_crossing',
        'Reach the foothold and check for a landing outline before testing the transfer.', landing, path.slice(0, limit));
      return build(`probe:${side}:${at}:${landing}`, 'probe', 'test_mark',
        preview ? 'Test Space and check whether the actor reaches that visible landing.'
          : 'Test Space from the aligned foothold. Compare the next board for a move, an opened route, or no effect.', landing,
        [{ action: 'ACTION5', position: board.boxes[landing]! }],
        preview ? { alignment: { phase: 'probe', side, preview: board.boxes[outlet!]! } } : undefined);
    }
    const move = firstCargoMove(board, { actors, active, crates, supports: [], cost: 0 }, dry, placements, markAt, refused);
    if (!move) continue;
    const note = move.support ? 'Test whether this crate creates the next foothold in the blue area.'
      : `Use the ${actorName(move.actor)} to move a crate toward the foothold path, then replan from the result.`;
    if (active !== move.actor) {
      const selection = select(move.actor, note);
      if (selection) return selection;
      continue;
    }
    if (move.path.length >= limit) return build(`walk:${move.from}`, 'approach', 'test_crossing', note, move.from, move.path.slice(0, limit));
    return build(`cargo:${cargoKey(move)}`, 'cargo', move.actor === 0 ? 'test_push' : 'test_pull', note, move.to,
      [...move.path, { action: move.action, position: board.boxes[move.end]! }], {
        object: board.boxes[move.from]!, objectDestination: board.boxes[move.to]!,
        alignment: { phase: 'cargo', side, ...(move.support ? { supportPattern: crossing.transformed } : {}) },
      });
  }
  return null;
}
