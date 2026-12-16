import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Board, Intent } from './context-board.ts';
import { findRelayPlan, relayAxes, type RelayState } from './observed-relay-plan.ts';
import { pushAssignment, pushDistances } from './push-assignment.ts';
import { uniqueConnector } from './motion-subjects.ts';

type Stepper = (b: Board, t: Intent) => Board | undefined;
type Stop = { actor: number; goals: number[]; supply: number[] };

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
  const gaps = path.slice(1).filter((n) => b.cells[n] !== engine.floor && b.cells[n] !== engine.pass);
  const supplier = new Map<number, number>();
  for (const n of gaps) {
    const eligible = roles.flatMap((r, i) =>
      i !== driver && r.floor === b.cells[n] && r.load === engine.floor ? [i] : [],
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
            ? b.cells[n] === r.floor || b.cells[n] === r.load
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
    }
  }
  return stops;
}

async function prepare(b: Board, dp: number, reserve: Set<number>, step: Stop, execution?: NativeExecution) {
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
          (b.cells[n] === role.floor || b.cells[n] === role.load || b.cells[n] === role.pass),
      ),
  );
  const region = reachable(floor, origin);
  const loads = [...region].filter((n) => b.cells[n] === role.load);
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
  const accept = (s: RelayState) =>
    supply.length
      ? supply.every((n) => s.loads.includes(n)) && !reserve.has(s.actors[0]!)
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
  const route = await findRelayPlan(model, state, {
    maxNodes: 4096,
    singleStep: !supply.length,
    yieldControl: execution?.yieldControl ?? (async () => {}),
    signal: execution?.signal,
    objective,
  });
  return route?.map((t) => ({ actor, axis: +t.action }));
}

export async function planMovingPassages(initial: Board, advance: Stepper, execution?: NativeExecution) {
  for (const [actor, role] of initial.grid.roles.entries()) {
    if (role.pass === undefined) continue;
    const start = initial.positions[actor]!;
    const axis = relayAxes.find(
      (d) =>
        initial.cells[start + d] === role.load &&
        (role.goal - start) / d > 0 &&
        Number.isInteger((role.goal - start) / d) &&
        Math.abs((role.goal - start) / d) < 64,
    );
    if (!axis) continue;
    const path = Array.from({ length: (role.goal - start) / axis + 1 }, (_, i) => start + (i + 1) * axis);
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
    if (state.grid.roles.every((r, i) => state.positions[i] === r.goal)) return steps;
  }
}
