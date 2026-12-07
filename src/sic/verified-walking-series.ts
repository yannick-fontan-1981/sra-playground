import type { NativeBoardFocus, NativeBox, NativeCommand, NativeRows } from '../logos-engine/v6-native-types.ts';
import { describeMeasuredPatch, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { maximumCommittedActions, unchangedOutside } from './plan-step.ts';

export type WalkingStep = { command: NativeCommand; from: NativeBox; to: NativeBox };
export type BoundWalkingStep = WalkingStep & { substrate: number[] };
const equalBox = (a: NativeBox, b: NativeBox) => a.every((n, i) => n === b[i]);
function pixels(rows: NativeRows, box: NativeBox) {
  const [l, t, r, b] = box;
  if (l < 0 || t < 0 || r < l || b < t || r >= (rows[0]?.length ?? 0) || b >= rows.length) return [];
  const values: number[] = [];
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) values.push(rows[y]![x]!);
  return values;
}

// Bind only the visible free approach. The first manipulation, unmeasured
// operation or revisited landing is a new decision point.
export function bindWalkingSeries(path: readonly WalkingStep[], rows: NativeRows, remaining: number) {
  const bound: BoundWalkingStep[] = [];
  const seen = new Set<string>();
  for (const step of path.slice(0, Math.min(remaining, maximumCommittedActions))) {
    const last = bound.at(-1),
      { from, to } = step;
    if (last && !equalBox(last.to, from)) break;
    const dx = Math.abs(to[0] - from[0]),
      dy = Math.abs(to[1] - from[1]);
    if (
      !/^ACTION[1-4]$/.test(step.command.action_ref) ||
      from[2] - from[0] !== to[2] - to[0] ||
      from[3] - from[1] !== to[3] - to[1] ||
      !((dx === from[2] - from[0] + 1 && dy === 0) || (dy === from[3] - from[1] + 1 && dx === 0))
    )
      break;
    seen.add(from.join());
    if (seen.has(to.join())) break;
    const substrate = pixels(rows, to);
    if (!substrate.length) break;
    bound.push({ ...step, substrate });
  }
  return bound.length >= 2 ? bound : undefined;
}

export function walkingPremise(step: BoundWalkingStep, rows: NativeRows) {
  const now = pixels(rows, step.to);
  return now.length === step.substrate.length && now.every((v, i) => v === step.substrate[i]);
}

export function walkingReturn(step: WalkingStep, first: NativeRows, next: NativeRows, arrived: boolean) {
  return arrived && unchangedOutside(first, next, [step.from, step.to]);
}

export function describeInterruptedWalk(arrived: boolean, expected = 'the projected square', observed?: string) {
  const change = arrived ? `The piece reached ${expected}, and part of the board outside the two walking squares also changed.`
    : observed ? `The return shows a matching piece at ${observed}. The route expected it at ${expected}.`
    : `The return leaves the move to ${expected} unverified.`;
  return `${change} SIC stops this stretch of the route to reassess.`;
}

export function reviewInterruptedWalk(step: WalkingStep, first: NativeRows, next: NativeRows, arrived: boolean,
  expected = 'the projected square', observed?: string): { observed: string; focus?: readonly NativeBoardFocus[] } {
  const width = first[0]?.length;
  if (arrived && width && first.length === next.length && first.every(row => row.length === width)
    && next.every(row => row.length === width)) {
    const changes = measureChangedRegions(first, next, [step.from, step.to]);
    const largest = changes.regions[0];
    const detail = largest && describeMeasuredPatch(previewChangedRegions(first, next, changes));
    if (largest && detail) return {
      observed: `The piece reached ${expected}. SIC stops this stretch of the route because of a change outside the departure and arrival squares. In board pixels, ${detail[0]!.toLowerCase()}${detail.slice(1)}`,
      focus: [
        { label: 'Departure square', box: step.from },
        { label: 'Reached square', box: step.to },
        { label: 'Largest change elsewhere', box: largest.box },
      ],
    };
  }
  return { observed: describeInterruptedWalk(arrived, expected, observed) };
}

export function walkingRevision(interruptionRef: string | undefined, currentRef: string) {
  if (interruptionRef === currentRef) return {
    observationRef: interruptionRef,
    explanation: 'The previous move reached its square. A separate area changed during the same command. SIC checked the approach again from the returned board.',
  };
  return undefined;
}
