import type { RoleTest } from './visible-relations.ts';
import type { ControlTest } from './control-memory.ts';
import type { SeriesTest } from './series-effect.ts';
import type { ProbeComparison } from './coherence-probe.ts';
import type { NativeCommand, NativeObservation } from '../logos-engine/v6-native-types.ts';

type Transition = { action: string; destination: string | null; evidence: string };
export type ObservedCommandGraph = Record<string, Transition[]>;
export type ProbeOrder = {
  readonly probes: readonly { action: string; returns: number; deferred: boolean }[];
};
export interface ObservedCommandChoice {
  readonly probe: string;
  readonly relationChoice?: boolean;
  readonly discrimination?: ProbeComparison | SeriesTest | ControlTest | RoleTest;
  readonly evidence?: readonly string[];
  readonly alternative?: string;
  readonly criterion: 'only' | 'deferred' | 'fewer_returns' | 'encounter_order';
  readonly witnessedReturns: number;
  readonly alternativeReturns: number;
  readonly otherInputs: number;
  readonly nearestAlternatives: readonly { readonly action: string; readonly returns: number; readonly deferred: boolean }[];
}

export const observedCommandState = (observation: NativeObservation) =>
  `${observation.frame_hash}:${[...observation.available_action_refs].sort().join(',')}`;

export const observedCommandKey = (command: NativeCommand) => command.action_ref === 'ACTION6'
  ? `ACTION6:${command.data.x},${command.data.y}` : command.action_ref;

export const oppositeDirection: Readonly<Record<string, string>> = {
  ACTION1: 'ACTION2', ACTION2: 'ACTION1', ACTION3: 'ACTION4', ACTION4: 'ACTION3',
};

export function stationaryCommandEvidence(graph: ObservedCommandGraph, source: string, commands: readonly string[]) {
  const receipts = (graph[source] ?? []).filter(edge => commands.includes(edge.action) && edge.destination === source);
  return commands.length >= 2 && receipts.length === commands.length ? receipts.map(edge => edge.evidence) : null;
}

export function rememberCommandReturn(graph: ObservedCommandGraph, source: string, destination: string | null,
  action: string, evidence: string, maximumStates: number | null = 384): void {
  if (!Object.hasOwn(graph, source)) {
    if (maximumStates !== null && Object.keys(graph).length >= maximumStates) return;
    graph[source] = [];
  }
  const edges = graph[source]!;
  const known = edges.find(edge => edge.action === action);
  if (!known) edges.push({ action, destination, evidence });
  else if (known.destination !== destination) known.destination = null;
}

/** Follow only witnessed transitions to a state with an untried command. */
export function observedCommandFrontier(graph: ObservedCommandGraph, current: string, actions: readonly string[], budget: number,
  actionsAt: (state: string) => readonly string[] = () => actions, deferProbe?: string,
  reportChoice?: (choice: ObservedCommandChoice, order: ProbeOrder) => void,
  discriminate?: (tied: string[]) => ProbeComparison | SeriesTest | ControlTest | RoleTest | undefined, relationAction?:string) {
  type Route = { state: string; first: Transition | null; depth: number };
  const queue: Route[] = [{ state: current, first: null, depth: 0 }];
  const seen = new Set([current]);
  const attempts = new Map(actions.map(action => [action, 0]));
  for (const edges of Object.values(graph)) for (const edge of edges) {
    attempts.set(edge.action, (attempts.get(edge.action) ?? 0) + 1);
  }
  const compareProbes = (a: string, b: string) => Number(a === deferProbe) - Number(b === deferProbe)
    || (attempts.get(a) ?? 0) - (attempts.get(b) ?? 0);
  const considered = reportChoice ? new Set<string>() : undefined;
  let best: { action: string; probe: string; depth: number; first: Transition | null } | null = null;
  for (const route of queue) {
    if (route.depth >= budget || (best && route.depth > best.depth)) break;
    const edges = graph[route.state] ?? [];
    for (const action of actionsAt(route.state)) {
      const edge = edges.find(candidate => candidate.action === action);
      if (!edge) {
        considered?.add(action);
        if (!best || compareProbes(action, best.probe) < 0) {
          best = { action: route.first?.action ?? action, probe: action, depth: route.depth, first: route.first };
        }
      } else if (edge.destination && !seen.has(edge.destination)) {
        seen.add(edge.destination);
        queue.push({ state: edge.destination, first: route.first ?? edge, depth: route.depth + 1 });
      }
    }
  }
  if (best && considered && reportChoice) {
    const original = best.probe;
    // An input tried elsewhere is still untested here. A fresh relation may
    // break an equal-cost tie. First-contact tests still require a new input.
    const firstContact = !attempts.get(original);
    const tied = discriminate && !best.depth && (firstContact || relationAction) && original !== deferProbe
      ? [...considered].filter(action => !compareProbes(action,original)) : [];
    const discrimination = firstContact && tied.length > 1 ? discriminate?.(tied) : undefined;
    if (discrimination && tied.includes(discrimination.action)) {
      best = { ...best, action: discrimination.action, probe: discrimination.action };
    }
    const relationChoice = !discrimination && relationAction && tied.includes(relationAction) && relationAction!==best.probe;
    if(relationChoice)best={...best,action:relationAction,probe:relationAction};
    const ranked = [...considered].filter(probe => probe !== best!.probe).sort(compareProbes);
    const alternative = ranked[0];
    const witnessedReturns = attempts.get(best.probe) ?? 0;
    const alternativeReturns = alternative ? attempts.get(alternative) ?? 0 : 0;
    const nearestAlternatives = ranked.slice(0, 3).map(action => ({ action, returns: attempts.get(action) ?? 0, deferred: action === deferProbe }));
    const evidence = Object.values(graph).flatMap(edges => edges.filter(edge => edge.action === best!.probe || edge.action === alternative).map(edge => edge.evidence));
    reportChoice({ probe: best.probe, ...(relationChoice?{relationChoice:true}:{}), ...(discrimination ? { discrimination } : {}), alternative, witnessedReturns, alternativeReturns, otherInputs: ranked.length, nearestAlternatives, evidence,
      criterion: !alternative ? 'only' : alternative === deferProbe ? 'deferred'
        : witnessedReturns < alternativeReturns ? 'fewer_returns' : 'encounter_order' }, {
      probes: [...considered].map(action => ({ action, returns: attempts.get(action) ?? 0, deferred: action === deferProbe })),
    });
  }
  return best;
}
