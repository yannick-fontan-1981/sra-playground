import type { Dim3Level, Dim3Pixel, Dim3Push, Dim3Role, Dim3State } from './engine.mjs';

export const GRID: Readonly<{ width: 10; height: 12; cell: 5; x: 14; y: 1 }>;
export const TOKENS: string;
export const BLACK: 5;
export const WHITE: 0;
export const PALETTE: readonly string[];
export type Dim3ColorMap = Record<string, number>;
export interface Dim3RenderOptions {
  colorMap?: Dim3ColorMap;
  selectedId?: string;
  motion?: {
    actorId: string;
    dx: number;
    dy: number;
    offset: number;
    push: Dim3Push | null;
    fromSupportId?: string | null;
    toSupportId?: string | null;
  };
  legendFlash?: { actorId: string; role: Dim3Role; color?: string };
  completed?: number[];
  levelIndex?: number;
  levelCount?: number;
  flash?: Dim3Pixel[];
  flashSelection?: boolean;
}
export function makePalette(): string[];
export function makeColorMap(seed?: string | number): Dim3ColorMap;
export function tokenToIndex(token: string, colorMap?: Dim3ColorMap): number;
export function render(state: Dim3State, level: Dim3Level, options?: Dim3RenderOptions): number[][];
