import type { DimsRenderOptions } from './render.mjs';

export type DimsDirection = 'N' | 'S' | 'W' | 'E';
export type DimsRole = 'wall' | 'floor' | 'crate';
export type DimsPixel = [number, number];
export interface DimsPoint { x: number; y: number }
export interface DimsCursor extends DimsPoint {
  id: string;
  color: string;
  wall: string[];
  floor: string[];
  crate: string[];
  target: DimsPixel;
}
export interface DimsLevel {
  id: string;
  grid: string[];
  cursors: DimsCursor[];
  underlays?: Record<string, string | string[]>;
}
export interface DimsTile { color: string; under: string[] }
export interface DimsActor extends DimsPoint { id: string }
export interface DimsState { tiles: DimsTile[][]; actors: DimsActor[]; selectedId: string }
export interface DimsPush {
  color: string;
  from: DimsPixel;
  to: DimsPixel;
  revealed: DimsTile;
  covered: DimsTile;
}
export interface DimsEvent {
  kind: string;
  blocked?: boolean;
  reason?: string;
  actorId?: string;
  at?: DimsPixel;
  from?: DimsPixel;
  to?: DimsPixel;
  completedLevel?: number;
  advanced?: boolean;
  won?: boolean;
}
export interface DimsTransition {
  state: DimsState;
  changed: boolean;
  blocked: boolean;
  event: DimsEvent;
  pushed: DimsPush | null;
}

/** The subset consumed by the native adapter; internal diagnostics are not forwarded. */
export interface DimsObservation {
  game_code: 'DIMS';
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
export const DIRECTIONS: Readonly<Record<DimsDirection, readonly [number, number]>>;
export function initialState(level: DimsLevel): DimsState;
export function roleAt(state: DimsState, level: DimsLevel, actorId: string, x: number, y: number): DimsRole;
export function isSolved(state: DimsState, level: DimsLevel): boolean;
export function transition(state: DimsState, level: DimsLevel, actorId: string, direction: DimsDirection): DimsTransition;

export class DIMSGame {
  constructor(levels: DimsLevel[], options?: { seed?: string | number; mode?: 'campaign' | 'practice' });
  readonly levels: DimsLevel[];
  readonly current: DimsState;
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: DimsState, options?: DimsRenderOptions): number[][];
  observe(): DimsObservation;
  reset(options?: { full?: boolean }): DimsObservation;
  practice(index: number): DimsObservation;
  setSeed(seed: string | number): DimsObservation;
  cursorAtPixel(x: number, y: number): string | undefined;
  step(action: number | string | { id?: number; action?: number; data?: DimsPoint; x?: number; y?: number }, data?: DimsPoint | Record<string, never>): DimsObservation;
}
