// During native replay, check the predicted and control masks separately
// against the public frames. No import of the semantic matcher or its verdict.
import assert from 'node:assert/strict';
import { geometricComponents } from '../../../../../src/logos-engine/v6-native-observer.ts';
export function measureResponses(pilot, before, after, action, score) {
  const tests = pilot.library.agenda.meaning?.world?.tests;
  if (!tests?.length || before.levelsCompleted !== after.levelsCompleted) return;
  const parts = geometricComponents(before.frame),
    lookup = (id) => parts[Number(id.slice(1))];
  const pixels = (x) => x.mask.map(([i, j]) => [i + x.bbox[0], j + x.bbox[1]]);
  const effect = (x) => pixels(x).some(([i, j]) => before.frame[j][i] !== after.frame[j]?.[i]);
  for (const h of tests) {
    const source = lookup(h.from),
      partner = lookup(h.to);
    assert(pixels(source).some(([i, j]) => action.data.x === i && action.data.y === j));
    if (!h.control) continue;
    assert.equal(h.schema, 'translation');
    const witness = lookup(h.control);
    assert.equal(witness.color, partner.color);
    assert.deepEqual(witness.mask, partner.mask);
    if (before.frame.length !== after.frame.length || before.frame[0].length !== after.frame[0].length)
      continue;
    const target = effect(partner),
      other = effect(witness);
    score[target ? (other ? 'both' : 'partner') : other ? 'control' : 'neither']++;
  }
}
