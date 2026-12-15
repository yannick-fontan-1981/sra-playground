import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { RelayModel, RelayState, RelayStep } from './observed-relay-plan.ts';
import { axial, type ExchangeAccess } from './relay-exchange-access.ts';
import { costs, distance, relaySuffix } from './relay-requirements.ts';
import { minimumAssignment } from './minimum-assignment.ts';

const near = (p: number, z: Set<number>) => Math.min(...[...z].map((q) => distance(p, q)));
const error = (p: number, q: number) =>
  Math.min(Math.abs((p % 64) - (q % 64)), Math.abs((p >> 6) - (q >> 6)));
type Goal = (s: RelayState) => boolean;
type Rank = (s: RelayState) => number;
type Guard = (t: RelayStep) => boolean;

// Materialize one possible cut. Each subgoal is priced using actual actor
// selections. No symbolic edge, phase length or stored command is executable.
export async function materializeExchange(
  m: RelayModel,
  s: RelayState,
  p: ExchangeAccess,
  remaining: number,
  budget: { left: number },
  prefix: RelayStep[],
  host?: NativeExecution,
) {
  const { z, w, origin, partner, target, work, site, bridge } = p;
  const route = prefix.slice(),
    stages: { role: string; cost: number }[] = [];
  let state = s,
    active = m.activeActor!,
    cost = 0;
  for (const step of prefix) {
    cost += 1 + Number(step.actor !== active);
    active = step.actor;
    state = step.after;
  }
  if (prefix.length) stages.push({ role: 'discriminate', cost });
  async function requireState(role: string, goal: Goal, rank: Rank, permits?: Guard) {
    if (goal(state)) return true;
    if (budget.left <= 0 || host?.signal?.aborted) return false;
    const found = await relaySuffix(
      { ...m, activeActor: active },
      state,
      remaining - cost,
      {
        nodes: Math.min(budget.left, 6000),
        width: 160,
        goal,
        rank: (r) => (goal(r) ? -1 : rank(r)),
        permits,
      },
      host,
    );
    if (!found) return false;
    budget.left -= found.expanded;
    if (found.status !== 'witness') return false;
    cost += found.cost!;
    for (const { command } of found.path) {
      route.push(command);
      active = command.actor;
      state = command.after;
    }
    stages.push({ role, cost });
    return true;
  }
  const push = (zone: Set<number>, site: number) => (r: RelayState) =>
    Math.min(
      ...r.loads.filter((l) => zone.has(l)).map((l) => distance(l, site) * 3 + distance(l, r.actors[w]!)),
    );
  const preserve: Guard = (t) => t.after.supports.length === state.supports.length;
  const deposit = (zone: Set<number>, at: number, protect?: Guard) =>
    requireState(
      'enable/' + at,
      (r) => r.supports.includes(at),
      push(zone, at),
      (t) =>
        t.after.supports.every((c) => state.supports.includes(c) || c === at) && (!protect || protect(t)),
    );
  const worker = (r: RelayState) => r.actors[w]!;
  const exchanger = (r: RelayState) => r.actors[z]!;
  // Keep an actor on the far side. If the builder needs to leave, a distinct
  // receiver in the launch region must still be reachable from a return line.
  const split: Guard = (t) => partner.has(worker(t.after)) !== partner.has(exchanger(t.after));
  if (
    !(await requireState(
      'stand/' + site,
      (r) => r.supports.includes(site),
      (r) => push(origin, site)(r) + error(worker(r), exchanger(r)),
      (t) => t.after.supports.every((c) => c === site) && split(t),
    ))
  )
    return;
  const returnCells = new Set([...origin].filter((c) => [...partner].some((b) => axial(m, c, b))));
  if (
    !(await requireState(
      'reserve',
      (r) => r.loads.some((c) => returnCells.has(c)),
      (r) =>
        Math.min(
          ...r.loads.filter((c) => origin.has(c)).map((c) => distance(worker(r), c) + 3 * near(c, partner)),
        ),
      (t) => preserve(t) && origin.has(worker(t.after)) && partner.has(exchanger(t.after)),
    ))
  )
    return;
  if (
    !(await requireState(
      'recover',
      (r) => origin.has(exchanger(r)) && partner.has(worker(r)),
      (r) => distance(exchanger(r), site),
      preserve,
    ))
  )
    return;
  const launch = new Set([...origin, site]);
  const scale = Math.max(1, ...p.landings.map((room) => Math.min(...[...room].map((c) => near(c, work)))));
  const progress = (r: RelayState) => {
    const from = exchanger(r),
      to = worker(r);
    if (work.has(to)) return near(from, launch);
    const hops = m.floor.has(from) ? p.hops.get(p.zone(from)) : undefined;
    return (
      near(to, work) / 3 +
      (hops === undefined
        ? distance(from, site) + scale * 3
        : hops === 0
          ? scale
          : near(from, work) + scale * hops)
    );
  };
  if (
    !(await requireState(
      'deliver',
      (r) => work.has(worker(r)) && launch.has(exchanger(r)),
      progress,
      preserve,
    ))
  )
    return;
  if (!(await deposit(work, bridge))) return;
  const connected = (c: number) => work.has(c) || target.has(c) || c === bridge;
  if (
    !(await requireState(
      'receive',
      (r) => target.has(exchanger(r)),
      (r) =>
        Math.min(
          ...r.loads
            .filter((c) => target.has(c))
            .map(
              (c) =>
                distance(worker(r), c) +
                Math.min(...[...launch].map((a) => distance(exchanger(r), a) + 5 * error(a, c))),
            ),
        ),
      (t) => preserve(t) && connected(worker(t.after)),
    ))
  )
    return;
  const targets = m.goals.map((g) => costs(m, state, g));
  if (
    !(await requireState(
      'occupy',
      (r) => m.goals.every((g) => r.actors.includes(g)),
      (r) => minimumAssignment(r.actors, targets),
    ))
  )
    return;
  return { route, cost, stages, site, bridge };
}
