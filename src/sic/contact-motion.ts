import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';

const pattern = (rows: NativeRows) => rows.map(row => row.join(',')).join('/');

export function spriteOpenings(rows: NativeRows, floor: number): string[] {
  const [top] = rows, bottom = rows.at(-1);
  if (!top || !bottom) return [];
  const edges: readonly (readonly [string, readonly (number | undefined)[]])[] = [
    ['top', top], ['bottom', bottom], ['left', rows.map(row => row[0])], ['right', rows.map(row => row.at(-1))],
  ];
  return edges.flatMap(([side, edge]) => edge.includes(floor) ? [side] : []);
}

export interface ContactMotion {
  readonly kind: 'push' | 'pull';
  readonly from: NativeBox;
  readonly to: NativeBox;
  readonly before: NativeRows;
  readonly after: NativeRows;
}

export interface ObservedActorMotion extends ContactMotion {
  readonly actor: { readonly label: string; readonly color: number; readonly position: NativeBox;
    readonly before: NativeRows; readonly after: NativeRows };
  readonly evidence: { readonly before: NativeRows; readonly after: NativeRows };
}

/** Verify a directional transfer of the same visible footprint into a different cell. */
export function measureContactMotion(before: NativeRows, after: NativeRows, actorFrom: NativeBox, actorTo: NativeBox,
  kind: ContactMotion['kind'], object?: NativeBox, destination?: NativeBox): ContactMotion | null {
  const dx = actorTo[0] - actorFrom[0], dy = actorTo[1] - actorFrom[1];
  if (Boolean(dx) === Boolean(dy)) return null;
  const shift = ([l, t, r, b]: NativeBox, direction: -1 | 1): NativeBox =>
    [l + direction * dx, t + direction * dy, r + direction * dx, b + direction * dy];
  if (Math.abs(dx) + Math.abs(dy) !== (dx ? actorFrom[2] - actorFrom[0] : actorFrom[3] - actorFrom[1]) + 1) return null;
  const from = object ?? actorTo;
  const to = destination ?? shift(from, 1);
  const expectedFrom = kind === 'push' ? actorTo : shift(actorFrom, -1);
  const expectedTo = kind === 'push' ? shift(actorTo, 1) : actorFrom;
  if (!from.every((coordinate, index) => coordinate === expectedFrom[index])
    || !to.every((coordinate, index) => coordinate === expectedTo[index])) return null;
  if ([from, to].some(([l, t, r, b]) => l < 0 || t < 0 || b >= before.length || r >= (before[t]?.length ?? 0))) return null;
  const earlier = cropReturn(before, from, 1), settled = cropReturn(after, to, 1);
  const signature = pattern(earlier);
  if (new Set(earlier.flat()).size < 2 || signature !== pattern(settled)
    || signature === pattern(cropReturn(before, to, 1)) || signature === pattern(cropReturn(after, from, 1))) return null;
  return { kind, from, to, before: earlier, after: settled };
}
