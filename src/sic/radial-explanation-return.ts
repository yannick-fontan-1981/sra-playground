import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { radialAtGeometry, rotateRadialPorts } from '../logos-engine/v6-radial-port-observation.ts';

export interface RadialExplanationTile { point: NativePoint; grid: NativePoint; bbox: NativeBox; ports: number[]; }
export interface RadialExplanationScene {
  geometry_ref: string;
  origin: NativePoint;
  shape: NativePoint;
  pitch: number;
  substrate: number;
  cells: RadialExplanationTile[];
}
interface RadialReturnContext {
  scene: RadialExplanationScene;
  cell: number;
  connected?: readonly number[][];
  knownTurn: number | null;
  beforeObservationRef: string;
  observationRef: string;
  completionFrameIndex?: number;
}
const same = (left: readonly number[], right: readonly number[]) =>
  left.length === right.length && left.every((value, index) => value === right[index]);
const vectors = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;

/** Measured explanation facts only. The native guard remains returnedTurn in
 * radial-connection.ts. No phrase, admission or official verdict is changed. */
export function radialExplanationReturn(context: RadialReturnContext, rows: NativeRows) {
  const { scene, cell, connected, knownTurn, beforeObservationRef, observationRef, completionFrameIndex } = context;
  if (!scene.cells[cell]) return;
  const observed = radialAtGeometry(rows, scene) as RadialExplanationScene | null;
  if (!observed || observed.cells.length !== scene.cells.length) return;
  const before = scene.cells[cell]!, after = observed.cells[cell]!;
  const otherTilesUnchanged = scene.cells.every((tile, index) => index === cell || same(tile.ports, observed.cells[index]!.ports));
  const possibleQuarterTurns = [1, 3].filter(turn => same(rotateRadialPorts(before.ports, turn), after.ports));
  const uniqueQuarterTurn = possibleQuarterTurns.length === 1 ? possibleQuarterTurns[0]! : null;
  const indexAt = new Map(observed.cells.map((tile, index) => [tile.grid.join(','), index]));
  const unmatchedOpenings: { cell: number; direction: number; neighbor: number | null }[] = [];
  const edges = new Map<string, [number, number]>();
  for (const [index, tile] of observed.cells.entries()) {
    for (const direction of tile.ports) {
      const [dx, dy] = vectors[direction]!;
      const neighbor = indexAt.get([tile.grid[0] + dx, tile.grid[1] + dy].join(','));
      if (neighbor === undefined || !observed.cells[neighbor]!.ports.includes((direction + 2) % 4)) {
        unmatchedOpenings.push({ cell: index, direction, neighbor: neighbor ?? null });
      } else {
        const edge: [number, number] = index < neighbor ? [index, neighbor] : [neighbor, index];
        edges.set(edge.join(','), edge);
      }
    }
  }
  const reached = new Set<number>([0]), queue = [0];
  for (let at = 0; at < queue.length; at++) {
    for (const [left, right] of edges.values()) {
      const next = left === queue[at] ? right : right === queue[at] ? left : undefined;
      if (next !== undefined && !reached.has(next)) { reached.add(next); queue.push(next); }
    }
  }
  const measuredTiles = observed.cells.map((tile, index) => ({
    cell: index, grid: [...tile.grid], point: [...tile.point], bbox: [...tile.bbox],
    before: [...scene.cells[index]!.ports], after: [...tile.ports],
    ...(connected?.[index] ? { target: [...connected[index]!] } : {}),
  }));
  return {
    schema: 'sic.radial-return.v1',
    kind: completionFrameIndex === undefined ? 'settled_turn' : 'completion_frame',
    beforeObservationRef, observationRef,
    geometryRef: scene.geometry_ref, selectedCell: cell,
    focus: { grid: [...after.grid], point: [...after.point], bbox: [...after.bbox] },
    before: [...before.ports], after: [...after.ports],
    ...(connected?.[cell] ? { target: [...connected[cell]!] } : {}),
    knownTurn, possibleQuarterTurns, uniqueQuarterTurn, otherTilesUnchanged,
    matchesKnownTurn: knownTurn === null ? null : otherTilesUnchanged && possibleQuarterTurns.includes(knownTurn),
    tileCount: observed.cells.length,
    tilesMatchingPlan: connected ? observed.cells.filter((tile, index) => same(tile.ports, connected[index] ?? [])).length : null,
    connectedTileCount: reached.size,
    everyOpeningPaired: unmatchedOpenings.length === 0,
    connections: [...edges.values()], unmatchedOpenings, tiles: measuredTiles,
    ...(completionFrameIndex === undefined ? {} : { completionFrameIndex }),
  };
}
