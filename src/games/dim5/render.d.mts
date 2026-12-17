import type { Dim5Cargo, Dim5Level, Dim5Pixel, Dim5Role, Dim5State } from './engine.mjs';

export const GRID: Readonly<{ width: 7; height: 9; cell: 7; x: 14; y: 1 }>;
export const TOKENS: string;
export const BLACK: 5;
export const WHITE: 0;
export const PALETTE: readonly string[];
export type Dim5ColorMap = Record<string, number>;
export interface Dim5RenderOptions {
  colorMap?: Dim5ColorMap;
  selectedId?: string;
  motion?: {
    actorId: string;
    dx: number;
    dy: number;
    offset: number;
    cargo?: Dim5Cargo | null;
    push?: Dim5Cargo | null;
    fromSupportId?: string | null;
    toSupportId?: string | null;
  };
  portalEffect?: 'contract' | 'pulse' | 'expand';
  legendFlash?: { actorId: string; role: Dim5Role; color?: string };
  completed?: number[];
  levelIndex?: number;
  levelCount?: number;
  flash?: Dim5Pixel[];
  flashSelection?: boolean;
}
export function makePalette(): string[];
export function makeColorMap(seed?: string | number): Dim5ColorMap;
export function tokenToIndex(token: string, colorMap?: Dim5ColorMap): number;
export function render(state: Dim5State, level: Dim5Level, options?: Dim5RenderOptions): number[][];
