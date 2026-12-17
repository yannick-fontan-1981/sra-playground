import type { Dim5RenderOptions } from './render.mjs';

export type Dim5Direction = 'N' | 'S' | 'W' | 'E';
export type Dim5Role = 'wall' | 'floor' | 'crate';
export type Dim5Mode = 'push' | 'pull';
export type Dim5Pixel = [number, number];
export interface Dim5Point { x: number; y: number }
export interface Dim5Cursor extends Dim5Point {
  id: string;
  color: string;
  mode: Dim5Mode;
  wall: string[];
  floor: string[];
  crate: string[];
  target?: Dim5Pixel | null;
}
export interface Dim5CrateTarget extends Dim5Point { color: string }
export interface Dim5Level {
  id: string;
  grid: string[];
  cursors: Dim5Cursor[];
  crateTargets?: Dim5CrateTarget[];
  underlays?: Record<string, string | string[]>;
  portals: [Dim5Pixel, Dim5Pixel];
}
export interface Dim5GoalItem extends Dim5Point {
  kind: 'cursor' | 'crate';
  color: string;
  actorId?: string;
  filled: boolean;
}
export interface Dim5GoalStatus {
  total: number;
  filled: number;
  cursorTotal: number;
  cursorFilled: number;
  crateTotal: number;
  crateFilled: number;
  items: Dim5GoalItem[];
}
export interface Dim5Tile { color: string; under: string[]; supportId?: string }
export interface Dim5Actor extends Dim5Point { id: string; supportId?: string }
export interface Dim5State { tiles: Dim5Tile[][]; actors: Dim5Actor[]; selectedId: string }
export type Dim5CarrierLoad = { kind: 'cursor'; id: string }
  | { kind: 'crate'; x: number; y: number; color: string };
export interface Dim5Cargo {
  color: string;
  from: Dim5Pixel;
  to: Dim5Pixel;
  revealed: Dim5Tile;
  covered: Dim5Tile;
  supportFrom: string | null;
  supportTo: string | null;
}
export interface Dim5PortalContents {
  at: Dim5Pixel;
  occupied: boolean;
  actors: string[];
  crate: string | null;
  layers: Dim5Tile;
}
export interface Dim5Portal {
  swapped: boolean;
  from: Dim5Pixel;
  to: Dim5Pixel;
  arrivals: Array<{ kind: 'cursor' | 'crate'; id?: string; color?: string; at: Dim5Pixel; portalIndex: number }>;
  contentsBefore: Dim5PortalContents[];
  contentsAfter: Dim5PortalContents[];
}
export interface Dim5Event {
  kind: string;
  blocked?: boolean;
  reason?: string;
  actorId?: string;
  at?: Dim5Pixel;
  from?: Dim5Pixel;
  to?: Dim5Pixel;
  supportFrom?: string | null;
  supportTo?: string | null;
  crateSupportFrom?: string | null;
  crateSupportTo?: string | null;
  supportAssistedPush?: boolean;
  supportAssistedPull?: boolean;
  portal?: Dim5Portal;
  completedLevel?: number;
  advanced?: boolean;
  won?: boolean;
}
export interface Dim5Transition {
  state: Dim5State;
  changed: boolean;
  blocked: boolean;
  event: Dim5Event;
  pushed: Dim5Cargo | null;
  pulled: Dim5Cargo | null;
  cargo: Dim5Cargo | null;
  preTeleport: Dim5State | null;
  portal: Dim5Portal | null;
}

/** The subset consumed by the native adapter; internal diagnostics are not forwarded. */
export interface Dim5Observation {
  game_code: 'DIM5';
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
export interface Dim5Snapshot {
  index: number;
  current: Dim5State;
  completed: number[];
  status: 'NOT_FINISHED' | 'WIN';
  mode: 'campaign' | 'practice';
  levelMoves: number[];
  levelPushes: number[];
  levelPulls: number[];
  levelTeleports: number[];
  levelExchanges: number[];
}
export const DIRECTIONS: Readonly<Record<Dim5Direction, readonly [number, number]>>;
export interface Dim5CursorLayout {
  id: string;
  color: string;
  floorVisible: number;
  floorArea: number;
  coveredFloor: number;
  crateCount: number;
  invalidUnderlays: number;
  crateGoalCount: number;
}
export interface Dim5LayoutStats {
  cursors: Dim5CursorLayout[];
  floorSpread: number;
  visibleFloorSpread: number;
  crateTotal: number;
  cursorCount: number;
  usableCells: number;
  occupiedCells: number;
  occupancy: number;
}
export function layoutStats(level: Dim5Level): Dim5LayoutStats;
export function validateLevel(level: Dim5Level): void;
export function initialState(level: Dim5Level): Dim5State;
export function carrierLoad(state: Dim5State, actorId: string): Dim5CarrierLoad | null;
export function roleAt(state: Dim5State, level: Dim5Level, actorId: string, x: number, y: number): Dim5Role;
export function goalStatus(state: Dim5State, level: Dim5Level): Dim5GoalStatus;
export function isSolved(state: Dim5State, level: Dim5Level): boolean;
export function transition(state: Dim5State, level: Dim5Level, actorId: string, direction: Dim5Direction): Dim5Transition;

export class DIM5Game {
  constructor(levels: Dim5Level[], options?: { seed?: string | number; mode?: 'campaign' | 'practice' });
  readonly levels: Dim5Level[];
  readonly current: Dim5State;
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: Dim5State, options?: Dim5RenderOptions): number[][];
  observe(): Dim5Observation;
  reset(options?: { full?: boolean }): Dim5Observation;
  practice(index: number): Dim5Observation;
  setSeed(seed: string | number): Dim5Observation;
  cursorAtPixel(x: number, y: number): string | undefined;
  snapshot(): Dim5Snapshot;
  restore(saved: Dim5Snapshot): void;
  step(action: number | string | { id?: number | string; action?: number | string; data?: Dim5Point; x?: number; y?: number }, data?: Dim5Point | Record<string, never>): Dim5Observation;
}
