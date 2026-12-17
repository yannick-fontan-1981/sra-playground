import type { Dim4RenderOptions } from './render.mjs';

export type Dim4Direction = 'N' | 'S' | 'W' | 'E';
export type Dim4Role = 'wall' | 'floor' | 'crate';
export type Dim4Pixel = [number, number];
export interface Dim4Point { x: number; y: number }
export interface Dim4Cursor extends Dim4Point {
  id: string;
  color: string;
  wall: string[];
  floor: string[];
  crate: string[];
  target?: Dim4Pixel | null;
}
export interface Dim4CrateTarget extends Dim4Point { color: string }
export interface Dim4Level {
  id: string;
  grid: string[];
  cursors: Dim4Cursor[];
  crateTargets?: Dim4CrateTarget[];
  underlays?: Record<string, string | string[]>;
}
export interface Dim4GoalItem extends Dim4Point {
  kind: 'cursor' | 'crate';
  color: string;
  actorId?: string;
  filled: boolean;
}
export interface Dim4GoalStatus {
  total: number;
  filled: number;
  cursorTotal: number;
  cursorFilled: number;
  crateTotal: number;
  crateFilled: number;
  items: Dim4GoalItem[];
}
export interface Dim4Tile { color: string; under: string[]; supportId?: string }
export interface Dim4Actor extends Dim4Point { id: string; supportId?: string }
export interface Dim4State { tiles: Dim4Tile[][]; actors: Dim4Actor[]; selectedId: string }
export type Dim4CarrierLoad = { kind: 'cursor'; id: string }
  | { kind: 'crate'; x: number; y: number; color: string };
export interface Dim4Push {
  color: string;
  from: Dim4Pixel;
  to: Dim4Pixel;
  revealed: Dim4Tile;
  covered: Dim4Tile;
  supportFrom: string | null;
  supportTo: string | null;
}
export interface Dim4Event {
  kind: string;
  blocked?: boolean;
  reason?: string;
  actorId?: string;
  at?: Dim4Pixel;
  from?: Dim4Pixel;
  to?: Dim4Pixel;
  supportFrom?: string | null;
  supportTo?: string | null;
  crateSupportFrom?: string | null;
  crateSupportTo?: string | null;
  supportAssistedPush?: boolean;
  completedLevel?: number;
  advanced?: boolean;
  won?: boolean;
}
export interface Dim4Transition {
  state: Dim4State;
  changed: boolean;
  blocked: boolean;
  event: Dim4Event;
  pushed: Dim4Push | null;
}

/** The subset consumed by the native adapter; internal diagnostics are not forwarded. */
export interface Dim4Observation {
  game_code: 'DIM4';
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
export const DIRECTIONS: Readonly<Record<Dim4Direction, readonly [number, number]>>;
export interface Dim4CursorLayout {
  id: string;
  color: string;
  floorVisible: number;
  floorArea: number;
  coveredFloor: number;
  crateCount: number;
  invalidUnderlays: number;
  crateGoalCount: number;
}
export interface Dim4LayoutStats {
  cursors: Dim4CursorLayout[];
  floorSpread: number;
  visibleFloorSpread: number;
  crateTotal: number;
  cursorCount: number;
  usableCells: number;
  occupiedCells: number;
  occupancy: number;
}
export function layoutStats(level: Dim4Level): Dim4LayoutStats;
export function validateLevel(level: Dim4Level): void;
export function initialState(level: Dim4Level): Dim4State;
export function carrierLoad(state: Dim4State, actorId: string): Dim4CarrierLoad | null;
export function roleAt(state: Dim4State, level: Dim4Level, actorId: string, x: number, y: number): Dim4Role;
export function goalStatus(state: Dim4State, level: Dim4Level): Dim4GoalStatus;
export function isSolved(state: Dim4State, level: Dim4Level): boolean;
export function transition(state: Dim4State, level: Dim4Level, actorId: string, direction: Dim4Direction): Dim4Transition;

export class DIM4Game {
  constructor(levels: Dim4Level[], options?: { seed?: string | number; mode?: 'campaign' | 'practice' });
  readonly levels: Dim4Level[];
  readonly current: Dim4State;
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: Dim4State, options?: Dim4RenderOptions): number[][];
  observe(): Dim4Observation;
  reset(options?: { full?: boolean }): Dim4Observation;
  practice(index: number): Dim4Observation;
  setSeed(seed: string | number): Dim4Observation;
  cursorAtPixel(x: number, y: number): string | undefined;
  step(action: number | string | { id?: number | string; action?: number | string; data?: Dim4Point; x?: number; y?: number }, data?: Dim4Point | Record<string, never>): Dim4Observation;
}
