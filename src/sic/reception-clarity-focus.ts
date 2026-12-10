import type { NativeBoardFocus, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ExposureScene, ExposureState } from './coupled-exposure.ts';
import { exposurePoint } from './coupled-exposure.ts';
import { receptionCellBox } from './receiver-completion.ts';

/** Public sites needed to compare the cursor, every piece, and its receivers. */
export function receptionComparisonFocus(scene: ExposureScene, states: readonly ExposureState[] = []): NativeBoardFocus[] {
  const focus: NativeBoardFocus[] = [];
  const used = new Set<string>();
  const add = (label: string, pos: NativePoint) => {
    const key = pos.join(',');
    if (used.has(key)) return;
    used.add(key); focus.push({ label, box: receptionCellBox(scene, pos) });
  };
  for (const receiver of scene.slots) add('Receiver and occupying piece', receiver.pos);
  if (states.length) {
    for (const state of states) {
      add('Cursor comparison site', exposurePoint(state.actor, scene.size[0]));
      for (const piece of state.pieces) add('Piece comparison site', exposurePoint(piece.cell, scene.size[0]));
    }
  } else {
    add('Cursor comparison site', scene.actor);
    for (const piece of scene.bodies) add('Piece comparison site', piece.pos);
  }
  for (const control of scene.dial) {
    const [x, y] = control.point;
    focus.push({ label: 'Beam orientation control', box: [x - 1, y - 1, x + 1, y + 1] });
  }
  return focus;
}
