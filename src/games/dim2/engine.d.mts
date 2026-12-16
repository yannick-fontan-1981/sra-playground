import type { Dim2RenderOptions } from './render.mjs';

export type Dim2Direction = 'N' | 'S' | 'W' | 'E';
export type Dim2Role = 'wall' | 'floor' | 'crate';
export type Dim2Pixel = [number, number];
export interface Dim2Point { x: number; y: number }
export interface Dim2Cursor extends Dim2Point {
  id: string;
  color: string;
  wall: string[];
  floor: string[];
  crate: string[];
  target?: Dim2Pixel | null;
}
export interface Dim2CrateTarget extends Dim2Point { color: string }
export interface Dim2Level {
  id: string;
  grid: string[];
  cursors: Dim2Cursor[];
  crateTargets: Dim2CrateTarget[];
  underlays?: Record<string, string | string[]>;
}
export interface Dim2GoalItem extends Dim2Point {
  kind: 'cursor' | 'crate';
  color: string;
  actorId?: string;
  filled: boolean;
}
export interface Dim2GoalStatus {
  total: number;
  filled: number;
  cursorTotal: number;
  cursorFilled: number;
  crateTotal: number;
  crateFilled: number;
  items: Dim2GoalItem[];
}
export interface Dim2Tile { color: string; under: string[] }
export interface Dim2Actor extends Dim2Point { id: string }
export interface Dim2State { tiles: Dim2Tile[][]; actors: Dim2Actor[]; selectedId: string }
export interface Dim2Push {
  color: string;
  from: Dim2Pixel;
  to: Dim2Pixel;
  revealed: Dim2Tile;
  covered: Dim2Tile;
}
export interface Dim2Event {
  kind: string;
  blocked?: boolean;
  reason?: string;
  actorId?: string;
  at?: Dim2Pixel;
  from?: Dim2Pixel;
  to?: Dim2Pixel;
  completedLevel?: number;
  advanced?: boolean;
  won?: boolean;
}
export interface Dim2Transition {
  state: Dim2State;
  changed: boolean;
  blocked: boolean;
  event: Dim2Event;
  pushed: Dim2Push | null;
}

/** The subset consumed by the native adapter; internal diagnostics are not forwarded. */
export interface Dim2Observation {
  game_code: 'DIM2';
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
export const DIRECTIONS: Readonly<Record<Dim2Direction, readonly [number, number]>>;
export function initialState(level: Dim2Level): Dim2State;
export function roleAt(state: Dim2State, level: Dim2Level, actorId: string, x: number, y: number): Dim2Role;
export function goalStatus(state: Dim2State, level: Dim2Level): Dim2GoalStatus;
export function isSolved(state: Dim2State, level: Dim2Level): boolean;
export function transition(state: Dim2State, level: Dim2Level, actorId: string, direction: Dim2Direction): Dim2Transition;

export class DIM2Game {
  constructor(levels: Dim2Level[], options?: { seed?: string | number; mode?: 'campaign' | 'practice' });
  readonly levels: Dim2Level[];
  readonly current: Dim2State;
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: Dim2State, options?: Dim2RenderOptions): number[][];
  observe(): Dim2Observation;
  reset(options?: { full?: boolean }): Dim2Observation;
  practice(index: number): Dim2Observation;
  setSeed(seed: string | number): Dim2Observation;
  cursorAtPixel(x: number, y: number): string | undefined;
  step(action: number | string | { id?: number; action?: number; data?: Dim2Point; x?: number; y?: number }, data?: Dim2Point | Record<string, never>): Dim2Observation;
}
