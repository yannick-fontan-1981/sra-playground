import type { NativeBoardFocus, NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { CrossedPiercingLayout, CrossedPiercingPose } from './crossed-piercing.ts';
import type { ReceivingGuideLayout } from './receiving-guide-scene.ts';

export interface RootedContactPose {
  readonly root: NativeBox;
  readonly tip: number;
  readonly pieces: readonly (readonly [string, NativeBox])[];
}

export interface CoupledContact {
  readonly command: string;
  readonly moved: number;
  readonly shift: number;
  readonly refs: readonly [string, string];
}

export interface WithdrawalLimit {
  readonly axis: 0 | 1;
  readonly before: NativePoint;
  readonly after: NativePoint;
  readonly unchangedPieces: boolean;
  readonly refs: readonly [string, string];
}

export interface ReceiverOrder {
  readonly box: NativeBox;
  readonly pieces: readonly { ink: number; point: NativePoint }[];
  readonly complete: boolean;
}

export const contactCenter = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];

/** Read the actual assignments in the selected projection. A completed guide
 * requires every assigned piece in a legal row, strictly in reference order.
 * This is the zero condition, not a second implementation of the search score. */
export function receivingOrders(layout: ReceivingGuideLayout, pose: RootedContactPose): ReceiverOrder[] {
  const positions = new Map(pose.pieces.map(([id, box]) => [id.split(':')[1], box]));
  const { unit } = layout;
  return layout.receivingGuides.flatMap(({ box, order }) => {
    let previous = -1, complete = true;
    const pieces: { ink: number; point: NativePoint }[] = [];
    for (const kind of order) {
      const found = positions.get(String(layout.order.indexOf(kind)).padStart(2, '0'));
      const ink = Number(kind);
      if (!found || !Number.isInteger(ink)) return [];
      const [x, y] = found;
      complete &&= x + Math.floor((unit - 2) / 2) === box[0] && y > box[1] && y + unit <= box[3]
        && (y - box[1] - 1) % (unit + 2) === 0 && y > previous;
      previous = y;
      pieces.push({ ink, point: contactCenter(found) });
    }
    return pieces.length ? [{ box, pieces, complete }] : [];
  });
}

/** Each group gets one focus. Clip the view only, never the projected facts. */
function focusGroups(rows: NativeRows, groups: readonly (readonly [string, readonly NativeBox[]])[]): NativeBoardFocus[] {
  const right = (rows[0]?.length ?? 0) - 1, bottom = rows.length - 1;
  return groups.flatMap(([label, boxes]) => {
    if (!boxes.length) return [];
    const [l, t, r, b] = encloseReturnRegions(boxes[0]!, boxes.slice(1));
    const box: NativeBox = [Math.max(0, l), Math.max(0, t), Math.min(right, r), Math.min(bottom, b)];
    return box.every(Number.isInteger) && box[0] <= box[2] && box[1] <= box[3] ? [{ label, box }] : [];
  });
}

/** A reference may contain gaps. Its measured anchor and the entire following
 * band are safer than extrapolating regularly spaced piece locations. */
export function rootedContactFocus(rows: NativeRows, before: RootedContactPose, after: RootedContactPose | null,
  reference: NativeBox | null, guides: readonly NativeBox[], receivers?: ReceivingGuideLayout): NativeBoardFocus[] {
  const poses = after ? [before, after] : [before];
  const support = poses.map(({ root: [l, t, r, b], tip }): NativeBox => [l, t, Math.max(r, tip), b]);
  const pieces = poses.flatMap(pose => pose.pieces.map(([, box]) => box));
  const right = (rows[0]?.length ?? 0) - 1;
  const referenceBand: NativeBox[] = reference ? [[reference[0], reference[1], right, reference[3]]]
    : receivers ? [[0, receivers.field[3] + 1, right, rows.length - 1]] : [];
  return focusGroups(rows, [['Support and endpoint', support], ['Piece positions', pieces],
    [receivers ? 'Receiving guides' : 'Fixed guides', guides], ['Reference order', referenceBand]]);
}

export function crossedContactFocus(rows: NativeRows, layout: CrossedPiercingLayout,
  before: CrossedPiercingPose, after: CrossedPiercingPose | null): NativeBoardFocus[] {
  const { origin: [left, top], stride, width, shafts } = layout;
  const cell = (x: number, y: number): NativeBox => [left + x * stride, top + y * stride,
    left + (x + 1) * stride - 1, top + (y + 1) * stride - 1];
  const poses = after ? [before, after] : [before];
  const supports = shafts.map(({ axis }, index) => poses.flatMap(pose => {
    const { line, reach } = pose.heads[index]!;
    return axis === 0 ? [cell(0, line), cell(reach, line)] : [cell(line, 0), cell(line, reach)];
  }));
  const pieces = poses.flatMap(pose => pose.cubes.map(({ at }) => cell(at % width, Math.floor(at / width))));
  const margin = Math.floor((stride - 1) / 2);
  const references = shafts.map(({ select: [x, y], targets }): NativeBox =>
    [x - margin, y - margin, x - margin + (targets.length + 1) * stride - 1, y - margin + stride - 1]);
  return focusGroups(rows, [...shafts.map(({ axis }, index) =>
    [axis ? 'Vertical support and endpoint' : 'Horizontal support and endpoint', supports[index]!] as const),
  ['Piece positions', pieces], ['Reference orders', references]]);
}
