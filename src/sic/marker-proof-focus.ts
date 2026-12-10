import type { NativeBoardFocus, NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';

/** The marker family checks the selected piece, fixed pieces and distant targets.
 * A cursor crop cannot establish those comparisons. Bounds come only from public rows. */
export function markerVisibleBox(rows: NativeRows): NativeBox | undefined {
  const width = rows.length ? Math.min(...rows.map(row => row.length)) : 0;
  return width > 0 ? [0, 0, width - 1, rows.length - 1] : undefined;
}
export function markerBoardFocus(rows: NativeRows): NativeBoardFocus[] {
  const box = markerVisibleBox(rows);
  return box ? [{ label: 'Selected piece, fixed pieces, and marker targets', box }] : [];
}
export function markerReturnComparison(first: NativeRows, second: NativeRows, frames: readonly NativeRows[]) {
  const a = markerVisibleBox(first), b = markerVisibleBox(second);
  if (!a || !b) return undefined;
  const focus: NativeBoardFocus[] = [{ label: 'Selected piece, fixed pieces, and marker targets',
    box: [0, 0, Math.min(a[2], b[2]), Math.min(a[3], b[3])] }];
  return observedTrackedRegions(frames, second, focus) ?? observedSettledRegions(first, second, focus);
}
