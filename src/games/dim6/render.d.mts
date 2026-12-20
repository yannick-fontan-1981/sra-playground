import type { Dim6Cargo, Dim6Level, Dim6Pixel, Dim6Role, Dim6State } from './engine.mjs';

export const GRID: Readonly<{ width: 7; height: 9; cell: 7; x: 14; y: 1 }>;
export const TOKENS: string;
export const BLACK: 5;
export const WHITE: 0;
export const PALETTE: readonly string[];
export type Dim6ColorMap = Record<string, number>;
export interface Dim6RenderOptions {
  colorMap?: Dim6ColorMap;
  selectedId?: string;
  motion?: {
    actorId: string;
    dx: number;
    dy: number;
    offset: number;
    cargo?: Dim6Cargo | null;
    push?: Dim6Cargo | null;
    fromSupportId?: string | null;
    toSupportId?: string | null;
  };
  portalEffect?: 'contract' | 'pulse' | 'expand';
  legendFlash?: { actorId: string; role: Dim6Role; color?: string };
  completed?: number[];
  levelIndex?: number;
  levelCount?: number;
  flash?: Dim6Pixel[];
  flashSelection?: boolean;
}
export function makePalette(): string[];
export function makeColorMap(seed?: string | number): Dim6ColorMap;
export function tokenToIndex(token: string, colorMap?: Dim6ColorMap): number;
export function render(state: Dim6State, level: Dim6Level, options?: Dim6RenderOptions): number[][];

