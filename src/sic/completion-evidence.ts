import type { NativeAnimationWitness, NativeBox, NativeCompletionWitness, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';

export interface CompletionEvidence {
  readonly observation: string;
  readonly possibleCondition: string;
  readonly animationFrame: number;
  readonly before: NativeRows;
  readonly after: NativeRows;
}

function coversRegion(rows: NativeRows, [left, top, right, bottom]: NativeBox): boolean {
  return left >= 0 && top >= 0 && left <= right && top <= bottom
    && bottom < rows.length && rows.slice(top, bottom + 1).every(row => right < row.length);
}

/** Reuse the measured pre-transition condition on the actual ordered animation. */
export function observedCompletionFrame(frames: readonly NativeRows[], bounds: NativeBox,
  matches: (frame: NativeRows, index: number) => boolean): NativeAnimationWitness | undefined {
  const frameIndex = frames.findIndex((frame, index) => coversRegion(frame, bounds) && matches(frame, index));
  return frameIndex < 0 ? undefined : { frameIndex, bounds };
}

export function observedPatternArrival(before: NativeRows, frames: readonly NativeRows[],
  { source, destination, mask, ink }: { source: NativeBox; destination: NativeBox; mask: readonly NativePoint[]; ink: number }) {
  const [left, top, right, bottom] = source, [x, y, r, b] = destination;
  if (right - left !== r - x || bottom - top !== b - y || !mask.length
    || mask.some(([dx, dy]) => dx < 0 || dy < 0 || dx > right - left || dy > bottom - top)
    || !(right < x || r < left || bottom < y || b < top)) return;
  const bounds = encloseReturnRegions(source, [destination]);
  if (!coversRegion(before, bounds)) return;
  const matches = (rows: NativeRows, atX: number, atY: number) => mask.every(([dx, dy]) => rows[atY + dy]?.[atX + dx] === ink);
  if (!matches(before, left, top) || matches(before, x, y)) return;
  return observedCompletionFrame(frames, bounds, frame => matches(frame, x, y) && !matches(frame, left, top));
}

export function cropCompletionWitness(witness: NativeCompletionWitness,
  before: NativeRows, frames: readonly NativeRows[]) {
  if (witness.frameIndex === null) {
    if (!coversRegion(before, witness.bounds)) return undefined;
    return {
      label: 'Submitted arrangement',
      beforeLabel: 'Board at submission',
      before: cropReturn(before, witness.bounds, 1),
      after: null,
    };
  }
  const { frameIndex, beforeFrameIndex } = witness;
  if (beforeFrameIndex !== undefined && beforeFrameIndex >= frameIndex) return undefined;
  const baseline = beforeFrameIndex === undefined ? before : frames[beforeFrameIndex];
  if (!baseline) return undefined;
  const proof = cropObservedAnimation({ frameIndex, bounds: witness.bounds }, baseline, frames);
  if (!proof) return undefined;
  return {
    ...proof, label: 'Completion animation',
    beforeLabel: beforeFrameIndex === undefined ? 'Before the winning action' : 'Animation frame ' + (beforeFrameIndex + 1) + ' from the winning action',
    afterLabel: 'Animation frame ' + (frameIndex + 1) + ' from the winning action',
  };
}

export function cropObservedAnimation(witness: NativeAnimationWitness, before: NativeRows, frames: readonly NativeRows[]) {
  const after = frames[witness.frameIndex];
  if (!after || !coversRegion(before, witness.bounds) || !coversRegion(after, witness.bounds)) return undefined;
  return {
    label: 'Observed animation',
    beforeLabel: 'Before the tested action',
    afterLabel: 'Animation frame ' + (witness.frameIndex + 1) + ' from the tested action',
    before: cropReturn(before, witness.bounds, 1),
    after: cropReturn(after, witness.bounds, 1),
  };
}

type Bar = { readonly box: NativeBox; readonly ink: number };

function verticalBars(rows: NativeRows, background: number): readonly Bar[] {
  const height = rows.length, width = rows[0]!.length;
  const seen = new Uint8Array(width * height), bars: Bar[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const start = y * width + x;
    if (seen[start]) continue;
    const ink = rows[y]![x]!;
    if (ink === background) continue;
    const pending = [start];
    seen[start] = 1;
    let left = x, top = y, right = x, bottom = y;
    for (let i = 0; i < pending.length; i++) {
      const index = pending[i]!, column = index % width, row = Math.floor(index / width);
      left = Math.min(left, column); right = Math.max(right, column);
      top = Math.min(top, row); bottom = Math.max(bottom, row);
      for (const [nx, ny] of [[column - 1, row], [column + 1, row], [column, row - 1], [column, row + 1]] as const) {
        const next = ny * width + nx;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height || seen[next] || rows[ny]![nx] !== ink) continue;
        seen[next] = 1;
        pending.push(next);
      }
    }
    const span = right - left + 1, length = bottom - top + 1;
    if (span >= 2 && length >= 2 * span && pending.length >= 0.9 * span * length) bars.push({ box: [left, top, right, bottom], ink });
  }
  return bars;
}

export function firstSceneChange(before: NativeRows, frames: readonly NativeRows[]): number {
  const area = before.length * before[0]!.length;
  let previous = before;
  for (let index = 0; index < frames.length; index++) {
    const frame = frames[index]!;
    if (frame.length !== before.length || frame.some((row, y) => row.length !== before[y]!.length)) return index;
    let different = 0;
    for (let y = 0; y < frame.length; y++) for (let x = 0; x < frame[y]!.length; x++) {
      if (previous[y]![x] !== frame[y]![x]) different++;
    }
    if (different >= area * 0.15) return index;
    previous = frame;
  }
  return -1;
}

/** Describe a visible event at an already verified score increase. A visual pattern alone cannot certify the winning rule. */
export function measureCompletionBars(
  before: NativeRows, animation: readonly NativeRows[], scoreIncreased: boolean,
): CompletionEvidence | undefined {
  if (!scoreIncreased || animation.length < 2 || !before.length || !before[0]?.length
    || before.some(row => row.length !== before[0]!.length)) return undefined;
  const boundary = firstSceneChange(before, animation);
  if (boundary < 1) return undefined;
  const terminal = animation[boundary - 1]!;
  const frequency = new Map<number, number>();
  for (const row of before) for (const ink of row) frequency.set(ink, (frequency.get(ink) ?? 0) + 1);
  const background = [...frequency].sort((a, b) => b[1] - a[1])[0]![0];
  const original = verticalBars(before, background), candidates = verticalBars(terminal, background);
  const groups = new Map<string, Bar[]>();
  for (const candidate of candidates) {
    const [left, , right, bottom] = candidate.box, key = [bottom, right - left].join(',');
    const group = groups.get(key) ?? [];
    group.push(candidate);
    groups.set(key, group);
  }
  const changes = [...groups.values()].flatMap(group => {
    if (group.length < 3 || new Set(group.map(bar => bar.ink)).size !== group.length) return [];
    const ordered = [...group].sort((a, b) => a.box[0] - b.box[0]);
    const gap = ordered[1]!.box[0] - ordered[0]!.box[0];
    if (!ordered.slice(1).every((bar, index) => bar.box[0] - ordered[index]!.box[0] === gap)) return [];
    const prior = ordered.map(bar => original.filter(other => other.ink === bar.ink && other.box[0] === bar.box[0]
      && other.box[2] === bar.box[2] && other.box[3] === bar.box[3]));
    if (!prior.every(matches => matches.length === 1)) return [];
    const differences = ordered.map((bar, index) => bar.box[1] - prior[index]![0]!.box[1]).filter(change => change !== 0);
    return differences.length ? [{ ordered, prior, differences }] : [];
  });
  if (changes.length !== 1) return undefined;
  const { ordered, prior, differences } = changes[0]!;
  const aligned = new Set(ordered.map(bar => bar.box[1])).size === 1;
  const direction = differences[0]! > 0 ? 'shorter' : 'taller';
  const heights = (bars: readonly Bar[]) => bars.map(({ box }) => box[3] - box[1] + 1).join(', ');
  const observation = aligned
    ? String(ordered.length) + ' vertical bars reached the same height immediately before the level completed.'
    : differences.length === 1 ? 'One of the ' + ordered.length + ' vertical bars became ' + direction + ' by ' + Math.abs(differences[0]!)
      + ' pixels before the level completed. The other bars ended at their previous heights.'
      : `From left to right, the bar heights changed from ${heights(prior.map(matches => matches[0]!))} pixels to ${heights(ordered)} pixels before the level completed.`;
  const box: NativeBox = [ordered[0]!.box[0], Math.min(...ordered.map(bar => bar.box[1]), ...prior.map(matches => matches[0]!.box[1])),
    ordered.at(-1)!.box[2], ordered[0]!.box[3]];
  return {
    observation,
    possibleCondition: aligned
      ? 'Equal bar heights are a possible winning condition. This action showed the alignment and official progress together.'
      : 'The height change is a clue. The required height or combination of heights remains open.',
    animationFrame: boundary,
    before: cropReturn(before, box, 1),
    after: cropReturn(terminal, box, 1),
  };
}
