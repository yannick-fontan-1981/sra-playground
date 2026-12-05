import { measureExposedReception } from '../logos-engine/v6-exposed-reception-observation.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import type { ExposureScene } from './coupled-exposure.ts';

type ReceptionScene = Pick<ExposureScene, 'origin' | 'pitch' | 'layout' | 'bodies' | 'slots'>;
const samePoint = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];

export function receptionCellBox({ origin, pitch }: Pick<ExposureScene, 'origin' | 'pitch'>, [x, y]: NativePoint): NativeBox {
  const left = origin[0] + x * pitch, top = origin[1] + y * pitch;
  return [left, top, left + pitch - 1, top + pitch - 1];
}

export function receiverMatchCount({ slots, bodies }: Pick<ExposureScene, 'slots' | 'bodies'>) {
  return slots.filter(slot => bodies.some(body => samePoint(slot.pos, body.pos) && slot.color === body.color)).length;
}

export function receiverBounds(scene: Pick<ExposureScene, 'origin' | 'pitch' | 'slots'>): NativeBox {
  const boxes = scene.slots.map(slot => receptionCellBox(scene, slot.pos));
  return encloseReturnRegions(boxes[0]!, boxes.slice(1));
}

export function observeMatchedReceivers(before: NativeRows, frames: readonly NativeRows[] = []) {
  const baseline = measureExposedReception(before) as ReceptionScene | null;
  if (!baseline?.slots.length || receiverMatchCount(baseline) === baseline.slots.length) return undefined;
  const proof = observedCompletionFrame(frames, receiverBounds(baseline), rows => {
    const returned = measureExposedReception(rows) as ReceptionScene | null;
    return !!returned && returned.layout === baseline.layout && baseline.slots.length === returned.slots.length
      && baseline.slots.every(slot => returned.slots.some(other => samePoint(slot.pos, other.pos) && slot.color === other.color))
      && receiverMatchCount(returned) === baseline.slots.length;
  });
  if (!proof) return undefined;
  return { resolutionCompletion: proof, reviewEvidence: baseline.slots.length === 1
    ? 'The winning animation shows the piece in the receiver with its matching color.'
    : `The winning animation shows all ${baseline.slots.length} receivers holding pieces of the matching color in the same frame.` };
}
