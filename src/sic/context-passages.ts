import { permitted, pushable } from './context-material.ts';
import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Board, Intent } from './context-board.ts';
import { findRelayPlan, relayAxes, type RelayState } from './observed-relay-plan.ts';
import { pushAssignment, pushDistances } from './push-assignment.ts';
import { uniqueConnector } from './motion-subjects.ts';

type Stepper = (b: Board, t: Intent) => Board | undefined;
type NextPush = { from: number; to: number; protect: Set<number> };
type Stop = { actor: number; goals: number[]; supply: number[]; preserveAccess?: boolean; future?: NextPush };

function reachable(floor: Set<number>, start: number, blocked?: number) {
  const seen = new Set([start]);
  for (const n of seen) for (const d of relayAxes) if (n + d !== blocked && floor.has(n + d)) seen.add(n + d);
  return seen;
}

// The carrier's load is walkable for another actor. Its path may lack a
// surface of its own. Derive deadlines for the supplier and for each crossing
// from the same ordered sequence of future positions.
function schedule(b: Board, driver: number, path: number[]) {
  const roles = b.grid.roles,
    engine = roles[driver]!;
  const reserve = new Set(path);
  const stops: Stop[][] = path.map(() => []);
  const gaps = path.slice(1).filter((n) => !permitted(engine, b.cells[n]));
  const supplier = new Map<number, number>();
  for (const n of gaps) {
    const eligible = roles.flatMap((r, i) =>
      i !== driver && r.floor === b.cells[n] && pushable(r, engine.floor) ? [i] : [],
    );
    if (eligible.length !== 1) return;
    supplier.set(n, eligible[0]!);
  }
  for (const [i, r] of roles.entries()) {
    if (i === driver) continue;
    if (r.pass !== engine.load) return;
    const start = b.positions[i]!;
    const domain = new Set(
      Object.keys(b.cells)
        .map(Number)
        .filter((n) =>
          !reserve.has(n)
            ? permitted(r, b.cells[n]) || pushable(r, b.cells[n])
            : b.cells[n] === engine.pass || supplier.get(n) === i || n === path[0],
        ),
    );
    const cuts = path.filter(
      (n) =>
        domain.has(n) &&
        uniqueConnector(new Set([...domain].filter((v) => v !== n)), new Set([n]), start, [r.goal]) === n,
    );
    if (!reachable(domain, start).has(r.goal)) return;
    const deadlines = [0, ...cuts.map((n) => path.indexOf(n)).filter((k) => k > 0)];
    const supply = path.filter((n) => supplier.get(n) === i);
    for (const [j, k] of deadlines.entries()) {
      const next = deadlines[j + 1] ?? path.length;
      const due = supply.filter((n) => path.indexOf(n) > k && path.indexOf(n) <= next);
      const last = j === deadlines.length - 1;
      if (!due.length && !last && !k) continue;
      const far = reachable(domain, r.goal, path[k]);
      const goals = last
        ? [r.goal]
        : relayAxes.map((d) => path[k]! + d).filter((n) => far.has(n) && !reserve.has(n));
      if (!goals.length && !due.length) return;
      stops[k]!.push({ actor: i, goals, supply: due });
      if (last && due.length) stops[k]!.push({ actor: i, goals, supply: [] });
    }
  }
  return stops;
}

async function prepare(
  b: Board,
  dp: number | undefined,
  reserve: Set<number>,
  step: Stop,
  execution?: NativeExecution,
) {
  const { actor, goals, supply } = step;
  const role = b.grid.roles[actor]!,
    origin = b.positions[actor]!;
  const floor = new Set(
    Object.keys(b.cells)
      .map(Number)
      .filter(
        (n) =>
          (!reserve.has(n) || n === dp || supply.includes(n)) &&
          (!b.positions.includes(n) || n === origin) &&
          (permitted(role, b.cells[n]) || pushable(role, b.cells[n])),
      ),
  );
  const region = reachable(floor, origin);
  const loads = [...region].filter((n) => pushable(role, b.cells[n]));
  if (supply.some((n) => !region.has(n)) || (!goals.some((n) => region.has(n)) && !supply.length)) return;
  const model = {
    floor: region,
    water: new Set<number>(),
    plate: null,
    gates: [],
    arms: [],
    trigger: '',
    goals,
    controls: [relayAxes.map((axis) => ({ action: String(axis), axis }))],
    capacity: [1],
  };
  const state: RelayState = { actors: [origin], loads, reflectors: [], supports: [] };
  // When a producer can also reach its own goal, clear that return
  // before pushing and require it to remain open after delivery.
  const keepAccess = step.preserveAccess && supply.length && goals.some((n) => region.has(n));
  const open = (s: RelayState) => {
    const walkable = new Set([...region].filter((n) => !s.loads.includes(n)));
    const seen = reachable(walkable, s.actors[0]!);
    return goals.some((n) => seen.has(n));
  };
  // A helper can leave a pushable obstruction on its way back. Exclude
  // preparations that would seal this return even if every free stance
  // were usable. The forward simulation below still has to reach the goal.
  const escape = (s: RelayState) => {
    if (!step.future) return true;
    const { from, to, protect } = step.future;
    if (s.loads.some((n) => protect.has(n))) return false;
    const occupied = new Set(s.loads);
    occupied.delete(to);
    occupied.add(from);
    for (const n of reserve) if (b.cells[n] === role.load) occupied.add(n);
    const ok = (n: number) => occupied.has(n) || region.has(n) || permitted(role, b.cells[n]);
    const seen = new Set([s.actors[0]!]);
    for (const n of seen)
      for (const d of relayAxes) {
        const m = n + d,
          beyond = m + d;
        if (seen.has(m) || !ok(m)) continue;
        if (!occupied.has(m) || (ok(beyond) && !occupied.has(beyond))) seen.add(m);
      }
    return goals.some((n) => seen.has(n));
  };
  const accept = (s: RelayState) =>
    supply.length
      ? supply.every((n) => s.loads.includes(n)) &&
        !reserve.has(s.actors[0]!) &&
        (!keepAccess || open(s)) &&
        escape(s)
      : goals.includes(s.actors[0]!);
  if (accept(state)) return [];
  const objective = supply.length
    ? { ...pushAssignment(supply.map((n) => pushDistances(region, n))), accept }
    : {
        accept,
        rank: (s: RelayState) =>
          Math.min(
            ...goals.map(
              (n) => Math.abs((s.actors[0]! >> 6) - (n >> 6)) + Math.abs((s.actors[0]! % 64) - (n % 64)),
            ),
          ),
      };
  const options = { yieldControl: execution?.yieldControl ?? (async () => {}), signal: execution?.signal };
  const prefix =
    keepAccess && !open(state)
      ? await findRelayPlan(model, state, {
          ...options,
          maxNodes: 512,
          objective: { ...objective, rank: () => 0, accept: open },
        })
      : [];
  if (!prefix || execution?.signal?.aborted) return;
  const route = await findRelayPlan(model, prefix.at(-1)?.after ?? state, {
    ...options,
    maxNodes: 4096,
    singleStep: !supply.length,
    objective,
  });
  return route && [...prefix, ...route].map((t) => ({ actor, axis: +t.action }));
}

export async function planMovingPassages(initial: Board, advance: Stepper, execution?: NativeExecution) {
  for (const [actor, role] of initial.grid.roles.entries()) {
    if (role.pass === undefined) continue;
    const start = initial.positions[actor]!;
    const delta = role.goal - start;
    const projected = (d: number) =>
      Math.abs(d) === 64 ? ((role.goal >> 6) - (start >> 6)) * 64 : (role.goal % 64) - (start % 64);
    const axis = relayAxes.find(
      (d) =>
        initial.cells[start + d] === role.load &&
        projected(d) / d > 0 &&
        (delta === projected(d) || relayAxes.includes(delta - projected(d))),
    );
    if (!axis) continue;
    const distance = projected(axis),
      finish = delta - distance;
    const path = Array.from({ length: distance / axis + 1 }, (_, i) => start + (i + 1) * axis);
    if (path.some((n) => initial.cells[n] === undefined)) continue;
    const stages = schedule(initial, actor, path);
    if (!stages) continue;
    const reserve = new Set(path),
      steps: Intent[] = [];
    let state: Board = initial;
    const trySteps = (series?: Intent[]) => {
      if (!series) return false;
      for (const t of series) {
        const next = advance(state, t);
        if (!next) return false;
        state = next;
        steps.push(t);
      }
      return true;
    };
    for (const [index, stops] of stages.entries()) {
      if (index && !trySteps([{ actor, axis }])) return;
      if (state.cells[path[index]!] !== role.load) return;
      for (const stop of stops) {
        if (execution?.signal?.aborted) return;
        const subplan = await prepare(state, path[index]!, reserve, stop, execution);
        if (!trySteps(subplan)) return;
      }
    }
    if (finish && !trySteps([{ actor, axis: finish }])) return;
    if (state.grid.roles.every((r, i) => state.positions[i] === r.goal)) return steps;
  }
}

// Relax a foreign surface only when a unique producer can cover it with
// a material this role accepts. One delivery costs more than a full walk.
// This search asks for prerequisites. Only forward replay can supply a plan.
function passageNeeds(b: Board, actor: number, stance?: number) {
  const roles = b.grid.roles,
    role = roles[actor]!,
    origin = b.positions[actor]!;
  const surface = (r: typeof role, c: number) => c === r.floor || c === r.pass;
  const providers = new Map<number, number>();
  for (const [i, r] of roles.entries()) {
    if (actor === i || !surface(role, r.load)) continue;
    for (const material of new Set([r.floor, r.pass])) {
      if (material === undefined) continue;
      providers.set(material, providers.has(material) ? -1 : i);
    }
  }
  const rate = 2 * Object.keys(b.cells).length + 1;
  const costs = new Map([[origin, 0]]),
    parent = new Map<number, number>(),
    pending = new Set([origin]);
  const missing = new Map<number, number>();
  while (pending.size) {
    let cell = pending.values().next().value!;
    for (const n of pending) if (costs.get(n)! < costs.get(cell)!) cell = n;
    pending.delete(cell);
    if (cell === (stance ?? role.goal)) {
      const path = new Set([cell]),
        supply: { supplier: number; cell: number }[] = [];
      for (const n of path) {
        if (n === origin) break;
        if (missing.has(n)) supply.push({ supplier: missing.get(n)!, cell: n });
        path.add(parent.get(n)!);
      }
      return { path, supply };
    }
    for (const axis of relayAxes) {
      const n = cell + axis,
        color = b.cells[n];
      if (color === undefined || b.positions.includes(n)) continue;
      if (stance !== undefined && pushable(role, color)) continue;
      const charge = permitted(role, color) ? 1 : color === role.load ? 2 : rate;
      if (charge === rate) {
        const provider = providers.get(color);
        if (provider === undefined || provider < 0) continue;
        missing.set(n, provider);
      }
      const score = costs.get(cell)! + charge;
      if (score >= (costs.get(n) ?? Infinity)) continue;
      parent.set(n, cell);
      costs.set(n, score);
      pending.add(n);
    }
  }
}

// A supplier can have an inaccessible goal of its own. Separate its
// deliveries from its arrival and revisit it after a peer has acted.
export async function planSuppliedPassages(initial: Board, advance: Stepper, execution?: NativeExecution) {
  const roles = initial.grid.roles,
    needs = roles.map((_, i) => passageNeeds(initial, i));
  if (needs.some((n) => !n) || !needs.some((n) => n?.supply.length)) return;
  const tasks = roles.map((role, i) => {
    const supply = [
      ...new Set(needs.flatMap((n) => n!.supply.filter((t) => t.supplier === i).map((t) => t.cell))),
    ];
    const paths = new Set(needs.flatMap((n, j) => (i === j ? [] : [...n!.path])));
    return { actor: i, goals: [role.goal], supply, paths };
  });
  const attempt = async (steps: Intent[] = [], first = initial.active, claims?: Set<number>) => {
    let state = initial;
    for (const t of steps) {
      const next = advance(state, t);
      if (!next) return;
      state = next;
    }
    for (let round = 0; round < roles.length; round++) {
      const previous = steps.length;
      for (let k = 0; k < roles.length; k++) {
        const i = (first + k) % roles.length,
          role = roles[i]!,
          task = tasks[i]!;
        const reserve = new Set(
          [...(claims && i === first ? claims : task.paths)].filter((n) => state.cells[n] === role.load),
        );
        for (const supply of task.supply.length ? [task.supply, []] : [[]]) {
          if (execution?.signal?.aborted) return;
          if (
            supply.length
              ? supply.every((n) => state.cells[n] === role.load)
              : state.positions[i] === role.goal
          )
            continue;
          const path = await prepare(
            state,
            undefined,
            reserve,
            { ...task, supply, preserveAccess: true },
            execution,
          );
          if (!path?.length) break;
          for (const t of path) {
            const next = advance(state, t);
            if (!next) return;
            state = next;
            steps.push(t);
          }
        }
      }
      if (roles.every((r, i) => state.positions[i] === r.goal)) return steps;
      if (previous === steps.length) return;
    }
  };
  const direct = await attempt();
  if (direct || execution?.signal?.aborted) return direct;

  // A missing delivery may require somebody else to provide the stance
  // for the push. Protect the recipient's route and free it for the
  // producer as soon as that delivery has been carried out.
  for (const task of tasks) {
    const actor = task.actor,
      role = roles[actor]!;
    if (!task.supply.length) continue;
    const claims = new Set(
      needs.flatMap((n) => (n!.supply.some((t) => t.supplier === actor) ? [...n!.path] : [])),
    );
    for (const to of task.supply)
      for (const axis of relayAxes) {
        const from = to - axis,
          stance = from - axis;
        if (initial.cells[from] !== role.load || claims.has(from) || !permitted(role, initial.cells[stance]))
          continue;
        const access = passageNeeds(initial, actor, stance);
        if (!access?.supply.length || access.path.has(from)) continue;
        const supplier = access.supply[0]!.supplier;
        if (access.supply.some((t) => t.supplier !== supplier) || roles[supplier]!.load !== role.floor)
          continue;
        const reserve = new Set([...access.path].filter((n) => initial.cells[n] === role.floor));
        const protect = new Set([from, ...[...claims].filter((n) => initial.cells[n] === role.load)]);
        const supply = [...new Set([to, ...access.supply.map((t) => t.cell)])];
        const prefix = await prepare(
          initial,
          undefined,
          reserve,
          {
            actor: supplier,
            goals: tasks[supplier]!.goals,
            supply,
            future: { from, to, protect },
          },
          execution,
        );
        if (execution?.signal?.aborted) return;
        if (!prefix?.length) continue;
        const plan = await attempt(prefix, actor, claims);
        if (plan || execution?.signal?.aborted) return plan;
      }
  }
}

// Pure dependency extraction, without plan search or execution.
export { schedule as passageObligations };
