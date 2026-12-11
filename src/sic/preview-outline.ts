import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ReadOffer } from './witnessed-preview-transfer.ts';
import { commandTerm } from './choice-input-rationale.ts';

const centered = (box: readonly number[], p: NativePoint) => box.length === 4 && box.every(Number.isSafeInteger)
  && box[0]! + box[2]! === p[0] && box[1]! + box[3]! === p[1];
const clicked = (command: string, p: NativePoint) => {
  const term = commandTerm(command);
  return term?.kind === 'input' && term.command === 6 && term.point
    && term.point[0] * 2 === p[0] && term.point[1] * 2 === p[1];
};
function ring(rows: NativeRows, box: NativeBox) {
  const [l, t, r, b] = box;
  if (!box.every(Number.isSafeInteger) || r - l < 3 || b - t < 3 || l < 0 || t < 0 || b >= rows.length || r >= (rows[0]?.length ?? 0)) return;
  const ink = rows[t]?.[l], interior = [];
  if (ink === undefined) return;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const edge = x === l || x === r || y === t || y === b;
    const value = rows[y]?.[x];
    if (value === undefined || (value === ink) !== edge) return;
    if (!edge) interior.push(value);
  }
  if (new Set(interior).size < 2) return;
  return { ink, interior };
}

// Rebind the witnessed dimensions at the current centers. A similarly sized
// solid piece or a filled destination is not evidence of a control outline.
export function previewOutline(p: ReadOffer, rows: NativeRows) {
  const w = p.witness;
  if (p.peers.length || w.peers.length || !clicked(p.command, p.indicated) || !clicked(w.command, w.arrived)
    || !centered(w.fromBox, w.from) || !centered(w.arrivedBox, w.arrived)
    || w.indicated.some((v, i) => v !== w.arrived[i]) || !w.from.some((v, i) => v !== w.arrived[i])) return;
  const dx = (w.fromBox[2]! - w.fromBox[0]!) / 2, dy = (w.fromBox[3]! - w.fromBox[1]!) / 2;
  if (2 * dx !== w.arrivedBox[2]! - w.arrivedBox[0]! || 2 * dy !== w.arrivedBox[3]! - w.arrivedBox[1]!
    || Math.abs(p.from[0] - p.indicated[0]) <= 4 * dx && Math.abs(p.from[1] - p.indicated[1]) <= 4 * dy) return;
  const around = ([x, y]: NativePoint): NativeBox => [x / 2 - dx, y / 2 - dy, x / 2 + dx, y / 2 + dy];
  const from = around(p.from), to = around(p.indicated), source = ring(rows, from), target = ring(rows, to);
  if (!source || !target || target.ink === source.ink) return;
  return { from, to, ink: source.ink, other: target.ink };
}

export function returnedOutline(p: ReadOffer, first: NativeRows, second: NativeRows) {
  const mark = previewOutline(p, first);
  if (!mark) return;
  const { from, to, ink, other } = mark;
  const a = ring(second, from), b = ring(second, to);
  if (a?.ink !== other || b?.ink !== ink || [from, to].some(box =>
    JSON.stringify(ring(first, box)?.interior) !== JSON.stringify(ring(second, box)?.interior))) return;
  return mark;
}
