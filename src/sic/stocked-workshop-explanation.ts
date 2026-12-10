import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { Scene } from './panel-service-chain.ts';
import { matchesWorkshopState, measureWorkshopState, type WorkshopLayout, type WorkshopState, type WorkshopTurn } from './stocked-service-turn.ts';

/** Proposed integration facts only. The shared panel producer and grammar do
 * not call this helper until the cross-lot review has approved their changes. */
export interface WorkshopExplanationFacts {
  readonly schema: 'sic.stocked-workshop-choice.v1';
  readonly assignments: readonly { readonly panel: number; readonly room: number; readonly roomInk: number;
    readonly kind: 'pause' | 'move' | 'rewrite' | 'burn'; readonly inputInk: number | null; readonly available: number;
    readonly outputInk: number | null; readonly destinationInk: number | null; readonly receiver: 'ready' | 'cooling' }[];
  readonly current: WorkshopState; readonly projected: WorkshopState;
  readonly turns: number | null; readonly favorsRemainingWork: boolean;
}
const natural = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const stateFits = (state: WorkshopState, layout: WorkshopLayout) => state && Array.isArray(state.stock)
  && state.stock.length === layout.rooms.length && state.stock.every(row => Array.isArray(row) && row.length === layout.materials.length && row.every(natural))
  && Array.isArray(state.hot) && state.hot.length === layout.rooms.length && state.hot.every(v => typeof v === 'boolean')
  && Array.isArray(state.workers) && state.workers.every(room => natural(room) && room < layout.rooms.length);

export function captureWorkshopSchedule(layout: WorkshopLayout, current: WorkshopState, turn: WorkshopTurn): WorkshopExplanationFacts | undefined {
  if (!stateFits(current, layout) || !stateFits(turn.expected, layout) || !Array.isArray(turn.jobs) || turn.jobs.length !== current.workers.length
    || !turn.jobs.every(job => job === null || job && ['move', 'rewrite', 'burn'].includes(job.kind)
      && natural(job.input) && job.input < layout.materials.length && natural(job.target) && job.target < layout.rooms.length)) return;
  const assignments = turn.jobs.map((job, panel) => {
    const room = current.workers[panel]!, local = layout.rooms[room]!;
    return { panel, room, roomInk: local.marker, kind: job?.kind ?? 'pause' as const,
      inputInk: job ? layout.materials[job.input]! : null, available: job ? current.stock[room]![job.input]! : 0,
      outputInk: job?.kind === 'rewrite' ? layout.materials[local.output]! : null,
      destinationInk: job?.kind === 'move' ? layout.rooms[job.target]!.marker : null,
      receiver: current.hot[room] ? 'cooling' as const : 'ready' as const };
  });
  return structuredClone({ schema: 'sic.stocked-workshop-choice.v1' as const, assignments, current, projected: turn.expected,
    turns: turn.search?.turns ?? null, favorsRemainingWork: turn.search?.favoredRemainingWork === true });
}

export interface WorkshopStockReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.stocked-workshop-return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly materials: readonly number[];
  readonly panels: readonly { readonly panel: number; readonly room: number; readonly roomInk: number }[];
  readonly rooms: readonly { readonly room: number; readonly roomInk: number; readonly stock: readonly number[];
    readonly receiver: 'ready' | 'cooling'; readonly receiverSite: readonly [number, number] }[];
  readonly observed: WorkshopState; readonly predictionMatched: boolean;
}

/** Same-board public measurement. A projected state or a new-board raster
 * cannot stand in for an observed inventory. Terminal framing is left to the
 * common integration, which must select an old-board public animation frame. */
export function measureWorkshopStockReturn(args: { before: NativeObservation; after: NativeObservation;
  rows: NativeRows; scene: Scene; layout: WorkshopLayout; expected: WorkshopState }): WorkshopStockReturn | undefined {
  const { before, after, rows, layout, scene, expected } = args;
  if (before.level_epoch !== after.level_epoch || before.state !== after.state || before.levels_completed !== after.levels_completed
    || !Array.isArray(rows) || !rows.length || !Array.isArray(rows[0]) || !rows[0].length
    || rows.some(row => !Array.isArray(row) || row.length !== rows[0]!.length || row.some(v => !natural(v)))
    || !natural(layout.unit) || layout.unit < 1 || !stateFits(expected, layout)
    || !layout.rooms.every(room => [...room.places, room.furnace].every(([x, y]) => natural(x) && natural(y)
      && x + layout.unit <= rows[0]!.length && y + layout.unit <= rows.length))) return;
  const observed = measureWorkshopState(rows, scene, layout);
  if (!observed || !stateFits(observed, layout)) return;
  return { schema: 'sic.stocked-workshop-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
    materials: [...layout.materials], panels: observed.workers.map((room, panel) => ({ panel, room, roomInk: layout.rooms[room]!.marker })),
    rooms: layout.rooms.map((room, index) => ({ room: index, roomInk: room.marker, stock: [...observed.stock[index]!],
      receiver: observed.hot[index] ? 'cooling' : 'ready', receiverSite: room.furnace })),
    observed, predictionMatched: matchesWorkshopState(observed, expected) };
}
