import type { NativeRows } from '../logos-engine/v6-native-types.ts';

export type GateShape = { pitch: number; phase: readonly number[]; floor: number };
export type GateMark = { cell: number; rim: number; accent: number };

// Only use this to preserve a previously observed opening. A projection
// mask or actor contour cannot establish the dependency in the first place.
export function coveredAperture(shape: GateShape & {mask: readonly number[]}, gate: GateMark,
  rows: NativeRows, preview: number | null, inks: readonly number[]) {
  const {pitch:q,phase,floor}=shape;
  const x=phase[0]!+(gate.cell%64)*q, y=phase[1]!+(gate.cell>>6)*q;
  const mid=(q*q-1)/2;
  const at=(i:number)=>rows[y+Math.floor(i/q)]?.[x+i%q];
  if(![0,q-1,q*q-q,q*q-1].every(i=>at(i)===gate.rim))return false;
  if(preview!==null && preview!==gate.rim && preview!==floor &&
    shape.mask.every(i=>at(i)===preview))return true;
  const sides=[mid-q,mid-1,mid+1,mid+q].map(at);
  return at(mid)===floor && sides.filter(c=>c===gate.accent).length===3 &&
    sides.some(c=>c!==undefined && c!==gate.accent && inks.includes(c));
}

export function gatePhase(shape: GateShape, gate: GateMark, rows: NativeRows) {
  const { phase, pitch, floor } = shape;
  const x = phase[0]! + (gate.cell % 64) * pitch,
    y = phase[1]! + (gate.cell >> 6) * pitch;
  const mid = Math.floor(pitch / 2),
    at = (i: number, j: number) => rows[y + j]?.[x + i];
  if (at(mid, mid) === undefined) return;
  if (![0, pitch - 1].every((i) => [0, pitch - 1].every((j) => at(i, j) === gate.rim))) return;
  const sides = [at(mid - 1, mid), at(mid + 1, mid), at(mid, mid - 1), at(mid, mid + 1)];
  if (sides.includes(undefined)) return;
  if (gate.rim === gate.accent && sides.every(c => c === gate.rim) &&
    at(mid, mid) !== floor && at(mid, mid) !== gate.rim) return false;
  if (sides.filter((c) => c === gate.accent).length !== 3) return;
  if (at(mid, mid) === floor && sides.includes(floor)) return true;
  if (at(mid, mid) !== floor && at(mid, mid) !== gate.rim && sides.includes(gate.rim)) return false;
}
