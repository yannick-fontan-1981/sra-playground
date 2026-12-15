import type { NativePoint, NativeRows } from '../../logos-engine/v6-native-types.ts';
import { fields } from './terms.ts';

// A single symmetric vocabulary for the four contacts of a clicked pixel.
// The origin and palette have no fixed meaning. A masked sample is absent.
export function contactFields(rows: NativeRows, [x,y]: NativePoint) {
  const samples: Record<string, number> = {};
  for (const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]] as const) {
    const pixel = rows[y+dy]?.[x+dx];
    if (pixel !== undefined && pixel >= 0) samples[dx + ',' + dy] = pixel;
  }
  return fields(samples);
}
