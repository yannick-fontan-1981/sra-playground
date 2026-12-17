import type { Dim4Level, Dim4Pixel, Dim4Push, Dim4Role, Dim4State } from './engine.mjs';

export const GRID: Readonly<{ width: 10; height: 12; cell: 5; x: 14; y: 1 }>;
export const TOKENS: string;
export const BLACK: 5;
export const WHITE: 0;
export const PALETTE: readonly string[];
export type Dim4ColorMap = Record<string, number>;
export interface Dim4RenderOptions {
  colorMap?: Dim4ColorMap;
  selectedId?: string;
  motion?: {
    actorId: string;
    dx: number;
    dy: number;
    offset: number;
    push: Dim4Push | null;
    fromSupportId?: string | null;
    toSupportId?: string | null;
  };
  legendFlash?: { actorId: string; role: Dim4Role; color?: string };
  completed?: number[];
  levelIndex?: number;
  levelCount?: number;
  flash?: Dim4Pixel[];
  flashSelection?: boolean;
}
export function makePalette(): string[];
export function makeColorMap(seed?: string | number): Dim4ColorMap;
export function tokenToIndex(token: string, colorMap?: Dim4ColorMap): number;
export function render(state: Dim4State, level: Dim4Level, options?: Dim4RenderOptions): number[][];
