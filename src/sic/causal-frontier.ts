/** Plan through measured returns to reach an untried intervention. */
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { inputKey } from './element-test-battery.ts';

export type FrontierInput = { command: NativeCommand; informative: boolean };
export type FrontierState = { reference: string; inputs: readonly FrontierInput[] };
export type FrontierEdge = { command: NativeCommand; to: string; evidence: string; contradicted?: boolean };
export type FrontierMap = Record<string, FrontierState>;
export type FrontierEdges = Record<string, Record<string, FrontierEdge>>;
export type FrontierPlan = { approach: readonly FrontierEdge[]; trial: FrontierInput; target: string; evidence: string[] };

export function rememberFrontier(map: FrontierMap, state: string, entry: FrontierState, capacity = 192) {
  // Refresh the address in insertion order. Return evidence is stored separately.
  delete map[state];
  map[state] = entry;
  if (Object.keys(map).length > capacity) delete map[Object.keys(map)[0]!];
}

export function frontierPlan(states: FrontierMap, edges: FrontierEdges, start: string,
  available: readonly FrontierInput[], budget: number): FrontierPlan | undefined {
  if (budget < 1) return;
  const queue: { state: string; path: FrontierEdge[] }[] = [{ state: start, path: [] }];
  const seen = new Set([start]);
  const allowed = new Set(available.map(input => inputKey(input.command)));
  let best: FrontierPlan | undefined;
  let priority = Infinity;
  for (const { state, path } of queue) {
    const observed = states[state];
    const actions = state === start ? available : observed?.inputs ?? [];
    const previous = edges[state] ?? {};
    for (const input of actions) {
      const measured = previous[inputKey(input.command)];
      // A contradictory return has an unresolved prediction too, but repeating
      // it here would not be a new experiment.
      if (measured) continue;
      if (!input.informative) continue;
      const cost = path.length + 1;
      if (cost >= priority) continue;
      priority = cost;
      best = { approach: path, trial: input, target: state,
        evidence: [...path.map(edge => edge.evidence), ...(observed ? [observed.reference] : [])] };
    }
    if (path.length + 2 > budget || path.length + 2 >= priority) continue;
    for (const edge of Object.values(previous)) {
      if (edge.contradicted || seen.has(edge.to)) continue;
      if (!path.length && !allowed.has(inputKey(edge.command))) continue;
      if (!states[edge.to]) continue;
      seen.add(edge.to);
      queue.push({ state: edge.to, path: [...path, edge] });
    }
  }
  return best;
}
