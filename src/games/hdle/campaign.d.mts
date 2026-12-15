import HDLEEngine, { type HdleLevel, type HdlePoint, type HdleEvent } from './engine.mjs';
import type { HdleRenderOptions } from './render.mjs';
export interface HdleObservation {
  game_id: string;
  guid: string;
  frame: number[][][];
  state: 'NOT_FINISHED' | 'WIN';
  levels_completed: number;
  win_levels: number;
  score: number;
  available_actions: number[];
  action_input: { id: number; data: HdlePoint | Record<string, never> };
  full_reset: boolean;
}
export default class HDLEGame {
  constructor(levels: HdleLevel[]);
  readonly levels: HdleLevel[];
  readonly engine: HDLEEngine;
  readonly completed: Set<number>;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly totalActions: number;
  readonly levelActions: number[];
  readonly lastEvent: HdleEvent | null;
  render(options?: HdleRenderOptions): number[][];
  observe(): HdleObservation;
  reset(options?: { full?: boolean }): HdleObservation;
  practice(index: number): HdleObservation;
  step(action: number | string | { id: number; data?: HdlePoint }, data?: HdlePoint | Record<string, never>): HdleObservation;
}
