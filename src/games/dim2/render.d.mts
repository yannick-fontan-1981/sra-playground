import type { Dim2Level, Dim2Pixel, Dim2Push, Dim2Role, Dim2State } from './engine.mjs';

export const GRID: Readonly<{ width: 10; height: 12; cell: 5; x: 14; y: 1 }>;
export const TOKENS: string;
export const BLACK: 5;
export const WHITE: 0;
export const PALETTE: readonly string[];
export type Dim2ColorMap = Record<string, number>;
export interface Dim2RenderOptions {
  colorMap?: Dim2ColorMap;
  palette?: readonly string[];
  selectedId?: string;
  motion?: { actorId: string; dx: number; dy: number; offset: number; push: Dim2Push | null };
  legendFlash?: { actorId: string; role: Dim2Role; color?: string };
  completed?: number[];
  levelIndex?: number;
  levelCount?: number;
  flash?: Dim2Pixel[];
  flashSelection?: boolean;
}
export function makePalette(): string[];
export function makeColorMap(seed?: string | number): Dim2ColorMap;
export function tokenToIndex(token: string, colorMap?: Dim2ColorMap): number;
export function render(state: Dim2State, level: Dim2Level, options?: Dim2RenderOptions): number[][];
