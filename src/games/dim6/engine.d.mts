import type { Dim6RenderOptions } from './render.mjs';

export type Dim6Direction = 'N' | 'S' | 'W' | 'E';
export type Dim6Role = 'wall' | 'floor' | 'crate';
export type Dim6Mode = 'push' | 'pull';
export type Dim6Pixel = [number, number];
export interface Dim6Point { x: number; y: number }
export interface Dim6Cursor extends Dim6Point {
  id: string;
  color: string;
  mode: Dim6Mode;
  wall: string[];
  floor: string[];
  crate: string[];
  target?: Dim6Pixel | null;
}
export interface Dim6CrateTarget extends Dim6Point { color: string }
export interface Dim6Level {
  id: string;
  grid: string[];
  cursors: Dim6Cursor[];
  crateTargets?: Dim6CrateTarget[];
  underlays?: Record<string, string | string[]>;
  plates: Dim6CrateTarget[];
  doors: Dim6CrateTarget[];
  portals?: [Dim6Pixel, Dim6Pixel];
}
export interface Dim6GoalItem extends Dim6Point {
  kind: 'cursor' | 'crate';
  color: string;
  actorId?: string;
  filled: boolean;
}
export interface Dim6GoalStatus {
  total: number;
  filled: number;
  cursorTotal: number;
  cursorFilled: number;
  crateTotal: number;
  crateFilled: number;
  items: Dim6GoalItem[];
}
export interface Dim6Tile { color: string; under: string[]; supportId?: string }
export interface Dim6Actor extends Dim6Point { id: string; supportId?: string }
export interface Dim6State { tiles: Dim6Tile[][]; actors: Dim6Actor[]; selectedId: string }
export type Dim6CarrierLoad = { kind: 'cursor'; id: string }
  | { kind: 'crate'; x: number; y: number; color: string };
export interface Dim6Cargo {
  color: string;
  from: Dim6Pixel;
  to: Dim6Pixel;
  revealed: Dim6Tile;
  covered: Dim6Tile;
  supportFrom: string | null;
  supportTo: string | null;
}
export interface Dim6PortalContents {
  at: Dim6Pixel;
  occupied: boolean;
  actors: string[];
  crate: string | null;
  layers: Dim6Tile;
}
export interface Dim6Portal {
  swapped: boolean;
  from: Dim6Pixel;
  to: Dim6Pixel;
  arrivals: Array<{ kind: 'cursor' | 'crate'; id?: string; color?: string; at: Dim6Pixel; portalIndex: number }>;
  contentsBefore: Dim6PortalContents[];
  contentsAfter: Dim6PortalContents[];
}
export interface Dim6Event {
  kind: string;
  blocked?: boolean;
  reason?: string;
  actorId?: string;
  at?: Dim6Pixel;
  from?: Dim6Pixel;
  to?: Dim6Pixel;
  supportFrom?: string | null;
  supportTo?: string | null;
  crateSupportFrom?: string | null;
  crateSupportTo?: string | null;
  supportAssistedPush?: boolean;
  supportAssistedPull?: boolean;
  portal?: Dim6Portal;
  completedLevel?: number;
  advanced?: boolean;
  won?: boolean;
}
export interface Dim6Transition {
  state: Dim6State;
  changed: boolean;
  blocked: boolean;
  event: Dim6Event;
  pushed: Dim6Cargo | null;
  pulled: Dim6Cargo | null;
  cargo: Dim6Cargo | null;
  preTeleport: Dim6State | null;
  portal: Dim6Portal | null;
}

/** The subset consumed by the native adapter; internal diagnostics are not forwarded. */
export interface Dim6Observation {
  game_code: 'DIM6';
  state: 'NOT_FINISHED' | 'WIN';
  level: number;
  levelCount: number;
  levelsCompleted: number;
  canUndo: boolean;
  frames: number[][][];
  frameDurationsMs: number[];
  frame: number[][];
  available_actions: number[];
  palette: readonly string[];
}
export interface Dim6Snapshot {
  index: number;
  current: Dim6State;
  completed: number[];
  status: 'NOT_FINISHED' | 'WIN';
  mode: 'campaign' | 'practice';
  levelMoves: number[];
  levelPushes: number[];
  levelPulls: number[];
  levelTeleports: number[];
  levelExchanges: number[];
}
export const DIRECTIONS: Readonly<Record<Dim6Direction, readonly [number, number]>>;
export interface Dim6CursorLayout {
  id: string;
  color: string;
  floorVisible: number;
  floorArea: number;
  coveredFloor: number;
  crateCount: number;
  invalidUnderlays: number;
  crateGoalCount: number;
}
export interface Dim6LayoutStats {
  cursors: Dim6CursorLayout[];
  floorSpread: number;
  visibleFloorSpread: number;
  crateTotal: number;
  cursorCount: number;
  usableCells: number;
  occupiedCells: number;
  occupancy: number;
}
export function layoutStats(level: Dim6Level): Dim6LayoutStats;
export function validateLevel(level: Dim6Level): void;
export function initialState(level: Dim6Level): Dim6State;
export function carrierLoad(state: Dim6State, actorId: string): Dim6CarrierLoad | null;
export function roleAt(state: Dim6State, level: Dim6Level, actorId: string, x: number, y: number): Dim6Role;
export function goalStatus(state: Dim6State, level: Dim6Level): Dim6GoalStatus;
export function isSolved(state: Dim6State, level: Dim6Level): boolean;
export function transition(state: Dim6State, level: Dim6Level, actorId: string, direction: Dim6Direction): Dim6Transition;

export class DIM6Game {
  constructor(levels: Dim6Level[], options?: { seed?: string | number; mode?: 'campaign' | 'practice' });
  readonly levels: Dim6Level[];
  readonly current: Dim6State;
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: Dim6State, options?: Dim6RenderOptions): number[][];
  observe(): Dim6Observation;
  reset(options?: { full?: boolean }): Dim6Observation;
  practice(index: number): Dim6Observation;
  setSeed(seed: string | number): Dim6Observation;
  cursorAtPixel(x: number, y: number): string | undefined;
  snapshot(): Dim6Snapshot;
  restore(saved: Dim6Snapshot): void;
  step(action: number | string | { id?: number | string; action?: number | string; data?: Dim6Point; x?: number; y?: number }, data?: Dim6Point | Record<string, never>): Dim6Observation;
}

