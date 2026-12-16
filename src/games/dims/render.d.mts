import type { DimsLevel, DimsPixel, DimsPush, DimsRole, DimsState } from './engine.mjs';

export const GRID: Readonly<{ width: 17; height: 21; cell: 3; x: 13; y: 1 }>;
export const TOKENS: string;
export const BLACK: 5;
export const WHITE: 0;
export const PALETTE: readonly string[];
export type DimsColorMap = Record<string, number>;
export interface DimsRenderOptions {
  colorMap?: DimsColorMap;
  palette?: readonly string[];
  selectedId?: string;
  motion?: { actorId: string; dx: number; dy: number; offset: number; push: DimsPush | null };
  legendFlash?: { actorId: string; role: DimsRole; color?: string };
  completed?: number[];
  levelIndex?: number;
  levelCount?: number;
  flash?: DimsPixel[];
  flashSelection?: boolean;
}
export function makePalette(): string[];
export function makeColorMap(seed?: string | number): DimsColorMap;
export function tokenToIndex(token: string, colorMap?: DimsColorMap): number;
export function render(state: DimsState, level: DimsLevel, options?: DimsRenderOptions): number[][];
