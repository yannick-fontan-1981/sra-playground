import type { Hdl3Color, Hdl3Level, Hdl3Pixel, Hdl3State } from './engine.mjs';
export const PALETTE: readonly string[];
export const COLORS: Readonly<Record<Hdl3Color, number>>;
export const HELD: Readonly<Record<Hdl3Color, number>>;
export const ORIGIN: readonly [number, number];
export interface Hdl3RenderOptions {
  offsets?: Record<string, Hdl3Pixel>;
  flashIds?: string[];
  stationFlash?: boolean;
  completed?: number[];
  levelCount?: number;
}
export function render(state: Hdl3State, level: Hdl3Level, options?: Hdl3RenderOptions): number[][];
