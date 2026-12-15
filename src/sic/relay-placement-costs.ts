import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import { relaySingleSteps, type RelayState, type RelayModel } from './observed-relay-plan.ts';

type Reduced = {
  cost: (s: RelayState, active: number, cargo?: number) => number;
  minimum: Map<number, number>;
};
// Distances include selection cost. Other cargo is hidden in this table, so
// the distances rank candidate poses and never establish impossibility.
async function stageCosts(
  m: RelayModel,
  supports: number[],
  next: number | undefined,
  host?: NativeExecution,
): Promise<Reduced | undefined> {
  const floor = [...m.floor, ...supports],
    index = new Map(floor.map((x, i) => [x, i + 1]));
  const stride = floor.length + 1,
    slots = next === undefined ? 1 : stride;
  const id = (a: number, b: number, l?: number) =>
    ((index.get(a)! * stride + index.get(b)!) * slots + (l === undefined ? 0 : index.get(l)!)) * 2;
  const infinity = 65535;
  const costs = new Uint16Array(stride * stride * slots * 2).fill(infinity);
  const back: (number[] | undefined)[] = new Array(costs.length);
  const queue: number[][] = [[]];
  const seed = (p: number) => {
    if (costs[p] === 0) return;
    costs[p] = 0;
    queue[0]!.push(p);
  };
  let processed = 0;
  const loads = next === undefined ? [undefined] : floor;
  const installed = supports.slice().sort((a, b) => a - b);
  for (const a of floor)
    for (const b of floor) {
      if (a === b) continue;
      if (next === undefined && m.goals.includes(a) && m.goals.includes(b)) {
        seed(id(a, b));
        seed(id(a, b) + 1);
      }
      for (const l of loads) {
        if (l === a || l === b) continue;
        if (processed++ % 2048 === 0 && host) await host.yieldControl();
        if (host?.signal?.aborted) return;
        const start = id(a, b, l);
        const s: RelayState = {
          actors: [a, b],
          loads: l === undefined ? [] : [l],
          reflectors: [],
          supports: installed,
        };
        for (const t of relaySingleSteps(m, s)) {
          const z = t.after;
          if (z.supports.length > installed.length) {
            if (next === undefined || !z.supports.includes(next)) continue;
          }
          const target = id(z.actors[0]!, z.actors[1]!, z.loads[0]) + t.actor;
          if (!Number.isInteger(target)) continue;
          if (z.supports.length > installed.length) seed(target);
          (back[target] ??= []).push(start + t.actor);
        }
      }
    }
  // The source with the same selected actor pays one command, the other two.
  for (let d = 0; d < queue.length; d++)
    for (const cell of queue[d] ?? []) {
      if (costs[cell] !== d) continue;
      for (const here of back[cell] ?? [])
        for (let switchActor = 0; switchActor < 2; switchActor++) {
          const prior = here ^ switchActor,
            price = d + 1 + switchActor;
          if (price >= costs[prior]!) continue;
          costs[prior] = price;
          (queue[price] ??= []).push(prior);
        }
    }
  const minimum = new Map<number, number>();
  if (next !== undefined)
    for (const l of floor) {
      let best = infinity;
      for (const a of floor)
        for (const b of floor) {
          const key = id(a, b, l);
          best = Math.min(best, costs[key]!, costs[key + 1]!);
        }
      minimum.set(l, best);
    }
  return { minimum, cost: (s, i, c) => costs[id(s.actors[0]!, s.actors[1]!, c) + i] ?? infinity };
}

export function projectionSize(floor: number, sites: number) {
  let count = 0;
  for (let i = 0; i <= sites; i++) {
    const n = floor + i;
    count += n * (n - 1) * (i === sites ? 1 : n - 2);
  }
  return count;
}
export async function deliveryGuide(m: RelayModel, order: number[], host?: NativeExecution) {
  if (
    !order.length ||
    new Set(order).size !== order.length ||
    order.some((k) => !m.water.has(k)) ||
    projectionSize(m.floor.size, order.length) > 600000
  )
    return;
  const stages: Reduced[] = [];
  for (let i = 0; i <= order.length; i++) {
    const costs = await stageCosts(m, order.slice(0, i), order[i], host);
    if (!costs) return;
    stages.push(costs);
  }
  const n = order.length;
  return function rank(s: RelayState, active: number) {
    const i = s.supports.length,
      phase = stages[i]!;
    if (i === n) return phase.cost(s, active);
    const remaining = n - i;
    const reserve = s.loads.map((l) => {
      let best = 65535;
      for (let j = i + 1; j < n; j++) best = Math.min(best, stages[j]!.minimum.get(l) ?? 65535);
      return remaining === 1 ? 0 : best;
    });
    const total = reserve.reduce((a, b) => a + b, 0);
    let choose = Infinity;
    for (const [k, l] of s.loads.entries()) {
      // One choice pays the immediate delivery. The other prices are a
      // secondary preference, not a sum of independent physical costs.
      const later =
        s.loads.length === remaining
          ? total - reserve[k]!
          : reserve
              .filter((_, index) => index !== k)
              .sort((x, y) => x - y)
              .slice(0, remaining - 1)
              .reduce((a, b) => a + b, 0);
      choose = Math.min(choose, phase.cost(s, active, l) + later / 2);
    }
    return choose + remaining * (m.floor.size + n);
  };
}
