import { createTransportPortfolio, createTransferFamily, type TransferView } from './transport-portfolio.ts';
import { searchGraph, searchObserved, type NativeTransportOptions } from '../gsa/transport/observed.ts';
import { validateProblem, type TransportProblem } from '../gsa/transport/world.ts';
import type { NativeCommand, NativeRows } from '../logos-engine/v6-native-types.ts';

export {
  closedRoot,
  searchGraph,
  searchObserved,
  type NativeTransportOptions,
} from '../gsa/transport/observed.ts';

/** An observer supplies only the current vertices and controls. In
 * particular, it has no way to hand a solution or a future state to the
 * planner. A port number is local to this observation. */
export type NetworkObserver = (
  rows: NativeRows,
) => { problem: TransportProblem; commands: readonly NativeCommand[] } | undefined;

function readNetwork(
  observe: NetworkObserver,
  rows: NativeRows,
): (TransferView & { problem: TransportProblem }) | undefined {
  const result = observe(rows);
  if (!result) return;
  const { problem, commands } = result;
  try {
    validateProblem(problem);
  } catch (error) {
    if (error instanceof RangeError) return;
    throw error;
  }
  const { edges, opposite, goals, start } = problem;
  if (!goals.length || commands.length !== opposite.length) return;
  const controls = commands.map((c) =>
    JSON.stringify([c.action_ref, Object.entries(c.data).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))]),
  );
  if (
    new Set(controls).size !== controls.length ||
    commands.some((c) => !c.action_ref || Object.values(c.data).some((v) => !Number.isFinite(v)))
  )
    return;
  const layout = JSON.stringify([edges, opposite, goals, controls]);
  return {
    layout,
    problem,
    start,
    goals,
    commands,
    solved: (s) => s.boxes.every((p) => goals.includes(p)),
    step(s, id) {
      const d = id - 1;
      const player = edges[s.player]![d]!;
      if (player < 0) return s;
      if (!s.boxes.includes(player)) return { player, boxes: s.boxes };
      const target = edges[player]![d]!;
      if (target < 0 || s.boxes.includes(target)) return s;
      return { player, boxes: s.boxes.map((p) => (p === player ? target : p)) };
    },
  };
}

export function nativeTransport(options: NativeTransportOptions & { network?: NetworkObserver } = {}) {
  const observe = options.network;
  if (observe)
    return createTransferFamily(
      (rows) => readNetwork(observe, rows),
      (scene, remaining) => searchGraph(scene.problem, remaining, options),
    );
  return createTransportPortfolio(
    (scene, remaining) => searchObserved(scene, scene.start, remaining, options),
    true,
  );
}
