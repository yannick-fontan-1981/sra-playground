import type { HdleState, HdleLevel, HdleFlash, HdleHandleType, HdleSide, HdleMechanism } from './engine.mjs';
export const PALETTE: readonly string[];
export const COLORS: Readonly<Record<'green' | 'blue' | 'brown', number>>;
export const HELD: Readonly<Record<'green' | 'blue' | 'brown', number>>;
export interface HdleRenderOptions { flash?: HdleFlash; completed?: number[]; levelCount?: number }
export function frame(state: HdleState, level: HdleLevel, options?: HdleRenderOptions): number[][];
export function paint(canvas: HTMLCanvasElement, grid: number[][]): void;
export function handleShape(type: HdleHandleType, side: HdleSide): number[][];
export function mechanismShape(mechanism: HdleMechanism): number[][];
declare const renderer: { PALETTE: typeof PALETTE; COLORS: typeof COLORS; HELD: typeof HELD; frame: typeof frame; paint: typeof paint; handleShape: typeof handleShape; mechanismShape: typeof mechanismShape };
export default renderer;
