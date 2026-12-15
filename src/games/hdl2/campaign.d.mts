import HDL2Engine, { type Hdl2Level, type Hdl2Point, type Hdl2Event } from './engine.mjs';
import type { Hdl2RenderOptions } from './render.mjs';
export interface Hdl2Observation {
  game_id: string;
  guid: string;
  frame: number[][][];
  state: 'NOT_FINISHED' | 'WIN';
  levels_completed: number;
  win_levels: number;
  score: number;
  available_actions: number[];
  action_input: { id: number; data: Hdl2Point | Record<string, never> };
  full_reset: boolean;
}
export default class HDL2Game {
  constructor(levels: Hdl2Level[]);
  readonly levels: Hdl2Level[];
  readonly engine: HDL2Engine;
  readonly completed: Set<number>;
  readonly mode: 'campaign' | 'practice';
  readonly status: 'NOT_FINISHED' | 'WIN';
  readonly totalActions: number;
  readonly levelActions: number[];
  readonly lastEvent: Hdl2Event | null;
  render(options?: Hdl2RenderOptions): number[][];
  observe(): Hdl2Observation;
  reset(options?: { full?: boolean }): Hdl2Observation;
  practice(index: number): Hdl2Observation;
  step(action: number | string | { id: number; data?: Hdl2Point }, data?: Hdl2Point | Record<string, never>): Hdl2Observation;
}
