// Induce which prior field predicts a later observation. The basis rotates
// and scales with the local motion. Neither game coordinates nor colours
// survive induction. This vocabulary expresses copies, not arbitrary effects.
import type { NativeRows, Pixel } from '../../logos-engine/v6-native-observer.ts';
import { revise, type Reading } from './revision.ts';
import { checkBudget } from './relations.ts';

type Query = { frames: readonly NativeRows[]; sites: readonly Pixel[]; step: Pixel };
type Field = { lag: number; along: number; across: number };
export function sampleField({ frames, sites, step: [dx, dy] }: Query, { lag, along, across }: Field) {
  const image = frames.at(-1 - lag);
  if (!image || !sites.length) return;
  const values: number[] = [];
  for (const [x, y] of sites) {
    const v = image[y + along * dy + across * dx]?.[x + along * dx - across * dy];
    if (v === undefined) return;
    values.push(v);
  }
  return values;
}

export function learnField(history: readonly Reading<Query>[], depth: number, limit: number) {
  checkBudget(depth);
  checkBudget(limit);
  if (depth < 1 || depth > 3) return;
  const fields: Field[] = [];
  for (let lag = 0; lag < depth; lag++)
    for (const along of [-1, 0, 1]) for (const across of [-1, 0, 1]) fields.push({ lag, along, across });
  const models = fields.map((field, i) => ({
    id: String(i),
    replaces: 'lookup',
    predict: (q: Query) => {
      if (q.frames.length <= field.lag || !q.sites.length) return null;
      // A measured site must exist in the proposed source image.
      const values = sampleField(q, field);
      return values ? JSON.stringify(values) : 'outside';
    },
  }));
  const result = revise('readout', models, history, limit);
  if (!result?.live) return result;
  const candidates = result.live.map((id) => fields[Number(id)]!);
  const forecast = (q: Query) => {
    if (!candidates.length || !result.observations) return;
    const readings = candidates.map((f) => sampleField(q, f));
    const first = readings[0];
    if (first && readings.every((row) => row && row.every((v, i) => first[i] === v))) return first;
  };
  return { ...result, candidates, forecast };
}
