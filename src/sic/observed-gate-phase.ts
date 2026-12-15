import type { NativeRows } from '../logos-engine/v6-native-types.ts';

export type GateShape = { pitch: number; phase: readonly number[]; floor: number };
export type GateMark = { cell: number; rim: number; accent: number };

export function gatePhase(shape: GateShape, gate: GateMark, rows: NativeRows) {
  const { phase, pitch, floor } = shape;
  const x = phase[0]! + (gate.cell % 64) * pitch,
    y = phase[1]! + (gate.cell >> 6) * pitch;
  const mid = Math.floor(pitch / 2),
    at = (i: number, j: number) => rows[y + j]?.[x + i];
  if (at(mid, mid) === undefined) return;
  if (![0, pitch - 1].every((i) => [0, pitch - 1].every((j) => at(i, j) === gate.rim))) return;
  const sides = [at(mid - 1, mid), at(mid + 1, mid), at(mid, mid - 1), at(mid, mid + 1)];
  if (sides.includes(undefined) || sides.filter((c) => c === gate.accent).length !== 3) return;
  if (at(mid, mid) === floor && sides.includes(floor)) return true;
  if (at(mid, mid) !== floor && at(mid, mid) !== gate.rim && sides.includes(gate.rim)) return false;
}
