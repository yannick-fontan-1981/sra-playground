import type { Hdl3RenderOptions } from './render.mjs';

export type Hdl3Side = 'N' | 'E' | 'S' | 'W';
export type Hdl3Shape = 'fork' | 'pin' | 'L' | 'J';
export type Hdl3Gender = 'male' | 'female';
export type Hdl3Color = 'green' | 'blue' | 'brown';
export type Hdl3Pixel = [number, number];
export interface Hdl3Point { x: number; y: number }
export interface Hdl3Port { side: Hdl3Side; shape: Hdl3Shape; gender: Hdl3Gender }
export interface Hdl3Actor extends Hdl3Point { id: string; kind?: 'actor'; ports: Hdl3Port[] }
export interface Hdl3Crate extends Hdl3Point {
  id: string;
  kind?: 'crate';
  color: Hdl3Color;
  weight?: number;
  ports: Hdl3Port[];
}
export type Hdl3Entity = Hdl3Actor | Hdl3Crate;
export type Hdl3Mechanism = Hdl3Point & (
  | { kind: 'stamp'; side: Hdl3Side; shape: Hdl3Shape; gender: Hdl3Gender }
  | { kind: 'rotate'; turns?: number }
);
export interface Hdl3Level {
  id: string;
  floor: string[];
  actors: Hdl3Actor[];
  crates: Hdl3Crate[];
  targets: (Hdl3Point & { color: Hdl3Color })[];
  mechanisms: Hdl3Mechanism[];
  selectedId?: string;
}
export interface Hdl3State { actors: Hdl3Actor[]; crates: Hdl3Crate[]; selectedId: string }
export interface Hdl3Connection {
  actorId: string;
  crateId: string;
  actorPortIndex: number;
  cratePortIndex: number;
}
export interface Hdl3Event {
  kind: string;
  blocked: boolean;
  message: string;
  ids?: string[];
  reason?: string;
  completedLevel?: number;
  advanced?: boolean;
  [key: string]: unknown;
}
export interface Hdl3Transition {
  state: Hdl3State;
  event: Hdl3Event;
  movingIds: string[];
  delta?: Hdl3Pixel;
}

/** The public subset consumed by the adapter; internal diagnostics are never forwarded. */
export interface Hdl3Observation {
  game_code: 'HDL3';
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
export const MOVEMENT_OFFSETS: readonly number[];
export function initialState(level: Hdl3Level): Hdl3State;
export function validateState(state: Hdl3State, level: Hdl3Level): { reason: string; ids: string[] } | null;
export function isSolved(state: Hdl3State, level: Hdl3Level): boolean;
export function attemptMove(state: Hdl3State, level: Hdl3Level, side: Hdl3Side): Hdl3Transition;
export function attemptMechanisms(state: Hdl3State, level: Hdl3Level): Hdl3Transition;
export function transition(state: Hdl3State, level: Hdl3Level, action: number, data?: Hdl3Point | Record<string, never>): Hdl3Transition;

export class HDL3Game {
  constructor(levels: Hdl3Level[]);
  readonly levels: Hdl3Level[];
  readonly index: number;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly completed: Set<number>;
  render(state?: Hdl3State, options?: Hdl3RenderOptions): number[][];
  observe(): Hdl3Observation;
  reset(options?: { full?: boolean }): Hdl3Observation;
  practice(index: number): Hdl3Observation;
  step(action: number | string | { id?: number; action?: number; data?: Hdl3Point; x?: number; y?: number }, data?: Hdl3Point | Record<string, never>): Hdl3Observation;
}
