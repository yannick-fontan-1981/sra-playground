import type { ConfiguredScene } from '../logos-engine/v6-configured-arrivals.ts';
import type { NativeBox, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame } from './completion-evidence.ts';

/** Preserve the visible approach when overlapping sprites hide the final arrival. */
export function observeReceiverApproach(scene: Pick<ConfiguredScene, 'target' | 'grid' | 'actors'>,
  first: NativeRows, frames: readonly NativeRows[], context?: { before: NativeObservation; after: NativeObservation }) {
  const [x, y] = scene.target, [pitch] = scene.grid;
  const radius = pitch + 1, colors = scene.actors.map(([ink]) => ink);
  if (colors.length < 2 || new Set(colors).size !== colors.length || frames.length < 3) return undefined;
  const bounds: NativeBox = [Math.max(0, x - radius), Math.max(0, y - radius),
    Math.min(first[0]!.length - 1, x + radius), Math.min(first.length - 1, y + radius)];
  const [left, top, right, bottom] = bounds;
  const nearestVisibleInk = (rows: NativeRows) => colors.map(color => {
    let nearest = Infinity;
    for (let v = top; v <= bottom; v++) for (let u = left; u <= right; u++) {
      if (rows[v]?.[u] === color && first[v]?.[u] !== color) nearest = Math.min(nearest, Math.abs(u - x) + Math.abs(v - y));
    }
    return nearest;
  });
  const approaches = frames.map(nearestVisibleInk);
  let lastApproach = -1;
  for (let index = approaches.length - 2; index > 0; index--) {
    const next = approaches[index]!, prior = approaches[index - 1]!, after = approaches[index + 1]!;
    if (!next.every(n => n <= pitch) || !after.every(n => n > pitch)
      || !prior.every((n, i) => n <= radius && n >= next[i]!) || !prior.some((n, i) => n > next[i]!)) continue;
    const overlay = frames[index]!;
    let stable = 0, anchors = 0;
    for (const [v, row] of first.entries()) for (const [u, ink] of row.entries()) {
      if (u >= left && u <= right && v >= top && v <= bottom) continue;
      anchors++;
      if (overlay[v]?.[u] === ink) stable++;
    }
    if (anchors > 0 && stable >= anchors * 0.95) {
      lastApproach = index;
      break;
    }
  }
  const proof = lastApproach >= 0 ? observedCompletionFrame(frames, bounds, rows => rows === frames[lastApproach]) : undefined;
  return proof ? { resolutionCompletion: proof,
    ...(context && context.after.levels_completed > context.before.levels_completed ? { resolutionObservation: {
      schema: 'sic.shared-arrival-return.v1', kind: 'approach-and-clear',
      beforeRef: context.before.observation_ref, afterRef: context.after.observation_ref,
      actors: scene.actors, grid: scene.grid, target: scene.target,
      completion: { frameIndex: proof.frameIndex, level: context.before.level_epoch },
    } } : {}),
    reviewEvidence: `The last approach frame shows the colors of all ${colors.length} moving pieces within one grid step of the receiver. The next image clears those colors around the receiver.` } : undefined;
}
