import type { Dim3RenderOptions } from './render.mjs';

export type Dim3Direction = 'N' | 'S' | 'W' | 'E';
export type Dim3Role = 'wall' | 'floor' | 'crate';
export type Dim3Pixel = [number, number];
export interface Dim3Point { x: number; y: number }
export interface Dim3Cursor extends Dim3Point {
  id: string;
  color: string;
  wall: string[];
  floor: string[];
  crate: string[];
  target?: Dim3Pixel | null;
}
export interface Dim3CrateTarget extends Dim3Point { color: string }
export interface Dim3Level {
  id: string;
  grid: string[];
  cursors: Dim3Cursor[];
  crateTargets?: Dim3CrateTarget[];
  underlays?: Record<string, string | string[]>;
}
export interface Dim3GoalItem extends Dim3Point {
  kind: 'cursor' | 'crate';
  color: string;
  actorId?: string;
  filled: boolean;
}
export interface Dim3GoalStatus {
  total: number;
  filled: number;
  cursorTotal: number;
  cursorFilled: number;
  crateTotal: number;
  crateFilled: number;
  items: Dim3GoalItem[];
}
export interface Dim3Tile { color: string; under: string[]; supportId?: string }
export interface Dim3Actor extends Dim3Point { id: string; supportId?: string }
export interface Dim3State { tiles: Dim3Tile[][]; actors: Dim3Actor[]; selectedId: string }
export type Dim3CarrierLoad = { kind: 'cursor'; id: string }
  | { kind: 'crate'; x: number; y: number; color: string };
export interface Dim3Push {
  color: string;
  from: Dim3Pixel;
  to: Dim3Pixel;
  revealed: Dim3Tile;
  covered: Dim3Tile;
  supportFrom: string | null;
  supportTo: string | null;
}
export interface Dim3Event {
  kind: string;
  blocked?: boolean;
  reason?: string;
  actorId?: string;
  at?: Dim3Pixel;
  from?: Dim3Pixel;
  to?: Dim3Pixel;
  supportFrom?: string | null;
  supportTo?: string | null;
  crateSupportFrom?: string | null;
  crateSupportTo?: string | null;
  supportAssistedPush?: boolean;
  completedLevel?: number;
  advanced?: boolean;
  won?: boolean;
}
export interface Dim3Transition {
  state: Dim3State;
  changed: boolean;
  blocked: boolean;
  event: Dim3Event;
  pushed: Dim3Push | null;
}

/** The subset consumed by the native adapter; internal diagnostics are not forwarded. */
export interface Dim3Observation {
  game_code: 'DIM3';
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
export const DIRECTIONS: Readonly<Record<Dim3Direction, readonly [number, number]>>;
export function validateLevel(level: Dim3Level): void;
export function initialState(level: Dim3Level): Dim3State;
export function carrierLoad(state: Dim3State, actorId: string): Dim3CarrierLoad | null;
export function roleAt(state: Dim3State, level: Dim3Level, actorId: string, x: number, y: number): Dim3Role;
export function goalStatus(state: Dim3State, level: Dim3Level): Dim3GoalStatus;
export function isSolved(state: Dim3State, level: Dim3Level): boolean;
export function transition(state: Dim3State, level: Dim3Level, actorId: string, direction: Dim3Direction): Dim3Transition;

export class DIM3Game {
  constructor(levels: Dim3Level[], options?: { seed?: string | number; mode?: 'campaign' | 'practice' });
  readonly levels: Dim3Level[];
  readonly current: Dim3State;
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: Dim3State, options?: Dim3RenderOptions): number[][];
  observe(): Dim3Observation;
  reset(options?: { full?: boolean }): Dim3Observation;
  practice(index: number): Dim3Observation;
  setSeed(seed: string | number): Dim3Observation;
  cursorAtPixel(x: number, y: number): string | undefined;
  step(action: number | string | { id?: number | string; action?: number | string; data?: Dim3Point; x?: number; y?: number }, data?: Dim3Point | Record<string, never>): Dim3Observation;
}
