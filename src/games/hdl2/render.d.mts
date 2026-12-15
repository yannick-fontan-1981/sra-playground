import type { Hdl2State, Hdl2Level, Hdl2Flash, Hdl2HandleType, Hdl2Side, Hdl2Mechanism } from './engine.mjs';
export const PALETTE: readonly string[];
export const COLORS: Readonly<Record<'green' | 'blue' | 'brown', number>>;
export const HELD: Readonly<Record<'green' | 'blue' | 'brown', number>>;
export interface Hdl2RenderOptions { flash?: Hdl2Flash; completed?: number[]; levelCount?: number }
export function frame(state: Hdl2State, level: Hdl2Level, options?: Hdl2RenderOptions): number[][];
export function paint(canvas: HTMLCanvasElement, grid: number[][]): void;
export function handleShape(type: Hdl2HandleType, side: Hdl2Side): number[][];
export function mechanismShape(mechanism: Hdl2Mechanism): number[][];
declare const renderer: { PALETTE: typeof PALETTE; COLORS: typeof COLORS; HELD: typeof HELD; frame: typeof frame; paint: typeof paint; handleShape: typeof handleShape; mechanismShape: typeof mechanismShape };
export default renderer;
