import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import type { StopLayout, StopScene, StopStep } from './marker-stop-placement.ts';

type Region = { color: number; box: NativeBox };
type Use = {
  axis: 0 | 1;
  projected: NativeBox;
  moves: number;
  restored: NativeBox;
  restoreIn: number;
};
export type ShapePurpose = Use & (
  | { kind: 'acquire'; source: Region; edge: readonly [number, number] }
  | { kind: 'preserve'; sources: readonly [Region, Region]; exit: NativeBox; exitIn: number }
);

const size = (box: NativeBox, axis: 0 | 1) => box[axis + 2]! - box[axis] + 1;
const region = ({ box, color }: Region): Region => ({ box, color });

// The selected route may use a temporary outline to reach a source or to
// cross between two sources without losing the color it has already acquired.
// Only describe the use witnessed along this path. No hypothetical rerouting.
export function temporaryShapePurpose(layout: StopLayout, prior: StopScene,
  path: readonly StopStep[], index: number): ShapePurpose | null {
  const materials = layout.materials, active = prior.active, step = path[index];
  const original = prior.pieces[active], current = step?.expected.pieces[active], final = path.at(-1)?.expected.pieces[active];
  if (!materials?.length || !step?.effect || step.effect.startsWith('material:') || !original || !current || !final
    || current.targetColor === undefined || current.targetColor !== final.color
    || original.shape.kind !== 'frame' || current.shape.kind !== 'frame' || final.shape.kind !== 'frame') return null;
  const initial = original.shape.box, after = current.shape.box, goal = final.shape.box;
  const axis: 0 | 1 = size(after, 0) < size(initial, 0) ? 0 : 1;
  const along: 0 | 1 = axis === 0 ? 1 : 0;
  // No detour if the projected change brings the outline closer to its fit.
  if (size(after, axis) >= size(initial, axis) || size(initial, axis) > size(goal, axis)
    || size(after, along) <= size(initial, along)) return null;

  const boxes: NativeBox[] = [];
  for (let n = index; n < path.length; n++) {
    const scene = path[n]!.expected, shape = scene.pieces[active]?.shape;
    if (scene.active !== active || shape?.kind !== 'frame') return null;
    boxes.push(shape.box);
  }
  const restoredAt = boxes.findIndex(box => size(box, 0) === size(goal, 0) && size(box, 1) === size(goal, 1));
  if (restoredAt <= 0 || !path[index + restoredAt]!.effect) return null;
  const restored = boxes[restoredAt]!, restoreIn = restoredAt + 1;
  const ink = (n: number) => path[index + n]!.expected.pieces[active]!.color;
  if (current.color !== final.color) {
    // The outer edge created by the expansion touches the target source.
    const n = boxes.findIndex((_, j) => ink(j) === final.color);
    if (n <= 0 || n >= restoredAt || !path[index + n]!.effect?.startsWith('material:')) return null;
    const projected = boxes[n]!;
    if (size(projected, along) < size(after, along)) return null;
    const touches: { source: Region; edge: readonly [number, number] }[] = [];
    for (const source of materials) {
      if (source.color !== final.color) continue;
      const low = Math.max(projected[axis], source.box[axis]);
      if (low > Math.min(projected[axis + 2]!, source.box[axis + 2]!)) continue;
      for (const end of [projected[along], projected[along + 2]!]) {
        if (source.box[along] <= end && end <= source.box[along + 2]!) {
          touches.push({ source: region(source), edge: axis === 0 ? [low, end] : [end, low] });
        }
      }
    }
    return touches.length === 1 ? { kind: 'acquire', axis: along, projected, moves: n + 1,
      restored, restoreIn, ...touches[0]! } : null;
  }
  // A crossing is more than one lucky frame. Follow the entire outline
  // from one side of the strip to the other, with both bounds inside the gap.
  for (const left of materials) for (const right of materials) {
    if (left.color === final.color || right.color === final.color) continue;
    const low = left.box[axis + 2]! + 1, high = right.box[axis] - 1;
    if (high < low || high - low + 1 >= size(goal, axis)) continue;
    const near = Math.max(left.box[along], right.box[along]);
    const far = Math.min(left.box[along + 2]!, right.box[along + 2]!);
    if (near > far) continue;
    if (materials.some(s => s.box[axis] <= high && s.box[axis + 2]! >= low
      && s.box[along] <= far && s.box[along + 2]! >= near)) continue;
    const side = (b: NativeBox) => b[along + 2]! < near ? -1 : b[along] > far ? 1 : 0;
    let start = side(after), entry = -1;
    for (let n = 1; n < restoredAt; n++) {
      const box = boxes[n]!;
      if (ink(n) !== current.color) break;
      const position = side(box);
      if (position === 0) {
        if (box[axis] < low || box[axis + 2]! > high) { start = 0; entry = -1; continue; }
        if (start && entry < 0) entry = n;
      } else {
        if (entry >= 0 && start === -position) return { kind: 'preserve', axis,
          sources: [region(left), region(right)], projected: boxes[entry]!, moves: entry + 1,
          exit: box, exitIn: n + 1, restored, restoreIn };
        start = position;
        entry = -1;
      }
    }
  }
  return null;
}
