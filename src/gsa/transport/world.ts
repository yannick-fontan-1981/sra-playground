import { closeLeaves } from '../close-leaves.ts';
import type { State } from '../push-step.ts';
import type { PushSpace } from '../push-portfolio.ts';

/**
 * The worker consumes a serializable, port-labelled graph. A command takes
 * the operator to the named neighbour. On contact, an interchangeable load
 * must be able to leave by the same port. Port pairs need not be axes.
 * A negative neighbour denotes a missing edge. External cells are 0-based.
 */
export interface TransportProblem {
  edges: readonly (readonly number[])[];
  opposite: readonly number[];
  goals: readonly number[];
  start: State;
  /** Optional physical site numbers for traces and file interoperability. */
  labels?: readonly number[];
  /** Only use geometry-dependent accelerators for a proven rectangular embedding. */
  stride?: number;
  /** Optional padded row count for rectangular interchange. */
  height?: number;
  /** Floor positions written as '-' or '_' in an imported grid. */
  alternateFloor?: readonly number[];
  /** Row boundaries and outside padding for lossless export of derived problems. */
  rows?: readonly string[];
}

export function observeGraph(space: PushSpace, start: State): TransportProblem {
  const labels = [...space.floor].sort((a, b) => a - b);
  const at = new Map(labels.map((p, i) => [p, i]));
  const site = (p: number) => {
    const id = at.get(p);
    if (id === undefined) throw RangeError('Position outside the transport graph');
    return id;
  };
  const dirs = space.directions;
  const stride =
    dirs.length === 4 && dirs[0] === -dirs[1]! && dirs[1]! > 1 && dirs[2] === -1 && dirs[3] === 1
      ? dirs[1]
      : undefined;
  return {
    edges: labels.map((p) => dirs.map((d) => at.get(p + d) ?? -1)),
    opposite: dirs.map((d) => dirs.indexOf(-d)),
    goals: space.goals.map(site),
    start: { player: site(start.player), boxes: start.boxes.map(site) },
    labels,
    stride,
  };
}

export type Shift = { from: number; dir: number };
export type Endpoint = { state: State; actions: Shift[] };

export function ordered(sites: readonly number[]) {
  return sites.slice().sort((a, b) => a - b);
}
function integerIndex(n: number, size: number) {
  return Number.isSafeInteger(n) && n >= 0 && n < size;
}

export function validateProblem(problem: TransportProblem) {
  const { edges, opposite, goals, start, labels } = problem;
  if (!edges.length || !opposite.length || !integerIndex(start.player, edges.length))
    throw RangeError('Missing operator or ports');
  if (
    labels &&
    (labels.length !== edges.length ||
      new Set(labels).size !== labels.length ||
      !labels.every(Number.isSafeInteger))
  )
    throw RangeError('Invalid site labels');
  if (start.boxes.length !== goals.length || start.boxes.includes(start.player))
    throw RangeError('Incompatible loads, destinations or operator');
  for (const list of [goals, start.boxes])
    if (!list.every((p) => integerIndex(p, edges.length)) || new Set(list).size !== list.length)
      throw RangeError('Invalid or duplicate site');
  opposite.forEach((r, d) => {
    if (!integerIndex(r, opposite.length) || opposite[r] !== d || r === d)
      throw RangeError('Every port needs its inverse');
  });
  edges.forEach((row, x) => {
    if (row.length !== opposite.length) throw RangeError('Incorrect port count');
    row.forEach((y, d) => {
      if (y === -1) return;
      if (!integerIndex(y, edges.length) || y === x || edges[y]?.[opposite[d]!] !== x)
        throw RangeError('Non-reversible edge');
    });
  });
}

// Work arrays are local to the search. Each traversal changes its stamp,
// so a caller can reuse the same storage for every reachable component.
export class Walk {
  readonly world: World;
  readonly queue: Int32Array;
  readonly distance: Int32Array;
  private readonly edge: Int32Array;
  private readonly stamps: Uint32Array;
  private epoch = 0;
  count = 0;
  anchor = -1;
  constructor(world: World) {
    this.world = world;
    this.queue = new Int32Array(world.size);
    this.distance = new Int32Array(world.size);
    this.edge = new Int32Array(world.size);
    this.stamps = new Uint32Array(world.size);
  }
  has(p: number) {
    return this.count > 0 && this.stamps[p] === this.epoch;
  }
  exclude(mask: Uint8Array) {
    let n = 0,
      minimum = Infinity;
    for (let i = 0; i < this.count; i++) {
      const p = this.queue[i]!;
      if (mask[p]) this.stamps[p] = 0;
      else {
        this.queue[n++] = p;
        minimum = Math.min(minimum, p);
      }
    }
    this.count = n;
    this.anchor = n ? minimum : -1;
  }
  visit(source: number, blocked: ArrayLike<number>, until?: number) {
    if (++this.epoch === 0x100000000) {
      this.stamps.fill(0);
      this.epoch = 1;
    }
    this.count = 0;
    this.anchor = -1;
    if (source < 0 || !this.world.live[source] || blocked[source]) return this;
    const { queue, stamps, edge, distance, epoch } = this;
    const { ports, degree } = this.world;
    let minimum = source,
      n = 1;
    queue[0] = source;
    stamps[source] = epoch;
    distance[source] = 0;
    edge[source] = -1;
    for (let i = 0; i < n; i++) {
      if (until !== undefined && stamps[until] === epoch) break;
      const p = queue[i]!;
      for (let d = 0; d < degree; d++) {
        const q = ports[p * degree + d]!;
        if (q < 0 || blocked[q] || stamps[q] === epoch) continue;
        stamps[q] = epoch;
        distance[q] = distance[p]! + 1;
        edge[q] = d;
        minimum = Math.min(minimum, q);
        queue[n++] = q;
      }
    }
    this.count = n;
    this.anchor = minimum;
    return this;
  }
  path(p: number) {
    if (!this.has(p)) throw Error('Operator cannot reach stance');
    const result: number[] = [];
    while (this.edge[p] !== -1) {
      const d = this.edge[p]!;
      result.push(d + 1);
      p = this.world.back(p, d);
    }
    return result.reverse();
  }
}

export class World {
  readonly size: number;
  readonly degree: number;
  readonly ports: Int32Array;
  readonly opposite: readonly number[];
  readonly labels: readonly number[];
  readonly start: State;
  readonly goals: number[];
  readonly goal: Uint8Array;
  readonly live: Uint8Array;
  readonly cells: number[];
  readonly stride?: number;
  readonly problem: TransportProblem;
  readonly close: boolean;
  constructor(problem: TransportProblem, close = true) {
    validateProblem(problem);
    const { edges, opposite, start, goals } = problem;
    this.problem = problem;
    this.close = close;
    this.size = edges.length;
    this.degree = opposite.length;
    this.ports = new Int32Array(this.size * this.degree).fill(-1);
    this.opposite = opposite;
    this.labels = problem.labels ?? edges.map((_, i) => i);
    const zone = new Set([start.player]);
    for (const x of zone) for (const y of edges[x]!) if (y >= 0) zone.add(y);
    const occupied = new Set(start.boxes),
      targets = new Set(goals);
    for (const p of [...start.boxes, ...goals]) {
      if (!zone.has(p) && targets.has(p) !== occupied.has(p)) throw Error('Unsatisfiable detached component');
    }
    this.start = { player: start.player, boxes: ordered(start.boxes.filter((p) => zone.has(p))) };
    this.goals = ordered(goals.filter((p) => zone.has(p)));
    this.goal = this.mask(this.goals);
    const retained = close
      ? closeLeaves(zone, (p) => edges[p]!, [start.player, ...this.start.boxes, ...this.goals])
      : zone;
    this.cells = ordered([...retained]);
    this.live = this.mask(this.cells);
    for (const p of retained) {
      for (let d = 0; d < this.degree; d++) {
        const q = edges[p]![d]!;
        if (retained.has(q)) this.ports[p * this.degree + d] = q;
      }
    }
    const stride = problem.stride;
    if (stride !== undefined && Number.isSafeInteger(stride) && stride > 1 && this.degree === 4) {
      const axes = [-stride, stride, -1, 1];
      const index = new Map(this.cells.map((p) => [this.labels[p]!, p]));
      if (
        this.cells.every((p) =>
          axes.every((dx, d) => {
            const y = this.labels[p]! + dx;
            const rowOK = d < 2 || Math.floor(y / stride) === Math.floor(this.labels[p]! / stride);
            return this.next(p, d) === (rowOK ? (index.get(y) ?? -1) : -1);
          }),
        )
      )
        this.stride = stride;
    }
  }
  next(p: number, d: number) {
    return p < 0 ? -1 : this.ports[p * this.degree + d]!;
  }
  back(p: number, d: number) {
    return this.next(p, this.opposite[d]!);
  }
  mask(cells: readonly number[]) {
    const used = new Uint8Array(this.size);
    for (const p of cells) used[p] = 1;
    return used;
  }
  solved(boxes: readonly number[]) {
    return boxes.length === this.goals.length && boxes.every((p) => !!this.goal[p]);
  }
  walk(state: State) {
    return new Walk(this).visit(state.player, this.mask(state.boxes));
  }
  regions(boxes: readonly number[]) {
    const blocked = this.mask(boxes),
      walk = new Walk(this),
      anchors: number[] = [];
    for (const p of this.cells)
      if (!blocked[p]) {
        anchors.push(p);
        walk.visit(p, blocked);
        for (let i = 0; i < walk.count; i++) blocked[walk.queue[i]!] = 1;
      }
    return anchors;
  }
  /** A canonical key is meaningful only within one graph and rule set. */
  key(state: State) {
    return ordered(state.boxes).join(',') + '/' + this.walk(state).anchor;
  }
  // Enumerate elementary operations. A reverse step carries its FORWARD inverse.
  *steps(
    state: State,
    inverse = false,
    blocked = this.mask(state.boxes),
    walk = new Walk(this).visit(state.player, blocked),
  ) {
    for (const [index, p] of state.boxes.entries())
      for (let d = 0; d < this.degree; d++) {
        const q = this.next(p, d);
        if (q < 0 || blocked[q]) continue;
        const stop = inverse ? this.next(q, d) : p;
        // Two opposite ports may lead to the same neighbour. The load
        // vacates p in this step, so its operator may arrive there.
        if (stop < 0 || (inverse && stop !== p && blocked[stop]) || !walk.has(inverse ? q : this.back(p, d)))
          continue;
        const boxes = state.boxes.slice();
        boxes[index] = q;
        yield {
          state: { player: stop, boxes },
          index,
          action: inverse ? { from: q, dir: this.opposite[d]! } : { from: p, dir: d },
        };
      }
  }
  /** Each macro is compiled back into physical commands and checked again. */
  follow(start: State, actions: readonly Shift[], commands?: number[]) {
    const boxes = start.boxes.slice(),
      used = this.mask(boxes),
      walk = new Walk(this);
    let player = start.player;
    for (const { from, dir } of actions) {
      if (!used[from] || !integerIndex(dir, this.degree)) return;
      const to = this.next(from, dir),
        at = this.back(from, dir);
      if (to < 0 || used[to] || !walk.visit(player, used).has(at)) return;
      if (commands) commands.push(...walk.path(at), dir + 1);
      boxes[boxes.indexOf(from)] = to;
      used[from] = 0;
      used[to] = 1;
      player = from;
    }
    return { player, boxes };
  }
}

/** Game playback stops on the first win. Diagnostic witnesses may revisit
 * a solved position while joining two independently generated paths. */
export type Playback = 'game' | 'witness';
export function replay(
  problem: TransportProblem,
  commands: readonly number[],
  circular = false,
  mode: Playback = 'game',
) {
  validateProblem(problem);
  const { start, goals, edges, opposite } = problem;
  const boxes = start.boxes.slice(),
    occupied = new Set(boxes);
  const done = () => goals.every((p) => occupied.has(p));
  const shifts: Shift[] = [];
  let player = start.player;
  for (const command of commands) {
    if (mode === 'game' && done() && (!circular || shifts.length)) return;
    const dir = command - 1;
    if (!integerIndex(dir, opposite.length)) return;
    const to = edges[player]![dir]!;
    if (to < 0) return;
    if (occupied.has(to)) {
      const q = edges[to]![dir]!;
      if (q < 0 || occupied.has(q)) return;
      occupied.delete(to);
      occupied.add(q);
      boxes[boxes.indexOf(to)] = q;
      shifts.push({ from: to, dir });
    }
    player = to;
  }
  return { state: { player, boxes }, shifts, solved: done() && (!circular || shifts.length > 0) };
}
